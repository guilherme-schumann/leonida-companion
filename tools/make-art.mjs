// Draws the neon illustrations in public/art/ and the app icon. Everything here is original line work.
import { mkdir, writeFile } from 'node:fs/promises';
const out = new URL('../public/art/', import.meta.url);
await mkdir(out, { recursive: true });
const f = (n) => Number(n.toFixed(1));
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

const defs = `<defs>
<linearGradient id="sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb14a"/><stop offset=".5" stop-color="#ff4d7d"/><stop offset="1" stop-color="#d22cff"/></linearGradient>
<linearGradient id="hot" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff8a3d"/><stop offset=".55" stop-color="#ff2e93"/><stop offset="1" stop-color="#a74dff"/></linearGradient>
<radialGradient id="haze" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ff2e93" stop-opacity=".42"/><stop offset="1" stop-color="#ff2e93" stop-opacity="0"/></radialGradient>
<filter id="glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5"/></filter>
</defs>`;
/** A shape drawn twice: a blurred copy behind a crisp line. */
const neon = (d, color, w = 2) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w * 2.6}" opacity=".6" filter="url(#glow)"/><path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const sun = (x, y, r) => {
  let bars = ''; for (let i = 0; i < 6; i++) bars += `<rect x="${x - r}" y="${f(y - r * 0.05 + i * r * 0.17)}" width="${r * 2}" height="${f(2 + i * 1.7)}" fill="#0b0b0e"/>`;
  return `<ellipse cx="${x}" cy="${y}" rx="${r * 2.6}" ry="${r * 1.7}" fill="url(#haze)"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#sun)"/>${bars}`;
};
/** Palm: a leaning trunk and drooping, feathered fronds. */
function palm(x, y, h, lean, color = '#050507', edge = '#ff2e93') {
  const tx = x + lean, ty = y - h, w = h * 0.022 + 1;
  const trunk = `M${f(x - w * 1.5)} ${y}Q${f(x + lean * 0.15 - w)} ${f(y - h * 0.55)} ${f(tx - w * 0.6)} ${f(ty)}L${f(tx + w * 0.6)} ${f(ty)}Q${f(x + lean * 0.15 + w)} ${f(y - h * 0.55)} ${f(x + w * 1.5)} ${y}Z`;
  let leaves = '';
  for (const [a, k] of [[-172, 0.9], [-150, 1], [-122, 0.92], [-92, 0.72], [-60, 0.9], [-30, 1], [-6, 0.92], [22, 0.66], [160, 0.66]]) {
    const L = h * 0.42 * k, r = (a * Math.PI) / 180, ex = tx + Math.cos(r) * L, ey = ty + Math.sin(r) * L * 0.72 + L * 0.34, cx = tx + Math.cos(r) * L * 0.55, cy = ty + Math.sin(r) * L * 0.95 - L * 0.08;
    const up = [], down = [];
    for (let i = 0; i <= 9; i++) {
      const t = i / 9, px = (1 - t) ** 2 * tx + 2 * t * (1 - t) * cx + t * t * ex, py = (1 - t) ** 2 * ty + 2 * t * (1 - t) * cy + t * t * ey, s = Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.1)) * L * 0.2;
      up.push(`${f(px)} ${f(py - s * 0.16)}`);
      if (i) down.push(`${f(px + Math.cos(r) * s * 0.5)} ${f(py + s)}`, `${f(px)} ${f(py + s * 0.25)}`);
    }
    leaves += `M${up.join('L')}L${down.reverse().join('L')}Z`;
  }
  return `<path d="${trunk}${leaves}" fill="${color}" stroke="${edge}" stroke-width="1" stroke-linejoin="round"/>`;
}
function skyline(x0, x1, base, min, max, edge) {
  let d = `M${x0} ${base}`, win = '', x = x0;
  while (x < x1) {
    const w = 16 + rnd() * 26, mid = 1 - Math.abs((x - (x0 + x1) / 2) / ((x1 - x0) / 2)), h = min + (max - min) * (0.25 + 0.75 * mid) * (0.5 + rnd() * 0.5), top = base - h, e = Math.min(x1, x + w), k = rnd();
    if (k < 0.3) d += `V${f(top + 8)}H${f(x + w * 0.22)}V${f(top)}H${f(e - w * 0.22)}V${f(top + 8)}H${f(e)}`; // deco setback
    else if (k < 0.5) d += `V${f(top)}H${f(x + w / 2)}V${f(top - 14)}V${f(top)}H${f(e)}`; // mast
    else if (k < 0.65) d += `V${f(top + 6)}Q${f((x + e) / 2)} ${f(top - 7)} ${f(e)} ${f(top + 6)}`; // curved roof
    else d += `V${f(top)}H${f(e)}`;
    for (let wy = top + 14; wy < base - 6; wy += 8) for (let wx = x + 5; wx < e - 5; wx += 6) if (rnd() < 0.24) win += `M${f(wx)} ${f(wy)}h2.400`;
    x = e;
  }
  return `<path d="${d}V${base}Z" fill="#0b0b10" stroke="${edge}" stroke-width="1.3" stroke-linejoin="round"/><path d="${win}" stroke="#ffc58a" stroke-width="2.4" opacity=".75"/>`;
}
const water = (y, h, color) => { let s = ''; for (let i = 0; i < 34; i++) { const k = rnd(), yy = y + 5 + k * k * h, w = 14 + rnd() * 70 * (0.4 + k); s += `M${f(rnd() * 640)} ${f(yy)}h${f(w)}`; } return `<path d="${s}" stroke="${color}" stroke-width="1.500" stroke-linecap="round" opacity=".5"/>`; };
const svg = (body, w = 640, h = 260) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice">${defs}<rect width="${w}" height="${h}" fill="#0b0b0e"/>${body}</svg>`;
const save = (n, s) => writeFile(new URL(n, out), s);

