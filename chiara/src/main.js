import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import './estudio/estudio.css';
import { conectar } from './estudio/audio.js';
import { useEstudio } from './estudio/store.js';

const app = createApp(App).use(createPinia());
const estudio = useEstudio();
conectar(() => ({ cancion: estudio.cancion, modo: estudio.modo }));
app.mount('#app');
