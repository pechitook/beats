<script setup>
import { ref, watch, nextTick } from 'vue';
import { FX } from '../music/constants.js';
import { useVoiceStore } from '../stores/voice.js';
import { els } from '../composables/useVisuals.js';

const voice = useVoiceStore();
const micSel = ref(null);
const outSel = ref(null);

// Lo que se ve seleccionado en una lista: el dispositivo guardado si está en la lista, si no el primero (como antes).
function showSelected(sel, list, cur) {
  if (!sel) return;
  const i = list.findIndex(o => o.value === cur);
  sel.selectedIndex = i >= 0 ? i : 0;
}
watch(() => [voice.micList, voice.micDev], () => nextTick(() => showSelected(micSel.value, voice.micList, voice.micDev)));
watch(() => [voice.outList, voice.outDev], () => nextTick(() => showSelected(outSel.value, voice.outList, voice.outDev || 'default')));
</script>

<template>
  <section class="panel p-voz">
    <h2>🎙️ voz</h2>
    <button class="mic chunk" id="mic" :class="{ on: voice.micOn }" :ref="(el) => (els.mic = el)" @click="voice.toggleMic()">
      <span class="rd"></span><span id="mic-label">{{ voice.micOn ? 'micrófono prendido' : 'prender micrófono' }}</span>
    </button>

    <div class="fx" id="fx">
      <button v-for="f in FX" :key="f.id" :class="['fxb chunk', { on: f.id === voice.fxKey }]" @click="voice.setFx(f.id)"><span class="e">{{ f.e }}</span><b>{{ f.name }}</b><small>{{ f.d }}</small></button>
    </div>

    <div class="devs">
      <label class="dev"><span>🎤 micrófono</span><select id="mic-dev" ref="micSel" @change="voice.setMicDev($event.target.value)"><option v-for="(o, i) in voice.micList" :key="i" :value="o.value">{{ o.text }}</option></select></label>
      <label class="dev" id="out-wrap" :hidden="!voice.outSupported"><span>🎧 se escucha en</span><select id="out-dev" ref="outSel" @change="voice.setOutDev($event.target.value)"><option v-for="(o, i) in voice.outList" :key="i" :value="o.value">{{ o.text }}</option></select></label>
    </div>

    <div class="slider"><span class="sl">sensibilidad</span><input type="range" id="mic-gain" min="0" max="3" step="0.05" aria-label="Sensibilidad del micrófono" :value="voice.micGain" @input="voice.setMicGain(+$event.target.value)"></div>
    <div class="slider"><span class="sl">volumen voz</span><input type="range" id="vol" min="0" max="1.5" step="0.05" aria-label="Volumen de la voz" :value="voice.voiceVol" @input="voice.setVoiceVol(+$event.target.value)"></div>
    <p class="note">Usá el micrófono de la compu: el de los auriculares Bluetooth suena como llamada. Si chilla, bajá el volumen de la voz.</p>
  </section>
</template>
