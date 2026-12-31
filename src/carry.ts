// Moves the progress to another device with QR codes. No server: each code is a link to this app, and the marks travel after the #, which browsers do not send.
// Big progress is split. Every part stands on its own: it only adds marks, so the order does not matter.
import { t, tx, type Text } from './i18n';
import { importJson, snapshot } from './store';
import { icon, toast } from './ui';

const w = (en: string, pt: string, es: string): Text => ({ en, 'pt-BR': pt, es });
const S = {
  title: w('Move to another device', 'Levar para outro aparelho', 'Llevar a otro dispositivo'), intro: w('Point the camera of the other device at the code, or send yourself the link. What is already there stays.', 'Aponte a câmera do outro aparelho para o código ou mande o link para você. O que já está lá continua.', 'Apunta la cámara del otro dispositivo al código o envíate el enlace. Lo que ya está allí se queda.'),
  show: w('Show the QR code', 'Mostrar o QR code', 'Mostrar el código QR'), copy: w('Copy the link', 'Copiar o link', 'Copiar el enlace'), copied: w('Link copied. Open it on the other device.', 'Link copiado. Abra no outro aparelho.', 'Enlace copiado. Ábrelo en el otro dispositivo.'),
  part: w('Code', 'Código', 'Código'), of: w('of', 'de', 'de'), each: w('Your progress is long: scan every code.', 'Seu progresso é grande: leia todos os códigos.', 'Tu progreso es largo: escanea todos los códigos.'), next: w('Next code', 'Próximo código', 'Siguiente código'),
  pics: w('Your own pictures do not go in the code: they stay on this device.', 'Suas fotos não vão no código: ficam neste aparelho.', 'Tus fotos no van en el código: se quedan en este dispositivo.'), empty: w('Nothing to move yet. Tick something first.', 'Ainda não há o que levar. Marque algo primeiro.', 'Aún no hay nada que llevar. Marca algo primero.'),
  ask: w('marks came from another device. Add them to this one?', 'marcas vieram de outro aparelho. Somar às deste?', 'marcas vienen de otro dispositivo. ¿Sumarlas a este?'), add: w('Add them', 'Somar', 'Sumar'), no: w('Not now', 'Agora não', 'Ahora no'), bad: w('This link is damaged. Nothing changed. Scan the code again.', 'Este link está com defeito. Nada mudou. Leia o código de novo.', 'Este enlace está dañado. Nada ha cambiado. Escanea el código otra vez.'),
};
const MAX = 800, LIMIT = 400_000, ID = /^[\w:.\-]{1,140}$/;
type Marks = { done: string[]; counts: [string, number][] };

/** "card-001, card-002, card-003" -> "card-|3|1-3". Scattered numbers become one bit each instead ("card-|3|*" and base64), which is much shorter. */
function lines({ done, counts }: Marks): string[] {
  const runs = new Map<string, number[]>(), out: string[] = [];
  for (const id of done) { const m = /^(.*\D)(\d{1,6})$/.exec(id); if (m && ID.test(id)) { const k = `${m[1]}|${m[2].length}`; runs.set(k, [...(runs.get(k) ?? []), Number(m[2])]); } else if (ID.test(id)) out.push(id); }
  for (const [k, n] of runs) {
    n.sort((a, b) => a - b); const r: string[] = [];
    for (let i = 0; i < n.length; i++) { let j = i; while (n[j + 1] === n[j] + 1) j++; r.push(i === j ? `${n[i]}` : `${n[i]}-${n[j]}`); i = j; }
    if (n[n.length - 1] < 10_000) {
      const bits = new Uint8Array((n[n.length - 1] >> 3) + 1); for (const x of n) bits[x >> 3] |= 1 << (x & 7);
      const b = btoa(String.fromCharCode(...bits)); if (b.length * 1.5 < r.join().length) { out.push(`${k}|*${b}`); continue; }
    }
    for (let i = 0; i < r.length; i += 60) out.push(`${k}|${r.slice(i, i + 60).join()}`);
  }
  return [...out.sort(), ...counts.filter(([k]) => ID.test(k)).map(([k, n]) => `=${k}|${n}`)];
}
const pipe = async (b: Uint8Array, s: CompressionStream | DecompressionStream) => {
  const reader = new Blob([b as BlobPart]).stream().pipeThrough(s as unknown as ReadableWritablePair<Uint8Array, Uint8Array>).getReader(), out: Uint8Array[] = []; let size = 0;
  for (;;) { const { done, value } = await reader.read(); if (done) break; size += value.length; if (size > LIMIT) { reader.cancel(); throw new Error('too big'); } out.push(value); }
  return new Uint8Array(await new Blob(out as BlobPart[]).arrayBuffer());
};
const pack = async (l: string[]) => btoa(String.fromCharCode(...await pipe(new TextEncoder().encode(l.join('\n')), new CompressionStream('deflate-raw')))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function split(l: string[]): Promise<string[]> {
  const one = await pack(l);
  if (one.length <= MAX || l.length < 2) return [one];
  const m = l.length >> 1;
  return [...await split(l.slice(0, m)), ...await split(l.slice(m))];
}
async function unpack(s: string): Promise<{ done: Record<string, number>; counts: Record<string, number>; n: number }> {
  if (s.length > 60_000 || !/^[\w-]+$/.test(s)) throw new Error('bad link');
  const text = new TextDecoder('utf-8', { fatal: true }).decode(await pipe(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)), new DecompressionStream('deflate-raw')));
  const done: Record<string, number> = {}, counts: Record<string, number> = {}, now = Date.now(); let n = 0;
  const put = (id: string) => { if (!ID.test(id) || ++n > 20_000) throw new Error('bad mark'); done[id] = now; };
  for (const l of text.split('\n')) {
    if (l[0] === '=') { const [k, v] = l.slice(1).split('|'); if (!ID.test(k) || !/^\d{1,8}$/.test(v)) throw new Error('bad count'); counts[k] = Number(v); n++; continue; }
    const [pre, len, list] = l.split('|');
    if (list === undefined) { if (len !== undefined) throw new Error('bad line'); put(l); continue; }
    if (list[0] === '*') { const b = atob(list.slice(1)); if (b.length > 1250) throw new Error('bad bits'); for (let i = 0; i < b.length * 8; i++) if (b.charCodeAt(i >> 3) & (1 << (i & 7))) put(pre + String(i).padStart(Number(len), '0')); continue; }
    for (const r of list.split(',')) { const [a, b = a] = r.split('-').map(Number); if (!(a >= 0 && b >= a && b - a < 10_000)) throw new Error('bad run'); for (let i = a; i <= b; i++) put(pre + String(i).padStart(Number(len), '0')); }
  }
  return { done, counts, n };
}

