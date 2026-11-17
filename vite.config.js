import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

// El puerto 8765 es fijo: el localStorage vive por origen (http://localhost:8765),
// así que cambiarlo haría "desaparecer" las favoritas y la configuración guardadas.
export default defineConfig({
  plugins: [vue()],
  server: { port: 8765, strictPort: true },
  preview: { port: 8765, strictPort: true },
});
