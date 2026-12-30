import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { category, icons, land, places, type Place } from './data';
import { isDone, prefs } from './store';

// 1 map unit = 100 game metres; latitude grows north, like the game's y.
const U = 100;
const at = (p: { x: number; y: number }): L.LatLngExpression => [p.y / U, p.x / U];
let map: L.Map;
let pins: L.LayerGroup;
let labels: L.LayerGroup;
let halo: L.CircleMarker | null = null;
const shown = new Map<string, Pin>();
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
const sizeAt = (z: number) => (z < 2 ? 3 : z < 3 ? 4.5 : z < 4 ? 7 : 12);

class Pin extends L.CircleMarker {
  constructor(readonly p: Place, z: number) { super(at(p), { radius: sizeAt(z), weight: 0 }); }
  // Leaflet calls this to draw the layer; the renderer is always our canvas.
  _updatePath() {
    const self = this as any, ctx: CanvasRenderingContext2D = self._renderer._ctx;
    if (!self._renderer._drawing || self._empty()) return;
    const { x, y } = self._point, r = self._radius, c = category.get(this.p.c)!, done = isDone(this.p.id);
    ctx.globalAlpha = done ? 0.45 : 1;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7);
    ctx.fillStyle = done ? '#1a1038' : c.color; ctx.fill();
    ctx.lineWidth = r > 6 ? 1.5 : 1; ctx.strokeStyle = done ? c.color : '#1a1038'; ctx.stroke();
    if (r > 6) {
      const s = (r * 1.25) / 24;
      ctx.save(); ctx.translate(x - 12 * s, y - 12 * s); ctx.scale(s, s);
      ctx.lineWidth = 2.4; ctx.lineCap = ctx.lineJoin = 'round'; ctx.strokeStyle = done ? c.color : '#1a1038';
      ctx.stroke(iconPath(done ? 'check' : c.icon)); ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
}

const mix = (a: number[], b: number[], k: number) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
/** Land takes the colours of a sunset: magenta in the south, amber in the north. */
function landColor(lat: number, density: number) {
  const k = Math.max(0, Math.min(1, (lat + 100) / 190));
  const base = k < 0.5 ? mix([112, 44, 124], [156, 56, 112], k * 2) : mix([156, 56, 112], [188, 90, 86], (k - 0.5) * 2);
  return `rgb(${mix(base, [255, 140, 120], density * 0.055).join()})`;
}
const Land = L.GridLayer.extend({
  createTile(this: any, c: L.Coords) {
    const px = this.getTileSize().x, dpr = Math.min(2, devicePixelRatio || 1), tile = document.createElement('canvas');
    tile.width = tile.height = px * dpr;
    const ctx = tile.getContext('2d')!; ctx.scale(dpr, dpr);
    const z = 2 ** c.z, S = land.size / U, W = Math.sqrt(3) * S, H = 1.5 * S, r = S * z;
    const x0 = (c.x * px) / z, y0 = (c.y * px) / z, span = px / z;
    for (const [q, row, d] of land.hexes) {
      const cx = q * W + (row & 1 ? W / 2 : 0), cy = -row * H; // screen y grows down
      if (cx < x0 - S || cx > x0 + span + S || cy < y0 - S || cy > y0 + span + S) continue;
      const sx = (cx - x0) * z, sy = (cy - y0) * z;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + (i * Math.PI) / 3; ctx.lineTo(sx + r * 0.97 * Math.cos(a), sy + r * 0.97 * Math.sin(a)); }
      ctx.closePath(); ctx.fillStyle = landColor(-cy, d); ctx.fill();
    }
    return tile;
  },
});

const median = (a: number[]) => a.sort((x, y) => x - y)[a.length >> 1];
export function createMap(el: HTMLElement, onPick: (p: Place | null) => void) {
  map = L.map(el, { crs: L.CRS.Simple, minZoom: 0, maxZoom: 8, zoomSnap: 0.5, zoomControl: false, attributionControl: false, preferCanvas: true, renderer: L.canvas({ padding: 0.3, tolerance: 8 }), maxBoundsViscosity: 0.6 });
  const b = L.latLngBounds(land.hexes.map(([q, r]) => { const S = land.size / U; return [r * 1.5 * S, q * Math.sqrt(3) * S] as [number, number]; }));
  map.setMaxBounds(b.pad(0.4));
  map.fitBounds(b, { animate: false });
  // A tall phone would leave the map tiny: let it fill the height and pan sideways.
  if (el.clientWidth < 700) map.setView(b.getCenter(), map.getZoom() + 0.5, { animate: false });
  new (Land as any)({ tileSize: 256, minZoom: 0, maxZoom: 8, keepBuffer: 3 }).addTo(map);
  pins = L.layerGroup().addTo(map);
  labels = L.layerGroup().addTo(map);
  const areas = new Map<string, Place[]>();
  for (const p of places) if (p.a) (areas.get(p.a) ?? areas.set(p.a, []).get(p.a)!).push(p);
  const towns = [...areas].filter(([, ps]) => ps.length > 15).sort((a, b) => b[1].length - a[1].length).map(([name, ps]) =>
    L.marker([median(ps.map((p) => p.y)) / U, median(ps.map((p) => p.x)) / U], { interactive: false, keyboard: false, icon: L.divIcon({ className: 'area', html: `<span>${name}</span>`, iconSize: [0, 0] }) }));
  // Busier towns win when two names would overlap.
  const placeLabels = () => {
    const taken: L.Point[] = [];
    for (const m of towns) {
      const q = map.project(m.getLatLng());
      const free = taken.every((o) => Math.abs(o.x - q.x) > 104 || Math.abs(o.y - q.y) > 22);
      if (free) { taken.push(q); labels.addLayer(m); } else labels.removeLayer(m);
    }
  };
  placeLabels();
  map.on('zoomend', () => { placeLabels(); const r = sizeAt(map.getZoom()); for (const p of shown.values()) if (p.getRadius() !== r) p.setRadius(r); el.classList.toggle('near', map.getZoom() > 5); });
  map.on('click', () => onPick(null));
  pick = onPick;
}
let pick: (p: Place | null) => void = () => {};

export function drawPins(cats: Set<string>) {
  const r = map.getZoom();
  for (const p of places) {
    const want = cats.has(p.c) && !(prefs.hideDone && isDone(p.id));
    const have = shown.get(p.id);
    if (want && !have) {
      const m = new Pin(p, r);
      m.on('click', (e) => { L.DomEvent.stopPropagation(e); pick(p); });
      shown.set(p.id, m); pins.addLayer(m);
    } else if (!want && have) { pins.removeLayer(have); shown.delete(p.id); }
  }
}
export function repaint(id: string) { shown.get(id)?.redraw(); }
export function repaintAll() { for (const p of shown.values()) p.redraw(); }

export function select(p: Place | null, offset: [number, number] = [0, 0], move = true) {
  halo?.remove(); halo = null;
  if (!p) return;
  halo = L.circleMarker(at(p), { radius: 19, weight: 3, color: '#fff3e6', fill: false, interactive: false }).addTo(map);
  if (!move) return;
  const z = Math.max(Math.round(map.getZoom()), 5);
  const c = map.project(at(p), z).add(offset);
  map.setView(map.unproject(c, z), z, { animate: !matchMedia('(prefers-reduced-motion: reduce)').matches });
}
export const zoom = (d: number) => map.setZoom(Math.round(map.getZoom()) + d);
export const resize = () => map?.invalidateSize({ pan: false });
