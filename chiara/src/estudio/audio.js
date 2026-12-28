// Motor de sonido del estudio. Sin Vue: lee la canción con la función que le pasa el store.
// Cada pista tiene su canal: filtro (brillo) → volumen → mezcla, con envíos a eco y espacio (reverb).
import { PISTAS, PISTA, PASOS, midi, acorde } from './musica.js';
import { sesionDeAudio, mantenerDespierto } from './ios.js';

let ctx, mezcla, duck, eco, ecoTiempos, reverb, ruido, metal, medidor, timer = null;
const canales = {};
let leer = null; // () => { cancion, modo }
export const cola = []; // eventos para la pantalla: { t, parte, paso, golpes }
const saltear = new Set();
let abs = 0, parte = 0, paso = 0, prox = 0, enCola = null;

export const conectar = fn => { leer = fn; };
export const reloj = () => (ctx ? ctx.currentTime : 0);
export const durPaso = () => 60 / leer().cancion.bpm / 4;
const hz = m => 440 * 2 ** ((m - 69) / 12);
const pan = v => { const p = ctx.createStereoPanner(); p.pan.value = v; return p; };
const filtro = (tipo, frec, q = 0.7) => { const f = ctx.createBiquadFilter(); f.type = tipo; f.frequency.value = frec; f.Q.value = q; return f; };
// Saturación suave: agrega armónicos y redondea los picos.
function satura(k) { const w = ctx.createWaveShaper(), c = new Float32Array(1025); for (let i = 0; i < 1025; i++) c[i] = Math.tanh(k * (i / 512 - 1)) / Math.tanh(k); w.curve = c; w.oversample = '2x'; return w; }
const gan = v => { const g = ctx.createGain(); g.gain.value = v; return g; };

export function iniciar() {
  if (ctx) { if (ctx.state !== 'running') ctx.resume(); return; }
  sesionDeAudio();
  ctx = new AudioContext(); ctx.resume(); mantenerDespierto(() => ctx);
  mezcla = gan(0.8);
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 3; comp.attack.value = 0.01;
  const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -3; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.08; lim.knee.value = 0;
  medidor = ctx.createAnalyser(); medidor.fftSize = 1024;
  mezcla.connect(comp).connect(lim).connect(medidor).connect(ctx.destination);
  duck = gan(1); duck.connect(mezcla); // baja un poquito con cada bombo
  const len = ctx.sampleRate * 2.4, ir = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3.2; }
  // El espacio entra sin graves y un toque después, para no embarrar bombo y bajo.
  const conv = ctx.createConvolver(), antes = ctx.createDelay(0.1); conv.buffer = ir; antes.delayTime.value = 0.022;
  reverb = filtro('highpass', 280); reverb.connect(antes).connect(conv).connect(duck);
  // Eco que rebota de un lado al otro.
  eco = filtro('highpass', 300);
  const izq = ctx.createDelay(2), der = ctx.createDelay(2), osc = filtro('lowpass', 3800), fb = gan(0.36); ecoTiempos = [izq, der];
  eco.connect(izq); izq.connect(der); der.connect(osc).connect(fb).connect(izq);
  izq.connect(pan(-0.65)).connect(duck); osc.connect(pan(0.65)).connect(duck);
  ruido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  metal = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); // platillos: seis cuadradas desafinadas más ruido
  const nd = ruido.getChannelData(0), md = metal.getChannelData(0);
  for (let i = 0; i < nd.length; i++) {
    nd[i] = Math.random() * 2 - 1;
    md[i] = [2051, 3079, 4243, 5437, 6793, 8219].reduce((x, f) => x + (i * f / ctx.sampleRate % 1 < 0.5 ? 1 : -1), 0) / 7 + nd[i] * 0.3;
  }
  PISTAS.forEach(p => {
    const inp = gan(1), f = ctx.createBiquadFilter(), vol = gan(1), sEco = gan(0), sRev = gan(0);
    f.type = 'lowpass';
    if (p.id === 'bateria') inp.connect(satura(1.6)).connect(f);
    else inp.connect(f);
    // El bajo lleva un canal con armónicos: sin eso no se oye en los parlantes de la compu.
    if (p.id === 'bajo') { const hp = filtro('highpass', 220), mas = gan(0.8); inp.connect(satura(7)).connect(hp).connect(filtro('lowpass', 2600)).connect(mas).connect(f); }
    f.connect(vol); vol.connect(p.filas ? mezcla : duck); vol.connect(sEco).connect(eco); vol.connect(sRev).connect(reverb);
    canales[p.id] = { inp, f, vol, sEco, sRev };
  });
  ajustar(true);
}
// Balance de base entre pistas, medido para que con los volúmenes parejos no tape ninguna.
const BASE = { bateria: 1, percusion: 2, bajo: 0.5, acordes: 1.5, melodia: 2.2, coro: 2.2 };
// Pasa volumen, brillo, eco, espacio y tempo del estado a los nodos.
export function ajustar(ya = false) {
  if (!ctx) return;
  const { cancion } = leer(), t = ctx.currentTime;
  const a = (param, v) => { if (ya) param.value = v; else param.setTargetAtTime(v, t, 0.02); }; // al arrancar va directo; después, suave
  ecoTiempos.forEach(d => a(d.delayTime, durPaso() * 3));
  PISTAS.forEach(({ id }) => {
    const e = cancion.pistas[id], c = canales[id];
    a(c.vol.gain, e.vol ** 1.5 * BASE[id]);
    a(c.f.frequency, 250 * 72 ** e.brillo);
    a(c.sEco.gain, e.eco * 0.8);
    a(c.sRev.gain, e.espacio * 0.7);
  });
}
export function nivel() {
  if (!medidor) return 0;
  const b = new Float32Array(medidor.fftSize); medidor.getFloatTimeDomainData(b);
  return b.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
}

