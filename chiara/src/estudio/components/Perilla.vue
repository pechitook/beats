<script setup>
import { computed } from 'vue';
const props = defineProps({ nombre: String, valor: Number });
const emit = defineEmits(['cambia']);
const poner = v => emit('cambia', Math.round(Math.min(1, Math.max(0, v)) * 100) / 100);
const ang = computed(() => -135 + props.valor * 270);
let y0 = 0, v0 = 0, activa = false;
function bajar(ev) { activa = true; y0 = ev.clientY; v0 = props.valor; ev.currentTarget.setPointerCapture(ev.pointerId); }
function mover(ev) { if (activa) poner(v0 + (y0 - ev.clientY) / 130); }
function tecla(ev) { const d = { ArrowUp: 0.05, ArrowRight: 0.05, ArrowDown: -0.05, ArrowLeft: -0.05 }[ev.key]; if (d) { ev.preventDefault(); poner(props.valor + d); } }
</script>

<template>
  <div class="perilla" role="slider" tabindex="0" :aria-label="nombre" aria-valuemin="0" aria-valuemax="100" :aria-valuenow="Math.round(valor * 100)"
    title="Arrastrá para arriba o para abajo" @pointerdown="bajar" @pointermove="mover" @pointerup="activa = false" @pointercancel="activa = false" @keydown="tecla">
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <circle class="fondo" cx="24" cy="24" r="20" pathLength="360" stroke-dasharray="270 90" transform="rotate(135 24 24)" />
      <circle class="arco" cx="24" cy="24" r="20" pathLength="360" :stroke-dasharray="`${valor * 270} 360`" transform="rotate(135 24 24)" />
      <circle class="cuerpo" cx="24" cy="24" r="14" /><line x1="24" y1="20" x2="24" y2="12" :transform="`rotate(${ang} 24 24)`" />
    </svg>
    <span>{{ nombre }}</span>
  </div>
</template>
