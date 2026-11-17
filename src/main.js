import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import './styles/global.css';
import { setAudioConfigProvider } from './audio/engine.js';
import { setSchedulerSource } from './audio/sequencer.js';
import { useStudioStore } from './stores/studio.js';
import { useMelodyStore } from './stores/melody.js';
import { useVoiceStore } from './stores/voice.js';
import { useFavsStore } from './stores/favs.js';
import { useSongStore } from './stores/song.js';
import { useLyricsStore } from './stores/lyrics.js';
import { useFeaturesStore } from './stores/features.js';
import { LOW } from './music/constants.js';

const app = createApp(App);
const pinia = createPinia();
app.use(pinia);

// El orden importa: favoritas lee las capas guardadas, así que el estudio va primero.
const studio = useStudioStore();
const melody = useMelodyStore();
const voice = useVoiceStore();
useFavsStore(); useSongStore(); useLyricsStore();
const features = useFeaturesStore();

// Enlaces entre el audio (JS puro) y el estado (Pinia): el audio pide los datos cuando los necesita.
setAudioConfigProvider(() => ({ masterVol: studio.masterVol, outDev: voice.outDev }));
setSchedulerSource(() => ({
  // Sin "capas con modificadores" todas las capas suenan en su variante normal.
  vibeKey: studio.vibe, layers: studio.layers, variants: features.on.variantes ? studio.variants : {}, melody: melody.melody, inst: studio.inst,
  // Sin "graves" las notas graves guardadas no suenan (tampoco se ven en la grilla).
  minNote: features.on.graves ? 0 : LOW,
}));

voice.init();
app.mount('#app');
