<script setup>
import { ref, computed } from 'vue';
import { LOOP, NROWS, LOW, PAD_COLORS } from '../music/constants.js';
import { useFeaturesStore } from '../stores/features.js';
import { useMelodyStore } from '../stores/melody.js';
import { els } from '../composables/useVisuals.js';

const melody = useMelodyStore();
const features = useFeaturesStore();
const seqEl = ref(null);
const dragging = ref(false); // clase "dragging" de la grilla mientras se mueve una nota
const hi = ref(null);        // nota que se está arrastrando, {p, n}

// 13 filas (la de arriba es la nota más aguda) × 32 pasos; sin "graves" se ven solo las 8 de arriba.
// bt = tiempo fuerte (cada 4 pasos).
const rows = computed(() => features.on.graves ? NROWS : NROWS - LOW);
const cells = computed(() => {
  const out = [];
  for (let r = 0; r < rows.value; r++) {
    const n = NROWS - 1 - r;
    for (let p = 0; p < LOOP; p++) out.push({ key: p + ':' + n, p, n, bt: p % 4 === 0, color: PAD_COLORS[n] });
  }
  return out;
});
const isHi = c => !!hi.value && hi.value.p === c.p && hi.value.n === c.n;

// Arrastrar notas (mouse y dedo). Un toque sin mover pone o saca la nota.
let drag = null;

function cellAt(e) {
  const r = seqEl.value.getBoundingClientRect();
  const p = Math.min(LOOP - 1, Math.max(0, Math.floor((e.clientX - r.left) / r.width * LOOP)));
  const row = Math.min(rows.value - 1, Math.max(0, Math.floor((e.clientY - r.top) / r.height * rows.value)));
  return { p, n: NROWS - 1 - row };
}
function onDown(e) {
  e.preventDefault();
  seqEl.value.setPointerCapture(e.pointerId);
  const { p, n } = cellAt(e);
  drag = { p0: p, n0: n, p, n, moved: false, had: melody.has(p, n) };
}
function onMove(e) {
  if (!drag || !drag.had) return;
  const { p, n } = cellAt(e);
  if ((p === drag.p && n === drag.n) || melody.has(p, n)) return;
  if (!drag.moved) { melody.snap(); dragging.value = true; }
  melody.moveNote(drag.p, drag.n, p, n);
  drag.p = p; drag.n = n; drag.moved = true;
  hi.value = { p, n };
}
function endDrag() {
  if (!drag) return;
  if (!drag.moved) melody.toggleCell(drag.p0, drag.n0); else melody.save();
  hi.value = null; dragging.value = false; drag = null;
}
</script>

<template>
  <div class="seq" id="seq" ref="seqEl" :class="{ dragging }" :style="{ gridTemplateRows: `repeat(${rows}, 13px)` }" @pointerdown="onDown" @pointermove="onMove" @pointerup="endDrag" @pointercancel="endDrag">
    <div class="ph" id="ph" :ref="(el) => (els.ph = el)"></div>
    <i v-for="c in cells" :key="c.key" :class="{ bt: c.bt, on: melody.has(c.p, c.n), drag: isHi(c) }" :style="{ '--c': c.color }"></i>
  </div>
</template>