// ---------- sintetizador por recetas ----------
// osc: [forma, multiplicador, desafinación en cents, volumen, segundos que tarda en apagarse (opcional)]
// ancho: cuánto se abren las voces en estéreo · voz: pasa por las resonancias de una boca · soplo: ruidito del ataque
// · filtro: [desde, hasta, segundos, Q]
// fm: [multiplicador, intensidad, segundos]
const sierras = (n, cents, v) => Array.from({ length: n }, (_, i) => ['sawtooth', 1, (i / (n - 1) * 2 - 1) * cents, v]);
// Armónicos de cuerda de piano: apenas estirados, y los agudos se apagan antes.
const cuerda = [1, 0.55, 0.38, 0.24, 0.16, 0.1, 0.07].map((v, i) => ['sine', (i + 1) * Math.sqrt(1 + 0.0006 * (i + 1) ** 2), i % 2 ? 2 : -2, v, 1.7 / (1 + i * 0.6)]);
const RECETAS = {
  'Bajo pop': { osc: [['sine', 1, 0, 0.9], ...sierras(2, 5, 0.3)], filtro: [1900, 480, 0.16, 1.5], v: 0.5, a: 0.003, s: 0.6, dec: 0.25, rel: 0.05 },
  Funk: { osc: [['sine', 1, 0, 0.6], ['sawtooth', 1, 0, 0.45], ['square', 1, 4, 0.25]], filtro: [4200, 420, 0.09, 5], v: 0.5, a: 0.002, s: 0.35, dec: 0.18, rel: 0.03, soplo: 0.06 },
  'Piano pop': { osc: cuerda, filtro: [7000, 2400, 0.6, 0.3], v: 0.22, a: 0.002, s: 0.4, dec: 1.4, rel: 0.16, ancho: 0.35, soplo: 0.05 },
  Supersaw: { osc: [...sierras(7, 22, 0.2), ['sine', 0.5, 0, 0.18]], filtro: [7500, 3600, 0.35, 0.6], v: 0.28, a: 0.006, s: 0.75, dec: 0.3, rel: 0.2, ancho: 0.9 },
  Voz: { osc: [...sierras(3, 9, 0.4), ['square', 1, 0, 0.12]], voz: true, v: 0.5, a: 0.018, s: 0.8, dec: 0.25, rel: 0.1, vib: 14, ancho: 0.4, desliza: -180 },
  'Sub 808': { osc: [['sine', 1, 0, 1], ['triangle', 2, 0, 0.12]], v: 0.75, a: 0.004, s: 0.55, dec: 0.5, rel: 0.12, golpe: 2.2 },
  Redondo: { osc: [['triangle', 1, 0, 1], ['sine', 1, 0, 0.6]], filtro: [900, 350, 0.25, 1], v: 0.55, a: 0.005, s: 0.5, dec: 0.3, rel: 0.08 },
  Reese: { osc: [['sawtooth', 1, -14, 0.5], ['sawtooth', 1, 14, 0.5], ['sine', 1, 0, 0.6]], filtro: [700, 450, 0.4, 2], v: 0.42, a: 0.01, s: 0.85, dec: 0.3, rel: 0.1 },
  Ácido: { osc: [['sawtooth', 1, 0, 1]], filtro: [2600, 220, 0.18, 11], v: 0.3, a: 0.003, s: 0.5, dec: 0.2, rel: 0.05 },
  'Piano eléctrico': { osc: [['sine', 1, -3, 0.8], ['sine', 1, 4, 0.5]], fm: [1, 1.3, 0.7], ancho: 0.4, v: 0.2, a: 0.004, s: 0.25, dec: 1.1, rel: 0.25 },
  Pad: { osc: [['sawtooth', 1, -11, 0.4], ['sawtooth', 1, 10, 0.4], ['triangle', 0.5, 0, 0.5]], ancho: 0.8, filtro: [500, 1500, 0.9, 0.7], v: 0.18, a: 0.22, s: 0.9, dec: 0.5, rel: 0.6 },
  Stab: { osc: [['sawtooth', 1, -9, 0.5], ['sawtooth', 1, 9, 0.5], ['square', 0.5, 0, 0.2]], filtro: [4200, 500, 0.22, 2], v: 0.32, a: 0.003, s: 0.12, dec: 0.25, rel: 0.1 },
  Cuerdas: { osc: [['sawtooth', 1, -8, 0.4], ['sawtooth', 1, 7, 0.4], ['sawtooth', 2, 3, 0.12]], filtro: [1400, 2600, 0.4, 0.5], v: 0.28, a: 0.09, s: 0.85, dec: 0.4, rel: 0.35, vib: 5, ancho: 0.8 },
  Pluck: { osc: [...sierras(4, 11, 0.28), ['triangle', 1, 0, 0.35], ['square', 2, 0, 0.1]], filtro: [9000, 1100, 0.16, 1.8], v: 0.34, a: 0.002, s: 0.14, dec: 0.4, rel: 0.2, ancho: 0.6 },
  Lead: { osc: [...sierras(3, 13, 0.3), ['square', 1, 0, 0.12]], ancho: 0.5, filtro: [3800, 2200, 0.3, 1.2], v: 0.2, a: 0.008, s: 0.75, dec: 0.25, rel: 0.15, vib: 9 },
  Campana: { osc: [['sine', 1, 0, 1]], fm: [3.5, 2.4, 0.9], v: 0.15, a: 0.002, s: 0.05, dec: 1.2, rel: 0.6 },
  Flauta: { osc: [['sine', 1, 0, 1], ['triangle', 1, 4, 0.25], ['sine', 2, 0, 0.1]], v: 0.14, a: 0.05, s: 0.8, dec: 0.3, rel: 0.18, vib: 12 },
};
function sinte(id, sonido, m, t, dur, fuerza = 1) {
  const R = RECETAS[sonido], f = hz(m), fin = t + Math.max(dur, 0.06), corte = fin + R.rel * 4;
  const amp = gan(0), V = R.v * fuerza; let entra = amp;
  amp.gain.setValueAtTime(0, t); amp.gain.linearRampToValueAtTime(V, t + R.a);
  amp.gain.setTargetAtTime(V * R.s, t + R.a, R.dec / 3); amp.gain.setTargetAtTime(0, fin, R.rel / 2);
  amp.connect(canales[id].inp);
  if (R.filtro) {
    const [d, h, s, q] = R.filtro, fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.Q.value = q;
    fl.frequency.setValueAtTime(d, t); fl.frequency.exponentialRampToValueAtTime(h, t + s); fl.connect(amp); entra = fl;
  }
  if (R.voz) { // de "u" a "a": tres resonancias que se abren al empezar la nota
    entra = gan(1);
    [[420, 820, 6, 1], [900, 1250, 8, 0.7], [2500, 2850, 9, 0.45]].forEach(([d, h, q, v]) => { const b = filtro('bandpass', d, q); b.frequency.setValueAtTime(d, t); b.frequency.exponentialRampToValueAtTime(h, t + 0.09); entra.connect(b).connect(gan(v)).connect(amp); });
    entra.connect(filtro('highpass', 5000)).connect(gan(0.12)).connect(amp);
  }
  if (R.soplo) soplo(canales[id].inp, t, 'bandpass', 2600, 0.6, 0.02, R.soplo * fuerza);
  let vib = null, fm = null;
  if (R.vib) { const l = ctx.createOscillator(); l.frequency.value = 5.2; vib = gan(0); vib.gain.setValueAtTime(0, t); vib.gain.linearRampToValueAtTime(R.vib, t + 0.45); l.connect(vib); l.start(t); l.stop(corte); }
  if (R.fm) { const [k, i, s] = R.fm, l = ctx.createOscillator(); l.frequency.value = f * k; fm = gan(0); fm.gain.setValueAtTime(f * k * i, t); fm.gain.exponentialRampToValueAtTime(f * 0.05, t + s); l.connect(fm); l.start(t); l.stop(corte); }
  R.osc.forEach(([forma, k, cents, v, seg], i, todos) => {
    const o = ctx.createOscillator(), g = gan(v); o.type = forma; o.detune.value = cents;
    if (R.golpe) { o.frequency.setValueAtTime(f * k * R.golpe, t); o.frequency.exponentialRampToValueAtTime(f * k, t + 0.05); } else o.frequency.value = f * k;
    if (vib) vib.connect(o.detune); if (fm) fm.connect(o.frequency);
    if (seg) g.gain.setTargetAtTime(0, t, seg / 2);
    if (R.desliza) { o.detune.setValueAtTime(cents + R.desliza, t); o.detune.linearRampToValueAtTime(cents, t + 0.07); }
    // Las voces se reparten de izquierda a derecha; los graves quedan al centro.
    if (R.ancho && k >= 1) o.connect(g).connect(pan(R.ancho * (i % 2 ? 1 : -1) * (1 - Math.floor(i / 2) * 2 / todos.length))).connect(entra); else o.connect(g).connect(entra);
    o.start(t); o.stop(corte);
  });
}

