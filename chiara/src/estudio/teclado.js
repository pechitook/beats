// Atajos. Se usa e.code (posición física) para que anden igual con teclado español o inglés.
import { onMounted, onUnmounted } from 'vue';
import { PISTAS, TECLAS } from './musica.js';
import { useEstudio } from './store.js';

export function useTeclado(apretadas) {
  const e = useEstudio(), soltar = {};
  const bajar = ev => {
    if ((ev.metaKey || ev.ctrlKey) && ev.code === 'KeyZ' && !ev.target.closest('input')) { ev.preventDefault(); return e.deshacer(); }
    if (ev.metaKey || ev.ctrlKey || ev.altKey || ev.target.closest('input, select')) return;
    if (ev.code === 'Space') { ev.preventDefault(); if (!ev.repeat) e.togglePlay(); return; }
    if (ev.code.startsWith('Arrow')) {
      if (ev.target.closest('[role=slider]')) return;
      ev.preventDefault();
      if (ev.code === 'ArrowLeft') return e.transponer(-1);
      if (ev.code === 'ArrowRight') return e.transponer(1);
      const i = PISTAS.findIndex(p => p.id === e.pista) + (ev.code === 'ArrowUp' ? -1 : 1);
      return e.elegir(PISTAS[(i + PISTAS.length) % PISTAS.length].id);
    }
    if (ev.repeat) return;
    if (ev.code.startsWith('Digit')) return e.irAParte(+ev.code.slice(5) - 1);
    if (!ev.code.startsWith('Key')) return;
    const k = ev.code.slice(3), p = PISTAS.find(x => x.key === k), n = TECLAS.indexOf(k);
    if (p) return e.togglePista(p.id);
    if (k === 'C') return e.toggleGrabar();
    if (k === 'Z' || k === 'X') { if (e.P.n > 14) e.octava = k === 'X' ? 1 : 0; return; }
    if (n >= 0) { apretadas.add(n); soltar[k] = e.tocar(n + e.octava * 7); }
  };
  const subir = ev => {
    const k = ev.code.slice(3), n = ev.code.startsWith('Key') ? TECLAS.indexOf(k) : -1;
    if (n >= 0) { apretadas.delete(n); soltar[k]?.(); soltar[k] = null; }
  };
  const limpiar = () => apretadas.clear();
  onMounted(() => { addEventListener('keydown', bajar); addEventListener('keyup', subir); addEventListener('blur', limpiar); });
  onUnmounted(() => { removeEventListener('keydown', bajar); removeEventListener('keyup', subir); removeEventListener('blur', limpiar); });
}
