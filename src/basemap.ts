import L from 'leaflet';

// Leonida drawn as vectors on canvas tiles: black and graphite ground, neon coast and highways.
// Coordinates are metres with y growing south; one Leaflet unit is 100 metres.
export interface Basemap { step: number; routes: { ref: string; x: number; y: number }[]; [layer: string]: any }
interface Shape { path: Path2D; x0: number; y0: number; x1: number; y1: number }

const U = 100;
type Layers = Map<string, Shape[]>;
const AREAS = ['land', 'shallow', 'park', 'urban', 'sand', 'paved', 'building'];
const LINES = ['street', 'minor', 'main', 'highway', 'rail'];
export const bounds = { x0: 0, y0: 0, x1: 0, y1: 0 };
let data: Basemap, coarse: Layers, fine: Layers | null = null;

/** `gap` drops points closer than that many units: at the overview, 25 metres is one pixel. */
function shape(lines: number[][], step: number, close: boolean, gap: number): Shape {
  const path = new Path2D(), s = { path, x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  for (const l of lines) {
    let x = 0, y = 0, lx = 0, ly = 0;
    for (let i = 0; i < l.length; i += 2) {
      x += l[i]; y += l[i + 1];
      const px = (x * step) / U, py = (y * step) / U;
      if (i && i < l.length - 2 && Math.abs(px - lx) + Math.abs(py - ly) < gap) continue;
      i ? path.lineTo(px, py) : path.moveTo(px, py);
      lx = px; ly = py;
      s.x0 = Math.min(s.x0, px); s.y0 = Math.min(s.y0, py); s.x1 = Math.max(s.x1, px); s.y1 = Math.max(s.y1, py);
    }
    if (close) path.closePath();
  }
  return s;
}
const size = (s: Shape) => Math.hypot(s.x1 - s.x0, s.y1 - s.y0);
function build(b: Basemap, gap: number): Layers {
  const layers: Layers = new Map(), overview = gap > 0;
  const make = (lines: number[][], close: boolean) => shape(lines, b.step, close, gap);
  for (const k of AREAS) if (!overview || k !== 'building') layers.set(k, (b[k] as number[][][]).map((p) => make(p, true)).filter((s) => !overview || size(s) > gap * 2));
  for (const k of LINES) if (!overview || k !== 'rail') layers.set(k, (b[k] as number[][]).map((l) => make([l], false)));
  // Only outer rings of real islands glow; lakes and mangrove specks get a quiet line.
  const outer = (b.land as number[][][]).map((p) => make([p[0]], true)).filter((s) => !overview || size(s) > gap * 2);
  layers.set('coast', outer.filter((s) => size(s) > 9));
  layers.set('islet', outer.filter((s) => size(s) <= 9));
  layers.set('lake', (b.land as number[][][]).filter((p) => p.length > 1).map((p) => make(p.slice(1), true)));
  return layers;
}
export function prepare(b: Basemap) {
  data = b; coarse = build(b, 0.3); fine = null;
  const land = coarse.get('land')!;
  bounds.x0 = Math.min(...land.map((s) => s.x0)); bounds.y0 = Math.min(...land.map((s) => s.y0));
  bounds.x1 = Math.max(...land.map((s) => s.x1)); bounds.y1 = Math.max(...land.map((s) => s.y1));
}
// One tile per task keeps taps responsive while the ground is being drawn.
const queue: (() => void)[] = [];
let busy = false;
function next() {
  const job = queue.shift();
  busy = !!job;
  if (job) { job(); setTimeout(next); }
}

const INK = {
  sea: '#050609', shallow: '#0a161b', land: '#1d1d22', park: '#17241f', urban: '#28282e', sand: '#2c2824', paved: '#303037', building: '#34343c',
  street: '#3a3a43', minor: '#2f2f36', main: '#6a6a78', rail: '#50505b',
};
export const Ground = L.GridLayer.extend({
  createTile(this: any, c: L.Coords, done: L.DoneCallback) {
    const px = this.getTileSize().x, dpr = Math.min(2, devicePixelRatio || 1), tile = document.createElement('canvas');
    tile.width = tile.height = px * dpr;
    queue.push(() => { if (tile.width) this.paint(tile, c, px, dpr); done(undefined, tile); });
    if (!busy) { busy = true; setTimeout(next); }
    return tile;
  },
  paint(tile: HTMLCanvasElement, c: L.Coords, px: number, dpr: number) {
    const layers = c.z < 4 ? coarse : (fine ??= build(data, 0));
    const ctx = tile.getContext('2d', { alpha: false })!, z = 2 ** c.z, k = z * dpr, zoom = c.z;
    const x0 = (c.x * px) / z, y0 = (c.y * px) / z, span = px / z, pad = 14 / z;
    ctx.fillStyle = INK.sea; ctx.fillRect(0, 0, tile.width, tile.height);
    ctx.setTransform(k, 0, 0, k, -x0 * k, -y0 * k);
    ctx.lineJoin = ctx.lineCap = 'round';
    const near = (name: string) => layers.get(name)!.filter((s) => s.x1 > x0 - pad && s.x0 < x0 + span + pad && s.y1 > y0 - pad && s.y0 < y0 + span + pad);
    const fill = (name: string, color: string) => { ctx.fillStyle = color; for (const s of near(name)) ctx.fill(s.path, 'evenodd'); };
    const line = (shapes: Shape[], color: string | CanvasGradient, width: number, alpha = 1) => {
      ctx.strokeStyle = color; ctx.lineWidth = width / z; ctx.globalAlpha = alpha;
      for (const s of shapes) ctx.stroke(s.path);
      ctx.globalAlpha = 1;
    };
    // One ramp for the whole state, so tiles meet without a seam: cyan coast, pink to orange roads.
    const ramp = (stops: string[]) => { const g = ctx.createLinearGradient(bounds.x0, bounds.y0, bounds.x1, bounds.y1); stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s)); return g; };
    const coast = near('coast'), glow = ramp(['#4aa8ff', '#22dff2', '#22dff2', '#8a6bff']);
    fill('shallow', INK.shallow);
    // Glow: wide faint strokes under the land, so only the sea side shows.
    for (const [w, a] of [[20, 0.07], [9, 0.18]]) line(coast, glow, w, a);
    ctx.fillStyle = INK.land; for (const s of near('land')) ctx.fill(s.path, 'evenodd');
    fill('urban', INK.urban); fill('park', INK.park); fill('sand', INK.sand); fill('paved', INK.paved);
    line(near('lake'), '#2b6470', zoom < 4 ? 0.4 : 1, zoom < 4 ? 0.6 : 1); line(near('islet'), glow, zoom < 4 ? 0.5 : 1.3, 0.6);
    line(coast, glow, zoom < 3 ? 1 : 1.7, 0.95);
    if (zoom >= 5) fill('building', INK.building);
    if (zoom >= 3) line(near('minor'), INK.minor, zoom < 5 ? 0.8 : zoom < 6 ? 2 : 4);
    if (zoom >= 3) line(near('street'), INK.street, zoom < 4 ? 0.5 : zoom < 5 ? 1 : zoom < 6 ? 2.6 : 6);
    if (zoom >= 4) { ctx.setLineDash([5 / z, 4 / z]); line(near('rail'), INK.rail, 1.2); ctx.setLineDash([]); }
    line(near('main'), INK.main, zoom < 3 ? 0.6 : zoom < 5 ? 1.2 : zoom < 6 ? 3.4 : 7, zoom < 3 ? 0.6 : 0.9);
    const roads = near('highway'), hot = ramp(['#ffa04d', '#ff4d7d', '#ff2e93', '#ff6fb5']);
    const w = zoom < 3 ? 1.1 : zoom < 5 ? 1.8 : zoom < 6 ? 3.6 : 6;
    line(roads, hot, w * 4.5, 0.09); line(roads, hot, w * 2.3, 0.17); line(roads, hot, w);
  },
});