// ---------- batería y percusión ----------
function tono(out, t, desde, hasta, baja, dur, v, forma = 'sine') {
  const o = ctx.createOscillator(), g = gan(0); o.type = forma;
  o.frequency.setValueAtTime(desde, t); o.frequency.exponentialRampToValueAtTime(hasta, t + baja);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.02);
}
function soplo(out, t, tipo, frec, q, dur, v, fuente = ruido) {
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = gan(0); s.buffer = fuente; f.type = tipo; f.frequency.value = frec; f.Q.value = q;
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  s.connect(f).connect(g).connect(out); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
}
// bombo: [desde, hasta, caída, duración, clic] · caja: [frecuencia del ruido, duración, tono, cuánto clap suma] · hat: [frecuencia, duración]
const KITS = {
  Pop: { bombo: [260, 54, 0.045, 0.3, 0.5], caja: [3400, 0.19, 205, 0.45], hat: [8500, 0.05] },
  'K-pop': { bombo: [320, 46, 0.055, 0.42, 0.7], caja: [2700, 0.24, 185, 0.8], hat: [9500, 0.035] },
  Urbano: { bombo: [170, 48, 0.07, 0.32, 0.3], caja: [2300, 0.14, 210, 0], hat: [8200, 0.045] },
  Trap: { bombo: [190, 38, 0.1, 0.75, 0.35], caja: [3200, 0.2, 180, 0.3], hat: [9800, 0.03] },
  House: { bombo: [220, 52, 0.05, 0.28, 0.4], caja: [1900, 0.18, 230, 0.3], hat: [7600, 0.06] },
  'Lo-fi': { bombo: [120, 50, 0.06, 0.24, 0.12], caja: [1300, 0.12, 170, 0], hat: [5200, 0.05] },
};
const palma = (out, t, v) => [0, 0.011, 0.023].forEach((x, i) => { soplo(out, t + x, 'bandpass', 1450, 1.1, i === 2 ? 0.19 : 0.014, v); soplo(out, t + x, 'highpass', 4200, 0.5, i === 2 ? 0.09 : 0.01, v * 0.3); });
function percutir(id, sonido, r, t, fuerza = 1) {
  const lado = id === 'bateria' ? [0, 0, 0, 0.22, 0.22, -0.2] : [-0.35, -0.3, 0.3, 0.45, -0.45];
  const out = gan(fuerza); out.connect(pan(lado[r])).connect(canales[id].inp);
  if (id === 'bateria') {
    const K = KITS[sonido];
    if (r === 0) {
      const [a, b, c, d, clic] = K.bombo; tono(out, t, a, b, c, d, 0.95); soplo(out, t, 'bandpass', 3600, 0.6, 0.012, clic);
      duck.gain.setTargetAtTime(0.5, t, 0.006); duck.gain.setTargetAtTime(1, t + 0.05, 0.07);
    } else if (r === 1) {
      const [fr, d, to, clap] = K.caja;
      soplo(out, t, 'bandpass', fr, 0.5, d, 0.85); soplo(out, t, 'highpass', 5500, 0.5, d * 0.7, 0.3);
      tono(out, t, to * 1.6, to, 0.025, 0.13, 0.5, 'triangle'); tono(out, t, to * 2.4, to * 1.65, 0.02, 0.07, 0.25);
      if (clap) palma(out, t, clap);
    } else if (r === 2) palma(out, t, 0.95);
    else if (r === 3) soplo(out, t, 'highpass', K.hat[0], 0.8, K.hat[1], 0.6, metal);
    else if (r === 4) soplo(out, t, 'highpass', K.hat[0], 0.8, 0.3, 0.42, metal);
    else tono(out, t, 190, 85, 0.12, 0.3, 0.6);
  } else {
    const dig = sonido === 'Digital', fo = dig ? 'square' : 'sine', v = dig ? 0.18 : 0.5;
    if (r === 0) soplo(out, t, 'bandpass', dig ? 9500 : 6500, 1.2, 0.05, 0.3);
    else if (r === 1) tono(out, t, 210, 165, 0.05, 0.24, v, fo);
    else if (r === 2) tono(out, t, 380, 310, 0.04, 0.16, v, fo);
    else if (r === 3) tono(out, t, 2450, 2400, 0.02, 0.05, 0.35);
    else { tono(out, t, 562, 560, 0.1, 0.2, 0.12, 'square'); tono(out, t, 845, 843, 0.1, 0.2, 0.12, 'square'); }
  }
}

