// Un solo loop de animación (requestAnimationFrame). Escribe directo en el DOM con CSS custom properties
// (--h, --g, --b, --v) y en el playhead, sin pasar por la reactividad de Vue, como en la versión original.
import { onMounted, onUnmounted, watch } from 'vue';
import { VIBES, LAYERS, LOOP } from '../music/constants.js';
import { getCtx } from '../audio/engine.js';
import { visQueue, lastHit } from '../audio/sequencer.js';
import { isMicOn, micRms } from '../audio/voice.js';
import { isSongRecording, songElapsedSec } from '../audio/songRecorder.js';
import { useStudioStore } from '../stores/studio.js';

// Elementos del DOM que toca el loop. Los componentes los registran con :ref.
export const els = { mic: null, beatmic: null, roStep: null, ph: null, songTime: null, pads: [], layers: {} };

const styleCache = new Map();
let lastBeat = -9, raf = 0;

function setVar(el, name, v) {
  if (!el) return;
  const prev = styleCache.get(el) || {};
  if (prev[name] === v) return; prev[name] = v; styleCache.set(el, prev); el.style.setProperty(name, v);
}

// Onda de la pad al tocarla (la llaman el clic y el teclado).
export function ripple(i) {
  const el = els.pads[i];
  if (!el) return;
  el.classList.remove('rip'); void el.offsetWidth; el.classList.add('rip');
  const n = document.createElement('span'); n.className = 'pop'; n.textContent = '♪♫♬'[i % 3];
  n.style.setProperty('--dx', (Math.random() * 40 - 20).toFixed(0) + 'px');
  n.addEventListener('animationend', () => n.remove()); el.append(n);
}

function onStep(s) {
  const studio = useStudioStore();
  const rate = VIBES[studio.vibe].melRate || 1;
  if (s % rate) return;
  const m = s / rate, p = m % LOOP, ph = els.ph;
  if (ph) { ph.style.opacity = 1; ph.style.left = `calc(${p} * ((100% - 93px) / 32 + 3px))`; }
  if (m % 4 === 0) {
    lastBeat = getCtx().currentTime;
    const beat = m / 4;
    if (els.roStep) els.roStep.textContent = `compás ${Math.floor(beat / 4) % 4 + 1} · tiempo ${beat % 4 + 1}`;
  }
}

function frame() {
  raf = requestAnimationFrame(frame);
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  while (visQueue.length && visQueue[0].t <= now) {
    const ev = visQueue.shift();
    if (ev.step !== undefined) onStep(ev.step);
    else lastHit[ev.k] = ev.t;
  }
  setVar(els.mic, '--v', isMicOn() ? Math.min(1, micRms() * 10).toFixed(2) : '0');
  const glow = k => Math.max(0, 1 - (now - (lastHit[k] ?? -9)) / 0.2).toFixed(2);
  LAYERS.forEach(l => setVar(els.layers[l.id], '--h', glow(l.id)));
  els.pads.forEach((el, i) => setVar(el, '--g', glow(i)));
  setVar(els.beatmic, '--b', Math.max(0, 1 - (now - lastBeat) / 0.15).toFixed(2));
  if (isSongRecording() && els.songTime) {
    const sec = songElapsedSec();
    els.songTime.textContent = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
  }
}

// Llamar una vez desde el componente raíz.
export function useVisuals() {
  const studio = useStudioStore();
  // Al parar: se apaga el playhead y vuelve el texto de compás (antes lo hacía stop() directamente).
  watch(() => studio.playing, on => {
    if (on) return;
    if (els.ph) els.ph.style.opacity = 0;
    if (els.roStep) els.roStep.textContent = 'compás –';
  }, { flush: 'sync' });
  onMounted(() => { raf = requestAnimationFrame(frame); });
  onUnmounted(() => cancelAnimationFrame(raf));
}
