<script setup>
import AppHeader from './components/AppHeader.vue';
import StatusStrip from './components/StatusStrip.vue';
import LayersPanel from './components/LayersPanel.vue';
import MelodyPanel from './components/MelodyPanel.vue';
import FavoritesPanel from './components/FavoritesPanel.vue';
import VoicePanel from './components/VoicePanel.vue';
import LyricsPanel from './components/LyricsPanel.vue';
import SongPanel from './components/SongPanel.vue';
import KeyLegend from './components/KeyLegend.vue';
import { useKeyboard } from './composables/useKeyboard.js';
import { useVisuals } from './composables/useVisuals.js';
import CommandMenu from './components/CommandMenu.vue';
import { useFeaturesStore } from './stores/features.js';

const features = useFeaturesStore();

useKeyboard();
useVisuals();
</script>

<template>
  <div class="app">
    <AppHeader />
    <StatusStrip />

    <div class="grid" :class="{ solo: !(features.on.voz || features.on.grabar) }">
      <div>
        <LayersPanel />
        <MelodyPanel />
        <FavoritesPanel v-if="features.on.favoritas" />
      </div>

      <div v-if="features.on.voz || features.on.grabar">
        <template v-if="features.on.voz">
          <VoicePanel />
          <LyricsPanel />
        </template>
        <SongPanel v-if="features.on.grabar" />
      </div>
    </div>

    <KeyLegend />
    <CommandMenu />
  </div>
</template>
