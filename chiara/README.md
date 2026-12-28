# Estudio de Chiara

Estudio de música en el navegador: seis pistas, varios loops por pista y partes (intro, verso, estribillo…) para armar una canción. Nació del estudio de Roma (en la carpeta de arriba). Todos los sonidos se sintetizan con la Web Audio API.

```bash
npm install
npm run dev
```

Abre en <http://localhost:8766>. La canción se guarda sola en el `localStorage` de esa dirección.

## Pasar una canción a otra compu

**Exportar** baja un `.json` con las notas, loops, partes, sonidos, tempo y tono. En la otra compu, **Importar** lo abre y se sigue editando. Importar reemplaza la canción actual (Deshacer la recupera mientras no se recargue la página). El formato y las validaciones están en `src/estudio/archivo.js`.

## Teclado

| tecla | acción |
| --- | --- |
| Q W E R T Y | prender o apagar pistas |
| A – L | tocar la pista elegida |
| Z / X | octava grave o aguda |
| 1 – 9 | ir a una parte (si está sonando, cambia en el próximo compás) |
| ← / → | bajar o subir el tono de toda la canción |
| ↑ / ↓ | elegir pista |
| C | grabar notas |
| espacio | play / stop |
| ⌘Z / Ctrl+Z | deshacer |

## Cómo está armado

Lo nuevo está en `src/estudio/`: `musica.js` (pistas, escalas y canción de ejemplo), `audio.js` (sonidos y secuenciador, sin Vue), `store.js` (estado), `visual.js` (cursores y luces), `teclado.js` y `components/`.

Todavía no tiene la voz, la grabación en MP3 ni las favoritas del estudio de Roma.
