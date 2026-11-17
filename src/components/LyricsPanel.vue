<script setup>
import { useLyricsStore } from '../stores/lyrics.js';

const lyrics = useLyricsStore();
</script>

<template>
  <section class="panel p-letra">
    <h2>📝 letra</h2>
    <textarea id="lyrics" placeholder="Escribí acá la canción…" :value="lyrics.text" @input="lyrics.setText($event.target.value)"></textarea>
  </section>
</template>