export function sonar(id, r, t = ctx.currentTime, dur = 0.35, fuerza = 1) {
  const { cancion: c } = leer(), p = PISTA[id], s = c.pistas[id].sonido;
  if (p.filas) percutir(id, s, r, t, fuerza);
  else if (p.acorde) acorde(p, r, c.tono, c.escala).forEach((m, i) => sinte(id, s, m, t + i * 0.006, dur, fuerza));
  else sinte(id, s, midi(p, r, c.tono, c.escala), t, dur, fuerza);
}
// Acentos: hats y shaker respiran, y nada suena dos veces exactamente igual.
function acento(id, r, paso) {
  const seguido = (id === 'bateria' && r === 3) || (id === 'percusion' && r === 0);
  return (seguido ? [1, 0.45, 0.75, 0.5][paso % 4] : 1) * (0.94 + Math.random() * 0.12);
}

// ---------- secuenciador ----------
function programar(t) {
  const { cancion: c } = leer(), P = c.partes[parte], sd = durPaso(), golpes = [];
  PISTAS.forEach(({ id }) => {
    const e = c.pistas[id], loop = e.loops[P.clips[id]];
    if (!loop || !e.on) return;
    const s = paso % (loop.bars * PASOS);
    loop.notes.forEach(x => {
      if (x.s !== s || saltear.has(abs + id + x.r)) return;
      sonar(id, x.r, t, x.d * sd * 0.95, acento(id, x.r, paso)); golpes.push(id);
    });
  });
  cola.push({ t, parte, paso, abs, golpes });
}
function avanzar() {
  const { cancion: c, modo } = leer();
  abs++; paso++; prox += durPaso();
  const fin = paso >= c.partes[parte].bars * PASOS;
  if (paso % PASOS === 0 && enCola !== null) { parte = enCola; enCola = null; paso = 0; }
  else if (fin) { paso = 0; if (modo === 'cancion') parte = (parte + 1) % c.partes.length; }
}
function tick() {
  if (prox < ctx.currentTime - 0.3) prox = ctx.currentTime + 0.05; // la pestaña estuvo dormida: no recuperar todo junto
  while (prox < ctx.currentTime + 0.12) { programar(prox); avanzar(); }
}
export function arrancar(desde) {
  iniciar(); parte = desde; paso = 0; abs = 0; enCola = null; saltear.clear(); cola.length = 0;
  prox = ctx.currentTime + 0.08; tick(); timer = setInterval(tick, 25);
}
export function parar() { clearInterval(timer); cola.length = 0; }
export const encolar = i => { enCola = i; };
// Al borrar una parte, el secuenciador tiene que seguir apuntando a una que exista.
export function parteBorrada(i) { if (parte > i || parte >= leer().cancion.partes.length) parte = Math.max(0, parte - 1), paso = 0; enCola = null; }
export const noRepetir = (absPaso, id, r) => saltear.add(absPaso + id + r);
