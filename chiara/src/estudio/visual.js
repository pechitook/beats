// Un solo requestAnimationFrame: mueve los cursores y prende las teclas escribiendo directo en el DOM.
import { onMounted, onUnmounted } from 'vue';
import { PISTAS, PASOS } from './musica.js';
import { cola, reloj, durPaso, nivel } from './audio.js';
import { useEstudio } from './store.js';

export const els = { teclas: {}, partes: [], roll: null, compas: null, nivel: null };
export const vista = { ev: null }; // último paso que ya se escuchó
const golpe = {};
export const brillar = id => { golpe[id] = reloj(); };

export function useVisual() {
  const e = useEstudio(); let raf = 0;
  function cuadro() {
    raf = requestAnimationFrame(cuadro);
    const now = reloj();
    while (cola.length && cola[0].t <= now) {
      vista.ev = cola.shift(); vista.ev.golpes.forEach(id => { golpe[id] = vista.ev.t; });
      if (e.parteSonando !== vista.ev.parte) {
        // En modo canción la pantalla acompaña a la parte que suena, salvo que estén mirando otra.
        if (e.parte === e.parteSonando) e.parte = vista.ev.parte;
        e.parteSonando = vista.ev.parte;
      }
      if (e.enCola === vista.ev.parte) e.enCola = null;
    }
    if (!e.sonando) vista.ev = null;
    PISTAS.forEach(p => els.teclas[p.id]?.style.setProperty('--h', Math.max(0, 1 - (now - (golpe[p.id] ?? -9)) / 0.22).toFixed(2)));
    const ev = vista.ev, parte = ev && e.cancion.partes[ev.parte];
    const pos = parte ? ev.paso + Math.min(1, (now - ev.t) / durPaso()) : 0;
    els.partes.forEach((el, i) => { if (!el) return; const on = parte && i === ev.parte; el.style.opacity = on ? 1 : 0; if (on) el.style.left = pos / (parte.bars * PASOS) * 100 + '%'; });
    if (els.roll) {
      const suena = parte && e.loop && parte.clips[e.pista] === e.nLoop, largo = e.loop ? e.loop.bars * PASOS : 1;
      els.roll.style.opacity = suena ? 1 : 0; if (suena) els.roll.style.left = (pos % largo) / largo * 100 + '%';
    }
    if (els.compas) els.compas.textContent = parte ? `${Math.floor(ev.paso / 16) + 1}.${Math.floor(ev.paso / 4) % 4 + 1}` : '1.1';
    if (els.nivel) els.nivel.style.transform = `scaleX(${e.sonando ? Math.min(1, nivel()).toFixed(3) : 0})`;
  }
  onMounted(() => { raf = requestAnimationFrame(cuadro); });
  onUnmounted(() => cancelAnimationFrame(raf));
}
