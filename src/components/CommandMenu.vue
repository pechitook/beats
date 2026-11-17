<script setup>
// Menú ⌘K / Ctrl+K: buscar y prender o apagar funciones. Flechas para moverse, Enter para cambiar, Esc para cerrar.
import { ref, computed, watch, nextTick } from 'vue';
import { FEATURES, useFeaturesStore } from '../stores/features.js';

const features = useFeaturesStore();
const q = ref('');
const sel = ref(0);
const input = ref(null);

const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const list = computed(() => FEATURES.filter(f => norm(f.name + ' ' + f.d).includes(norm(q.value))));

watch(() => features.menuOpen, open => {
  if (!open) return;
  q.value = ''; sel.value = 0;
  nextTick(() => input.value && input.value.focus());
});
watch(q, () => { sel.value = 0; });

function onKey(e) {
  if (e.key === 'Escape') { e.preventDefault(); features.closeMenu(); }
  else if (e.key === 'ArrowDown') { e.preventDefault(); sel.value = (sel.value + 1) % Math.max(1, list.value.length); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); sel.value = (sel.value - 1 + list.value.length) % Math.max(1, list.value.length); }
  else if (e.key === 'Enter') { e.preventDefault(); const f = list.value[sel.value]; if (f) features.toggle(f.id); }
}
</script>

<template>
  <Teleport to="body">
    <div v-if="features.menuOpen" class="cmdk-back" @pointerdown.self="features.closeMenu()">
      <div class="cmdk chunk" role="dialog" aria-label="Agregar o sacar cosas del estudio">
        <div class="cmdk-hd">
          <span class="cmdk-t">✨ ¿qué querés usar?</span>
          <button class="cmdk-x" aria-label="Cerrar" @click="features.closeMenu()">✕</button>
        </div>
        <input ref="input" v-model="q" class="cmdk-q" placeholder="buscar…" aria-label="Buscar" @keydown="onKey">
        <ul class="cmdk-list">
          <li v-for="(f, i) in list" :key="f.id">
            <button :class="['cmdk-it', { sel: i === sel, on: features.on[f.id] }]" :aria-pressed="features.on[f.id]" @click="features.toggle(f.id)" @pointerenter="sel = i">
              <span class="e">{{ f.e }}</span>
              <span class="tx"><b>{{ f.name }}</b><small>{{ f.d }}</small></span>
              <span class="sw"><span></span></span>
            </button>
          </li>
          <li v-if="!list.length" class="cmdk-none">no hay nada con ese nombre</li>
        </ul>
        <div class="cmdk-ft">↑ ↓ elegir · enter prender/apagar · esc cerrar</div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.cmdk-back{position:fixed;inset:0;z-index:50;background:rgba(46,26,92,.35);display:flex;align-items:flex-start;justify-content:center;padding:10vh 16px 16px}
.cmdk{width:100%;max-width:520px;background:var(--bg);border-radius:28px;padding:18px;box-shadow:0 8px 0 var(--ink)}
.cmdk-hd{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}
.cmdk-t{font:400 26px var(--head)}
.cmdk-x{background:var(--white);border:2px solid var(--ink);border-radius:50%;width:34px;height:34px;font-size:16px;font-weight:700;color:var(--ink)}
.cmdk-q{width:100%;box-sizing:border-box;font:500 18px var(--body);color:var(--ink);background:var(--white);border:3px solid var(--ink);border-radius:999px;padding:10px 18px;margin-bottom:12px;outline:none;-webkit-user-select:text;user-select:text}
.cmdk-q:focus{box-shadow:0 0 0 4px var(--yellow)}
.cmdk-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px;max-height:60vh;overflow:auto}
.cmdk-it{width:100%;display:flex;align-items:center;gap:14px;text-align:left;background:var(--white);border:2px solid #E3D8F5;border-radius:20px;padding:10px 14px;color:var(--ink);font-family:var(--body)}
.cmdk-it.sel{border-color:var(--ink)}
.cmdk-it .e{font-size:28px;line-height:1}
.cmdk-it .tx{flex:1;display:flex;flex-direction:column;min-width:0}
.cmdk-it b{font-size:18px;font-weight:600}
.cmdk-it small{font-size:14px;color:var(--mute)}
.sw{flex:none;width:46px;height:26px;border-radius:999px;border:2px solid var(--ink);background:#E3D8F5;position:relative;transition:background .15s}
.sw span{position:absolute;top:2px;left:2px;width:18px;height:18px;border-radius:50%;background:var(--white);border:2px solid var(--ink);box-sizing:border-box;transition:transform .15s}
.cmdk-it.on .sw{background:var(--green)}
.cmdk-it.on .sw span{transform:translateX(20px)}
.cmdk-none{padding:12px;color:var(--mute);text-align:center}
.cmdk-ft{margin-top:12px;font-size:13px;color:var(--mute);text-align:center}
</style>
