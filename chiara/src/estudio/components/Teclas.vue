<script setup>
import { computed } from 'vue';
import { TECLAS, nFilas, nombreFila } from '../musica.js';
import { useEstudio } from '../store.js';
defineProps({ apretadas: Object });
const e = useEstudio();
const teclas = computed(() => [...TECLAS].map((k, i) => ({ k, i, r: i + e.octava * 7 })).filter(t => t.r < nFilas(e.P)));
let soltar = null;
</script>

<template>
  <footer class="teclas" :style="{ '--c': e.P.c }" :aria-label="'Tocar ' + e.P.name">
    <button v-for="t in teclas" :key="t.k" class="tecla nota" :class="{ baja: apretadas.has(t.i) }" @pointerdown.prevent="soltar = e.tocar(t.r)" @pointerup="soltar?.(); soltar = null">
      <span>{{ t.k }}</span><small>{{ nombreFila(e.P, t.r, e.cancion.tono, e.cancion.escala) }}</small>
    </button>
    <div v-if="e.P.n > 14" class="octavas"><button class="boton" :class="{ on: !e.octava }" @click="e.octava = 0"><kbd>Z</kbd> Grave</button><button class="boton" :class="{ on: e.octava }" @click="e.octava = 1"><kbd>X</kbd> Agudo</button></div>
  </footer>
</template>
