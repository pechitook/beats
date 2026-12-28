import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

// El puerto 8766 es fijo: el localStorage vive por origen (http://localhost:8766),
// así que cambiarlo haría "desaparecer" las canciones guardadas. (8765 es el estudio de Roma.)
export default defineConfig({
  plugins: [vue()],
  server: { port: 8766, strictPort: true },
  preview: { port: 8766, strictPort: true },
});
