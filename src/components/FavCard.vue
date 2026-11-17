<script setup>
import { ref, computed, onMounted } from 'vue';
import { NROWS, PAD_COLORS, INSTS, VIBES } from '../music/constants.js';
import { useFavsStore } from '../stores/favs.js';

const props = defineProps({ fav: { type: Object, required: true } });
const favStore = useFavsStore();
const card = ref(null);
const nameEl = ref(null);

// El nombre se escribe en el input una sola vez (así el texto que pasa de 40 letras se ve, aunque no se guarda, como antes).
onMounted(() => { nameEl.value.value = props.fav.name; });

// Vista previa: un rectángulo por nota.
const rects = computed(() => {
  const out = [];
  props.fav.melody.forEach((s, p) => s.forEach(n => out.push({ key: p + ':' + n, x: p + 0.1, y: NROWS - 1 - n + 0.1, fill: PAD_COLORS[n] })));
  return out;
});

function use() {
  favStore.loadFav(props.fav);
  const el = card.value;
  el.classList.remove('loaded'); void el.offsetWidth; el.classList.add('loaded');
}
function del() {
  if (confirm(`¿Borrar "${props.fav.name}"?`)) favStore.deleteFav(props.fav);
}
</script>

<template>
  <li class="fav" ref="card">
    <div class="hd"><span class="em">{{ fav.emoji }}</span><input ref="nameEl" aria-label="Nombre de la melodía" @input="favStore.renameFav(fav, $event.target.value)"></div>
    <svg :viewBox="`0 0 32 ${NROWS}`" preserveAspectRatio="none" @click="use">
      <rect v-for="r in rects" :key="r.key" :x="r.x" :y="r.y" width="0.8" height="0.8" rx="0.2" :fill="r.fill" />
    </svg>
    <div class="meta">{{ INSTS[fav.inst] }} · {{ VIBES[fav.vibe].name }}</div>
    <div class="acts"><button class="use" @click="use">▶ usar</button><button class="del" aria-label="Borrar" @click="del">🗑️</button></div>
  </li>
</template>