// Coast: skyline, sun and palms. Used by the goals header and the Leonida page.
await save('coast.svg', svg(sun(330, 142, 82) + skyline(70, 600, 192, 18, 104, '#ff2e93') + `<rect y="192" width="640" height="68" fill="#08090d"/>` + neon('M0 192H640', 'url(#hot)', 2) + water(192, 62, '#ff4d7d') + water(192, 62, '#22dff2')
  + palm(66, 262, 196, 26) + palm(128, 262, 132, -18) + palm(590, 262, 214, -34) + palm(540, 262, 124, 14)));

// Highway into the sun: the road to platinum.
{ let grid = ''; for (let i = 1; i < 9; i++) { const y = 150 + (110 * i * i) / 64; grid += `M0 ${f(y)}H640`; } for (let i = -9; i <= 9; i++) grid += `M${f(320 + i * 12)} 150L${f(320 + i * 130)} 260`;
  await save('highway.svg', svg(sun(320, 122, 74) + `<rect y="150" width="640" height="110" fill="#0a0a0e"/><path d="${grid}" stroke="#a74dff" stroke-width="1" opacity=".38"/><path d="M308 150L150 260H490L332 150Z" fill="#101014"/>` + neon('M308 150L150 260M332 150L490 260', '#22dff2', 2.2) + '<path d="M320 156v5M320 168v8M320 186v13M320 212v20M320 246v14" stroke="#ffb14a" stroke-width="4"/>' + neon('M0 150H640', 'url(#hot)', 1.8)
    + palm(120, 214, 128, 14) + palm(48, 246, 190, 20) + palm(520, 214, 128, -14) + palm(594, 246, 190, -20))); }

// Salon: mirror with bulbs, scissors, comb and a neon sign.
{ let bulbs = ''; for (let i = 0; i < 9; i++) for (const x of [218, 422]) bulbs += `<circle cx="${x}" cy="${44 + i * 21}" r="9" fill="#ffb14a" opacity=".16"/><circle cx="${x}" cy="${44 + i * 21}" r="4" fill="#ffd9a0"/>`;
  await save('style.svg', svg(`<ellipse cx="320" cy="126" rx="250" ry="130" fill="url(#haze)"/><rect x="236" y="30" width="168" height="196" rx="84" fill="#111117"/>` + neon('M320 30a84 84 0 0 1 84 84v28a84 84 0 0 1-168 0v-28a84 84 0 0 1 84-84z', '#ff2e93', 3) + bulbs
    + neon('M298 92l44 62M342 92l-44 62', '#22dff2', 3.4) + neon('M290 154a11 11 0 1 0 .1 0zM350 154a11 11 0 1 0 .1 0z', '#22dff2', 3)
    + neon('M74 82h92v18H74zM80 100v26M90 100v26M100 100v26M110 100v26M120 100v26M130 100v26M140 100v26M150 100v26M160 100v26', '#ff8a3d', 2.2)
    + neon('M486 176h34v-44h-34zM492 132v-18h22v18M494 114l4-26 12 8v18', '#a74dff', 2.4) + neon('M548 176v-54q14-10 28 0v54zM552 122v-30h20v30', '#ff2e93', 2.2) + neon('M88 190q30-26 60 0q-30 26-60 0zM88 190h60', '#ff4d7d', 2.4) + neon('M0 236H640', 'url(#hot)', 2)
    )); }

// Deco bank facade.
{ let col = ''; for (let i = 0; i < 6; i++) { const x = 214 + i * 39; col += `M${x} 204V120h17v84M${x - 3} 120h23M${x - 3} 204h23`; }
  await save('bank.svg', svg(`<ellipse cx="320" cy="140" rx="280" ry="130" fill="url(#haze)"/><path d="M190 222V104L320 48L450 104V222Z" fill="#111117"/>` + skyline(0, 180, 222, 30, 90, '#3b3b48') + skyline(462, 640, 222, 30, 90, '#3b3b48') + neon('M182 104L320 46L458 104Z', '#ff2e93', 2.6) + neon(col, '#22dff2', 1.8) + neon('M190 212H450M178 222H462', 'url(#hot)', 2.4)
    + neon('M330 70q-18-3-18 6t9 7t9 7q0 8-19 5M320 64v36', '#ffb14a', 2.4) + `<rect y="223" width="640" height="37" fill="#08080b"/>` + water(222, 32, '#ff2e93') + palm(120, 232, 118, 12) + palm(520, 232, 118, -12))); }

// App icon: the setting sun and one palm.
await writeFile(new URL('../public/icon.svg', import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">${defs}<rect width="128" height="128" rx="28" fill="#0b0b0e"/>${sun(64, 62, 37)}${neon('M18 98H110', '#22dff2', 3)}${palm(60, 98, 74, 10, '#050507', '#050507')}</svg>`);
console.log('art done');
