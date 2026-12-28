<script setup>
import { computed } from 'vue';
import { PASOS, nFilas } from '../musica.js';
const props = defineProps({ p: Object, loop: Object, bars: Number });
const alto = computed(() => nFilas(props.p));
const ancho = computed(() => props.bars * PASOS);
// El loop se dibuja repetido hasta llenar la parte, igual que suena.
const notas = computed(() => {
  const largo = props.loop.bars * PASOS, out = [];
  for (let o = 0; o < ancho.value; o += largo) props.loop.notes.forEach(x => { if (o + x.s < ancho.value) out.push({ x: o + x.s, y: alto.value - 1 - x.r, w: Math.min(x.d, ancho.value - o - x.s) }); });
  return out;
});
const cortes = computed(() => { const c = []; for (let x = props.loop.bars; x < props.bars; x += props.loop.bars) c.push(x * PASOS); return c; });
</script>

<template>
  <svg :viewBox="`0 0 ${ancho} ${alto}`" preserveAspectRatio="none" aria-hidden="true">
    <line v-for="c in cortes" :key="'c' + c" :x1="c" :x2="c" y1="0" :y2="alto" vector-effect="non-scaling-stroke" />
    <rect v-for="(n, i) in notas" :key="i" :x="n.x + 0.1" :y="n.y + 0.12" :width="n.w - 0.3" height="0.76" />
  </svg>
</template>
