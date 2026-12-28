# 🎤 estudio de Roma

> En este repo hay dos estudios independientes: el de Roma, en la raíz, y el de Chiara, en [`chiara/`](chiara/README.md).
> Publicados: [Roma](https://pechitook.github.io/beats/roma/) · [Chiara](https://pechitook.github.io/beats/chiara/)

Un estudio de música para jugar en familia: armar melodías con onda reggaetón, pop o cumbia, prenderles capas de ritmo y cantar arriba con efectos de voz. Todos los sonidos se sintetizan en el navegador con la Web Audio API, sin samples.

La interfaz arranca simple, con las capas y la melodía, y se le van sumando cosas a medida que hacen falta desde el menú **⌘K / Ctrl+K** (o el botón **✨ más**).

## Cómo usarlo

Requiere Node 20 o más nuevo.

```bash
npm install
npm run dev
```

Abre en <http://localhost:8765>. El puerto es fijo porque las melodías y favoritas se guardan en el `localStorage` de ese origen; si cambia el puerto, no aparecen.

Para generar la versión estática:

```bash
npm run build
```

El resultado queda en `dist/`.

## Qué tiene

- **Vibes**: 🌴 playa, 🎉 fiesta, 🌙 lento y 💃 cumbia. Cada una tiene su tempo, sus acordes y su patrón de ritmo.
- **Capas**: ritmo, guitarra, bajo, palmas y maracas. Se prenden y apagan en vivo.
- **Melodía**: 8 pads en la escala pentatónica de La menor, así que nada suena mal. Abajo hay una grilla de 32 pasos para poner, sacar y arrastrar notas. Tocar la grilla no hace sonar la nota: suena cuando le toca en el loop.
- **Grabar melodía**: se toca en los pads mientras suena el loop y las notas quedan en la grilla, cuantizadas al paso más cercano.

Desde el menú ⌘K se agregan:

| función | qué suma |
| --- | --- |
| 🐋 graves | 5 notas más graves (teclas Z–B) y sus filas en la grilla |
| ⭐ melodías extras | guardar favoritas, cargarlas y pasarlas como archivo JSON |
| 🎹 sonidos | 10 instrumentos para la melodía (marimba, piano, synth, piano cumbia…) |
| 🎛️ capas con modificadores | variantes de cada capa: clap-clap, redoble, saltarín, 3-3-2… |
| 🎧 corregir retraso | compensa el retraso de los auriculares Bluetooth al grabar |
| 🎙️ voz y letra | micrófono con efectos (normal, estrella, cueva, ardilla, monstruo, robot) y un lugar para escribir la letra |
| 💿 grabar canción | graba todo lo que suena, voz incluida, y lo baja en MP3 para compartir |

Lo que está apagado no se ve, no responde al teclado y no suena.

## Teclado

| tecla | acción |
| --- | --- |
| A S D F G H J K | notas |
| Z X C V B | notas graves |
| Q W E R T | prender o apagar capas |
| ⇧ + Q–T | pasar a la siguiente variante de la capa |
| 1 – 0 | elegir sonido |
| espacio | play / stop |
| − / + | volumen general |
| ⌘K / Ctrl+K | menú de funciones |

## Cómo está armado

Vite + Vue 3 + Pinia, en JavaScript.

```
src/
  audio/        motor de sonido, sin Vue
    engine.js         AudioContext, buses y volumen general
    instruments.js    instrumentos sintetizados (bombo, timbal, güiro, marimba…)
    sequencer.js      reloj con scheduler "lookahead" que programa cada paso
    voice.js          micrófono y cadenas de efectos de voz
    songRecorder.js   grabación con MediaRecorder y conversión a MP3
  music/
    constants.js      vibes, acordes, patrones, variantes, notas y colores
  stores/       estado (Pinia) y persistencia en localStorage
    studio.js         vibe, capas, variantes, sonido, volumen, play/stop
    melody.js         grilla, deshacer, grabación desde los pads
    favs.js           favoritas, importar y exportar
    voice.js          micrófono, efectos y dispositivos
    song.js           canciones grabadas
    lyrics.js         letra
    features.js       qué funciones están prendidas
  composables/
    useKeyboard.js    atajos de teclado
    useVisuals.js     un solo requestAnimationFrame para luces y cursor
  components/   un componente por panel
  styles/global.css
legacy/estudio-v1.html  la primera versión, todo en un solo archivo HTML
ejemplos/               melodías de ejemplo para subir desde ⭐
```

Algunas reglas que conviene mantener:

- **El audio no pasa por la reactividad de Vue.** Los nodos de Web Audio viven en módulos JS comunes. El secuenciador lee el estado de los stores en cada paso a través de `setSchedulerSource` (en `main.js`).
- **Las animaciones tampoco.** `useVisuals` escribe variables CSS (`--g`, `--h`, `--b`, `--v`) directo en el DOM, para que no haya un render de Vue por cuadro.
- **Todo está en Do mayor / La menor.** Las melodías usan la pentatónica, así que cualquier combinación suena bien.

### Agregar una función nueva al menú

1. Sumarla a `FEATURES` en `src/stores/features.js`.
2. Mostrar el panel o el control con `v-if="features.on.<id>"`.
3. Si tiene atajos de teclado o hace sonar algo, cortarlo también en `useKeyboard.js` o en la fuente del secuenciador (`main.js`).

## Datos guardados

Todo queda en el `localStorage` del navegador, con el prefijo `estudio:`: melodía (`mel`), favoritas (`favs`), vibe, capas, variantes, sonido, volumen, efectos, dispositivos, letra y funciones prendidas. Para no perder favoritas al cambiar de navegador o de compu, bajarlas con **⬇️ bajar archivo** y volver a subirlas.

## Publicación

Cada push a `main` compila los dos estudios y los publica en GitHub Pages (`.github/workflows/pages.yml`): Roma en `/beats/roma/`, Chiara en `/beats/chiara/` y una portada en `/beats/` (`pages/index.html`).

Los dos quedan bajo el mismo dominio y comparten `localStorage`, así que cada uno usa su prefijo: `estudio:` el de Roma y `chiara:` el de Chiara. No hay que cambiarlos ni repetirlos.
