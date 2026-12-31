import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { basemap, category, icons, places, type Place } from './data';
import { Ground, bounds, prepare } from './basemap';
import { isDone, prefs } from './store';

// 1 map unit = 100 game metres; latitude grows north, like the game's y.
const U = 100;
const at = (p: { x: number; y: number }): L.LatLngExpression => [p.y / U, p.x / U];
let map: L.Map;
let pins: L.LayerGroup;
let labels: L.LayerGroup;
let marker: L.Marker | null = null;
let wanted = new Set<string>();
const shown = new Map<string, Pin>();
const groups = new Map<string, Cluster>();
const paths = new Map<string, Path2D>();

/** Lucide shapes as one Path2D each, so the canvas can draw thousands of them. */
function iconPath(name: string): Path2D {
  let p = paths.get(name);
  if (p) return p;
  p = new Path2D();
  const g = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${icons[name] ?? ''}</svg>`, 'image/svg+xml').documentElement;
  for (const e of g.children) {
    const n = (k: string) => Number(e.getAttribute(k) ?? 0);
    const sub = new Path2D();
    if (e.tagName === 'path') p.addPath(new Path2D(e.getAttribute('d')!));
    else if (e.tagName === 'circle') { sub.arc(n('cx'), n('cy'), n('r'), 0, 7); p.addPath(sub); }
    else if (e.tagName === 'ellipse') { sub.ellipse(n('cx'), n('cy'), n('rx'), n('ry'), 0, 0, 7); p.addPath(sub); }
    else if (e.tagName === 'rect') { sub.roundRect(n('x'), n('y'), n('width'), n('height'), n('rx')); p.addPath(sub); }
    else if (e.tagName === 'line') { sub.moveTo(n('x1'), n('y1')); sub.lineTo(n('x2'), n('y2')); p.addPath(sub); }
    else if (/poly/.test(e.tagName)) p.addPath(new Path2D('M' + e.getAttribute('points') + (e.tagName === 'polygon' ? 'z' : '')));
  }
  paths.set(name, p);
  return p;
}
const INK = '#0b0b0e';
const sizeAt = (z: number) => (z < 4 ? 9 : z < 5 ? 10 : z < 6 ? 12 : 14);

/** Graphite disc, neon ring and icon in the category's colour. */
class Pin extends L.CircleMarker {
  constructor(readonly p: Place, z: number) { super(at(p), { radius: sizeAt(z), weight: 6 }); }
  // Leaflet calls this to draw the layer; the renderer is always our canvas.
  _updatePath() {
    const self = this as any, ctx: CanvasRenderingContext2D = self._renderer._ctx;
    if (!self._renderer._drawing || self._empty()) return;
    const { x, y } = self._point, r = self._radius, c = category.get(this.p.c)!, done = isDone(this.p.id);
    ctx.globalAlpha = done ? 0.4 : 1;
    if (!done) { ctx.beginPath(); ctx.arc(x, y, r + 3, 0, 7); ctx.fillStyle = c.color + '30'; ctx.fill(); }
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7);
    ctx.fillStyle = INK; ctx.fill();
    ctx.lineWidth = 1.6; ctx.strokeStyle = c.color; ctx.stroke();
    const s = (r * 1.12) / 24;
    ctx.save(); ctx.translate(x - 12 * s, y - 12 * s); ctx.scale(s, s);
    ctx.lineWidth = 2.5; ctx.lineCap = ctx.lineJoin = 'round'; ctx.strokeStyle = c.color;
    ctx.stroke(iconPath(done ? 'check' : c.icon)); ctx.restore();
    ctx.globalAlpha = 1;
  }
}

/** Several places in one spot: the number still to do, ringed by the colours inside. */
class Cluster extends L.CircleMarker {
  constructor(where: L.LatLng, readonly items: Place[], readonly left: number, readonly ring: [string, number][]) {
    super(where, { radius: 13 + Math.min(13, Math.sqrt(items.length) * 1.15), weight: 6 });
  }
  _updatePath() {
    const self = this as any, ctx: CanvasRenderingContext2D = self._renderer._ctx;
    if (!self._renderer._drawing || self._empty()) return;
    const { x, y } = self._point, r = self._radius;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = '#0b0b0eeb'; ctx.fill();
    let a = -Math.PI / 2;
    for (const [color, share] of this.ring) {
      const b = a + share * Math.PI * 2;
      ctx.beginPath(); ctx.arc(x, y, r, a, b); ctx.strokeStyle = color;
      ctx.globalAlpha = 0.22; ctx.lineWidth = 7; ctx.stroke();
      ctx.globalAlpha = 1; ctx.lineWidth = 2.4; ctx.stroke();
      a = b;
    }
    ctx.fillStyle = this.left ? '#fff' : '#7dffb0'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `700 ${r > 20 ? 14 : 12.5}px 'Figtree Variable', sans-serif`;
    ctx.fillText(this.left ? String(this.left) : '✓', x, y + 0.5);
  }
}

const median = (a: number[]) => a.sort((x, y) => x - y)[a.length >> 1];
const CITY = new Set(['Vice City', 'Port Gellhorn', 'Ambrosia', 'Key Lento']);
export function createMap(el: HTMLElement, onPick: (p: Place | null) => void) {
  prepare(basemap);
  const b = L.latLngBounds([-bounds.y1, bounds.x0], [-bounds.y0, bounds.x1]);
  map = L.map(el, { crs: L.CRS.Simple, minZoom: 1, maxZoom: 8, zoomSnap: 0.5, zoomControl: false, attributionControl: false, preferCanvas: true, renderer: L.canvas({ padding: 0.3, tolerance: 6 }), maxBoundsViscosity: 0.6 });
  map.setMaxBounds(b.pad(0.4));
  map.fitBounds(b, { animate: false, padding: [8, 8] });
  // A tall phone would leave the map tiny: let it fill the height and pan sideways.
  if (el.clientWidth < 700) map.setView(b.getCenter(), map.getZoom() + 0.5, { animate: false });
  new (Ground as any)({ tileSize: 256, minZoom: 0, maxZoom: 8, keepBuffer: 2, updateWhenZooming: false }).addTo(map);
  pins = L.layerGroup().addTo(map);
  labels = L.layerGroup().addTo(map);
  const areas = new Map<string, Place[]>();
  for (const p of places) if (p.a) (areas.get(p.a) ?? areas.set(p.a, []).get(p.a)!).push(p);
  const towns = [...areas].filter(([, ps]) => ps.length > 15).sort((a, b) => Number(CITY.has(b[0])) - Number(CITY.has(a[0])) || b[1].length - a[1].length).map(([name, ps]) =>
    ({ name, big: CITY.has(name), m: L.marker([median(ps.map((p) => p.y)) / U, median(ps.map((p) => p.x)) / U], { interactive: false, keyboard: false, icon: L.divIcon({ className: `area${CITY.has(name) ? ' city' : ''}`, html: `<span>${name}</span>`, iconSize: [0, 0] }) }) }));
  const shields = basemap.routes.map((r) => L.marker([-r.y / U, r.x / U], { interactive: false, keyboard: false, icon: L.divIcon({ className: 'route', html: `<span>${r.ref}</span>`, iconSize: [0, 0] }) }));
  // Cities win, then busier towns, when two names would overlap.
  placeLabels = () => {
    const circles = [...groups.values()].map((c) => ({ ...map.project(c.getLatLng()), r: c.getRadius() + 2 })) as { x: number; y: number; r: number }[];
    const taken: { x: number; y: number; w: number }[] = [];
    for (const { name, big, m } of towns) {
      const q = map.project(m.getLatLng()), w = name.length * (big ? 11 : 8) + 10, h = big ? 11 : 9;
      // Move the name around its town until it covers neither a number nor another name.
      // Cities always show: they take the spot with the least overlap.
      let best = Infinity, dx = 0, dy = 0;
      for (const y of [0, -16, 16, -30, 30, -44, 44, -58, 58]) for (const x of big ? [0, -w * 0.45, w * 0.45, -w * 0.8, w * 0.8] : [0, -w * 0.4, w * 0.4]) {
        const over = (ax: number, ay: number, rx: number, ry: number) => Math.max(0, rx - Math.abs(ax - q.x - x)) * Math.max(0, ry - Math.abs(ay - q.y - y));
        const cost = taken.reduce((s, o) => s + 9 * over(o.x, o.y, (o.w + w) / 2, 24), 0) + circles.reduce((s, c) => s + over(c.x, c.y, w / 2 + c.r, h + c.r), 0) + (Math.abs(x) + Math.abs(y)) * (big ? 5 : 1);
        if (cost < best) { best = cost; dx = x; dy = y; }
      }
      if (!big && best > 60) { labels.removeLayer(m); continue; }
      taken.push({ x: q.x + dx, y: q.y + dy, w }); labels.addLayer(m);
      m.getElement()?.style.setProperty('--at', `${dx}px ${dy}px`);
    }
    for (const s of shields) map.getZoom() >= 3.5 ? labels.addLayer(s) : labels.removeLayer(s);
  };
  map.on('zoomend', () => { draw(); el.classList.toggle('near', map.getZoom() > 5); });
  map.on('click', () => onPick(null));
  pick = onPick;
}
let pick: (p: Place | null) => void = () => {};
let placeLabels = () => {};

/** Below this zoom, places closer than a fingertip become one cluster. */
const cellAt = (z: number) => (z < 4 ? 50 : z < 5 ? 38 : z < 6 ? 22 : 0);
function draw() {
  const z = map.getZoom(), r = sizeAt(z), cell = cellAt(z), scale = 2 ** z / U;
  const visible = places.filter((p) => wanted.has(p.c) && !(prefs.hideDone && isDone(p.id)));
  const single = new Set<string>(), next = new Map<string, Place[]>();
  if (cell) {
    const cells = new Map<string, Place[]>();
    for (const p of visible) { const k = `${Math.floor((p.x * scale) / cell)},${Math.floor((p.y * scale) / cell)}`; (cells.get(k) ?? cells.set(k, []).get(k)!).push(p); }
    // Neighbouring cells whose centres nearly touch are joined, so circles do not pile up.
    const mid = (a: Place[]) => [a.reduce((s, p) => s + p.x, 0) / a.length, a.reduce((s, p) => s + p.y, 0) / a.length];
    const merged: { items: Place[]; x: number; y: number }[] = [];
    const lookup = new Map<string, number[]>();
    for (const items of [...cells.values()].sort((a, b) => b.length - a.length)) {
      const [x, y] = mid(items), cx = Math.floor((x * scale) / cell), cy = Math.floor((y * scale) / cell);
      let host = -1, best = cell * 0.86;
      for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const n of lookup.get(`${cx + i},${cy + j}`) ?? []) {
        const d = Math.hypot(merged[n].x - x, merged[n].y - y) * scale;
        if (d < best) { best = d; host = n; }
      }
      if (host >= 0) merged[host].items.push(...items);
      else { const k = `${cx},${cy}`; (lookup.get(k) ?? lookup.set(k, []).get(k)!).push(merged.length); merged.push({ items: [...items], x, y }); }
    }
    for (const m of merged) m.items.length === 1 ? single.add(m.items[0].id) : next.set(`${z}:${m.items[0].id}`, m.items);
  } else for (const p of visible) single.add(p.id);

  for (const c of groups.values()) pins.removeLayer(c);
  groups.clear();
  for (const [id, m] of shown) if (!single.has(id)) { pins.removeLayer(m); shown.delete(id); }
  for (const p of visible) {
    if (!single.has(p.id)) continue;
    const have = shown.get(p.id);
    if (have) { if (have.getRadius() !== r) have.setRadius(r); continue; }
    const m = new Pin(p, z);
    m.on('click', (e) => { L.DomEvent.stopPropagation(e); pick(p); });
    shown.set(p.id, m); pins.addLayer(m);
  }
  for (const [k, items] of next) {
    const by = new Map<string, number>();
    for (const p of items) { const c = category.get(p.c)!.color; by.set(c, (by.get(c) ?? 0) + 1); }
    const x = items.reduce((s, p) => s + p.x, 0) / items.length, y = items.reduce((s, p) => s + p.y, 0) / items.length;
    const c = new Cluster(L.latLng(y / U, x / U), items, items.filter((p) => !isDone(p.id)).length, [...by].sort((a, b) => b[1] - a[1]).map(([color, n]) => [color, n / items.length]));
    c.on('click', (e) => {
      L.DomEvent.stopPropagation(e);
      const box = L.latLngBounds(items.map((p) => at(p) as [number, number])), to = Math.min(8, Math.max(map.getZoom() + 1.5, map.getBoundsZoom(box.pad(0.2))));
      map.setView(box.getCenter(), to, { animate: !still() });
    });
    groups.set(k, c); pins.addLayer(c);
  }
  placeLabels();
}
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export function drawPins(cats: Set<string>) { wanted = cats; draw(); }

/** Clusters count what is left, so a mark redraws the pins and rebuilds the groups. */
export function repaintAll() { for (const p of shown.values()) p.redraw(); }

export function select(p: Place | null, offset: [number, number] = [0, 0], move = true) {
  marker?.remove(); marker = null;
  if (!p) return;
  const c = category.get(p.c)!;
  marker = L.marker(at(p), { interactive: false, keyboard: false, zIndexOffset: 1000, icon: L.divIcon({ className: 'drop', iconSize: [46, 58], iconAnchor: [23, 56],
    html: `<svg viewBox="0 0 46 58" style="--c:${c.color}"><path d="M23 56C17 45 4 36 4 22a19 19 0 0 1 38 0c0 14-13 23-19 34z"/><g transform="translate(11.500 10.500) scale(.96)">${icons[c.icon] ?? ''}</g></svg>` }) }).addTo(map);
  if (!move) return;
  const z = Math.max(Math.round(map.getZoom()), 6);
  map.setView(map.unproject(map.project(at(p), z).add(offset), z), z, { animate: !still() });
}
/** Shows all these places at once. */
export function frame(list: Place[]) {
  if (!list.length) return;
  map.fitBounds(L.latLngBounds(list.map((p) => at(p))), { animate: !still(), padding: [30, 70], maxZoom: 7 });
}
export const zoom = (d: number) => map.setZoom(Math.round(map.getZoom()) + d);
export const resize = () => map?.invalidateSize({ pan: false });
