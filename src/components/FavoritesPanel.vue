<script setup>
import { useFavsStore } from '../stores/favs.js';
import FavCard from './FavCard.vue';

const favStore = useFavsStore();

function onImport(e) {
  const f = e.target.files[0];
  if (f) favStore.importFavs(f);
  e.target.value = '';
}
</script>

<template>
  <section class="panel p-favs">
    <h2>⭐ favoritas</h2>
    <div class="tools">
      <button class="btn chunk" id="save-mel" @click="favStore.saveFav()">💾 guardar esta melodía</button>
      <button class="btn chunk" id="export" @click="favStore.exportFavs()">⬇️ bajar archivo</button>
      <label class="btn chunk">⬆️ subir archivo<input type="file" id="import" accept=".json,application/json" hidden @change="onImport"></label>
    </div>
    <ul class="favs" id="favs">
      <FavCard v-for="f in favStore.favs" :key="f.id" :fav="f" />
    </ul>
  </section>
</template>
