<script setup>
import { computed } from 'vue';
import { VIBES, INSTS } from '../music/constants.js';
import { useStudioStore } from '../stores/studio.js';
import { useVoiceStore } from '../stores/voice.js';
import { useMelodyStore } from '../stores/melody.js';
import { useSongStore } from '../stores/song.js';
import { useFeaturesStore } from '../stores/features.js';
import { els } from '../composables/useVisuals.js';

const studio = useStudioStore();
const voice = useVoiceStore();
const melody = useMelodyStore();
const song = useSongStore();
const features = useFeaturesStore();

const vibeText = computed(() => {
  const v = VIBES[studio.vibe];
  return `${v.name} · ${v.showBpm || v.bpm} bpm`;
});
const recLive = computed(() => melody.recording || song.recording);
</script>

<template>
  <section class="screen">
    <div class="ro tl" id="ro-vibe">{{ vibeText }}</div>
    <div class="ro tr" id="ro-inst">{{ INSTS[studio.inst] }}</div>
    <div class="ro bl" id="ro-step" :ref="(el) => (els.roStep = el)">compás –</div>
    <div class="ro br"><span v-if="features.on.voz" class="tag" id="ro-mic" :class="{ live: voice.micOn }">🎤 voz</span><span class="tag" id="ro-rec" :class="{ live: recLive }">● rec</span></div>
  </section>
</template>