let parts: string[] = [], at = 0, code = '', inbox: Awaited<ReturnType<typeof unpack>> | null = null, broken = false;
const link = (p: string) => `${location.href.split('#')[0]}#/more?add=${p}`;
export function carryView() {
  if (inbox || broken) return `<section class="carry" id="carry" role="status"><p><b>${broken ? tx(S.bad) : `${inbox!.n} ${tx(S.ask)}`}</b></p>${broken ? '' : `<div class="actions"><button class="primary" data-carry="add">${icon('check')}${tx(S.add)}</button><button data-carry="no">${tx(S.no)}</button></div>`}</section>`;
  return `<section class="carry" id="carry"><h3>${tx(S.title)}</h3><p class="note">${tx(S.intro)} ${tx(S.pics)}</p>${!code ? `<button data-carry="show">${icon('link')}${tx(S.show)}</button>` : `${parts.length > 1 ? `<p><b>${tx(S.part)} ${at + 1} ${tx(S.of)} ${parts.length}</b> · ${tx(S.each)}</p>` : ''}<div class="actions">${parts.length > 1 ? `<button class="primary" data-carry="next">${icon('chevron-right')}${tx(S.next)}</button>` : ''}<button data-carry="copy">${icon('link')}${tx(S.copy)}</button></div><div class="qr" role="img" aria-label="QR ${at + 1}/${parts.length}">${code}</div>`}</section>`;
}
async function draw() {
  // A message on top of the code would stop the camera from reading it.
  document.getElementById('toast')?.classList.remove('on');
  const { default: qr } = await import('qrcode-generator'), q = qr(0, 'L');
  q.addData(link(parts[at]), 'Byte'); q.make();
  code = q.createSvgTag({ cellSize: 4, margin: 16, scalable: true });
}
/** A link from another device was opened. Nothing is saved before the person says yes. */
export async function receive(p: string) { broken = false; inbox = null; try { inbox = await unpack(p); } catch { broken = true; } }
export const forget = () => { parts = []; code = ''; at = 0; inbox = null; broken = false; };
export async function carry(what: string) {
  if (what === 'show') { const l = lines(snapshot()); if (!l.length) return toast(tx(S.empty)); parts = await split(l); at = 0; await draw(); }
  else if (what === 'next') { at = (at + 1) % parts.length; await draw(); }
  else if (what === 'copy') { const all = link(await pack(lines(snapshot()))); try { await navigator.clipboard.writeText(all); toast(tx(S.copied)); } catch { toast(t('copyFail')); } }
  else { if (what === 'add' && inbox) toast(t(importJson(JSON.stringify({ v: 1, done: inbox.done, counts: inbox.counts })) ? 'imported' : 'importBad')); forget(); history.replaceState(null, '', '#/more'); }
}
