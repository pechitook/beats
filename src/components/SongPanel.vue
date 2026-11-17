<script setup>
import { watch } from 'vue';
import { useSongStore, songFileName } from '../stores/song.js';
import { els } from '../composables/useVisuals.js';

const song = useSongStore();

// Al terminar la grabación se borra el cronómetro (lo escribe el loop visual mientras graba).
watch(() => song.recording, on => {
  if (!on && els.songTime) els.songTime.textContent = '';
}, { flush: 'sync' });
</script>

<template>
  <section class="panel p-cancion">
    <h2>💿 grabar canción</h2>
    <div class="tools">
      <button class="btn chunk" id="song" :class="{ on: song.recording }" @click="song.toggle()"><span class="rd"></span><span id="song-label">{{ song.recording ? 'terminar' : 'grabar' }}</span></button>
      <span id="song-time" :ref="(el) => (els.songTime = el)"></span>
    </div>
    <ul class="songs" id="songs">
      <li v-for="s in song.list" :key="s.id">
        <input aria-label="Nombre de la canción" v-model="s.name">
        <audio controls :src="s.url"></audio>
        <span class="song-acts"><a class="dl" :href="s.dl || undefined" :download="s.dl ? songFileName(s) : undefined">{{ s.dl ? `⬇️ bajar ${s.ext}` : '⏳ preparando mp3…' }}</a><button v-if="s.canShare" class="share" @click="song.share(s)">📤 compartir</button></span>
      </li>
    </ul>
  </section>
</template>
