// Atajos de teclado globales. Se ignoran cuando el foco está en un textarea o input.
import { onMounted, onUnmounted } from 'vue';
import { LAYERS, LAYER_KEYS, PAD_KEYS, INSTS } from '../music/constants.js';
import { useStudioStore } from '../stores/studio.js';
import { useMelodyStore } from '../stores/melody.js';
import { ripple } from './useVisuals.js';
import { useFeaturesStore } from '../stores/features.js';
import { LOW } from '../music/constants.js';

export function useKeyboard() {
  const studio = useStudioStore();
  const melody = useMelodyStore();
  const features = useFeaturesStore();

  function onKey(e) {
    // ⌘K / Ctrl+K abre y cierra el menú; mientras está abierto, el teclado es del menú.
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); features.menuOpen ? features.closeMenu() : features.openMenu(); return; }
    if (features.menuOpen) return;
    if (e.target.closest && e.target.closest('textarea, input')) return;
    if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) studio.togglePlay(); return; }
    if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
    const key = e.key.toLowerCase();
    if (key === '-') return studio.setMaster(studio.masterVol - 0.1);
    if (key === '+' || key === '=') return studio.setMaster(studio.masterVol + 0.1);
    const i = PAD_KEYS.indexOf(key);
    if (i >= 0 && (i >= LOW || features.on.graves)) { melody.hitPad(i); ripple(i); return; }
    const l = LAYER_KEYS.indexOf(key);
    if (l >= 0) { if (e.shiftKey) { if (features.on.variantes) studio.cycleVariant(LAYERS[l].id); } else studio.toggleLayer(LAYERS[l].id); return; }
    const n = key === '0' ? 10 : parseInt(key, 10), names = Object.keys(INSTS);
    if (features.on.sonidos && n >= 1 && n <= names.length) studio.setInst(names[n - 1]);
  }

  onMounted(() => document.addEventListener('keydown', onKey));
  onUnmounted(() => document.removeEventListener('keydown', onKey));
}
