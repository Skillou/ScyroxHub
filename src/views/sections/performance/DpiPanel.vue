<template>
  <section class="dpi card" aria-labelledby="dpi-title">
    <div class="dpi-head">
      <h2 id="dpi-title" class="h">{{ t("dpi.title") }}</h2>
      <span class="muted small">{{ t("dpi.hint") }}</span>
    </div>

    <div class="stages" role="radiogroup" :aria-label="t('dpi.title')">
      <button
        v-for="(s, i) in visibleStages"
        :key="i"
        type="button"
        role="radio"
        class="stage"
        :class="{ on: i === selected }"
        :aria-checked="i === selected"
        :style="{ '--c': accentAt(i).base, '--tint': accentAt(i).tint }"
        @click="selected = i"
      >
        <span class="stage-top">
          <span class="stage-dot" aria-hidden="true" />
          {{ t("dpi.stage", { n: i + 1 }) }}
          <span v-if="i === dpi.active" class="active-badge">{{ t("dpi.active") }}</span>
        </span>
        <span class="stage-value tabular">{{ fmt(s.value) }}</span>
        <span class="stage-bar" aria-hidden="true" />
      </button>
    </div>

    <div class="editor" :style="{ '--c': color }">
      <div class="editor-row">
        <label :for="inputId" class="editor-label">{{ t("dpi.stage", { n: selected + 1 }) }}</label>
        <div class="readout">
          <input
            :id="inputId"
            class="num tabular"
            inputmode="numeric"
            autocomplete="off"
            :aria-label="t('dpi.value', { n: selected + 1 })"
            :value="inputText"
            :style="{ width: `${Math.max(3, inputText.length) + 1}ch` }"
            @focus="editing = true"
            @input="onInput"
            @keydown.enter="$event.target.blur()"
            @keydown.esc="cancelInput($event)"
            @blur="commitInput"
          />
          <span class="unit">DPI</span>
        </div>
      </div>

      <UiSlider
        v-model="draft"
        :min="caps.min"
        :max="caps.max"
        :step="caps.step"
        :tint="color"
        :label="t('dpi.value', { n: selected + 1 })"
        :value-text="`${fmt(draft)} DPI`"
        @change="commitValue"
      />
      <div class="scale tabular" aria-hidden="true">
        <span>{{ fmt(caps.min) }}</span>
        <span>{{ fmt(caps.max) }}</span>
      </div>

      <div class="presets">
        <button
          v-for="p in presets"
          :key="p"
          type="button"
          class="preset tabular"
          :class="{ on: stage.value === p }"
          :aria-pressed="stage.value === p"
          @click="commitValue(p)"
        >
          {{ fmt(p) }}
        </button>
      </div>
    </div>

    <div class="actions">
      <UiButton v-if="selected !== dpi.active" variant="primary" size="md" @click="setSetting('dpi.active', selected)">
        {{ t("dpi.makeActive") }}
      </UiButton>
      <span v-else class="in-use"><Check :size="16" :stroke-width="2.6" /> {{ t("dpi.active") }}</span>

      <span class="spacer" />

      <label v-if="caps.colors" class="led">
        <span class="small muted">{{ t("dpi.color") }}</span>
        <span class="swatch" :style="{ background: stage.color }">
          <input type="color" :value="stage.color" :aria-label="t('dpi.color')" @change="setSetting(`dpi.stages.${selected}.color`, $event.target.value)" />
        </span>
      </label>

      <div class="count">
        <span class="small muted">{{ t("dpi.count") }}</span>
        <UiStepper
          :display="dpi.count"
          :label="t('dpi.count')"
          :can-decrement="dpi.count > 1"
          :can-increment="dpi.count < caps.maxStages"
          :decrement-label="t('lod.decrease')"
          :increment-label="t('lod.increase')"
          @decrement="setCount(dpi.count - 1)"
          @increment="setCount(dpi.count + 1)"
        />
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, ref, useId, watch } from "vue";
import { Check } from "lucide-vue-next";
import UiSlider from "@/ui/UiSlider.vue";
import UiStepper from "@/ui/UiStepper.vue";
import UiButton from "@/ui/UiButton.vue";
import { batchSettings, device, setSetting } from "@/core/device/store.js";
import { accentAt } from "@/core/palette.js";
import { clamp } from "@/core/utils/index.js";
import { fmt, t } from "@/i18n/index.js";

const inputId = `dpi-${useId()}`;
const caps = computed(() => device.capabilities.dpi);
const dpi = computed(() => device.config.dpi);

const selected = ref(dpi.value?.active ?? 0);
const visibleStages = computed(() => dpi.value.stages.slice(0, dpi.value.count));
const stage = computed(() => dpi.value.stages[selected.value] ?? dpi.value.stages[0]);
const color = computed(() => accentAt(selected.value).base);

const draft = ref(stage.value.value);
const editing = ref(false);
const inputText = ref(String(draft.value));

// Valeur réelle (quantifiée par la souris, changement de profil…) → brouillon.
watch(
  () => stage.value.value,
  (v) => (draft.value = v)
);
watch(selected, () => (draft.value = stage.value.value));
watch(draft, (v) => {
  if (!editing.value) inputText.value = String(v);
});
watch(
  () => dpi.value.count,
  (count) => {
    if (selected.value >= count) selected.value = count - 1;
  }
);
// Le bouton DPI de la souris change le niveau actif : on suit.
watch(
  () => dpi.value.active,
  (a) => (selected.value = a)
);

const presets = computed(() => [400, 800, 1600, 3200, 6400, 12800].filter((p) => p >= caps.value.min && p <= caps.value.max));

function normalize(v) {
  const { min, max, step } = caps.value;
  return clamp(Math.round(v / step) * step, min, max);
}
function commitValue(v) {
  const value = normalize(v);
  draft.value = value;
  inputText.value = String(value);
  if (value !== stage.value.value) setSetting(`dpi.stages.${selected.value}.value`, value);
}
function onInput(e) {
  editing.value = true;
  inputText.value = e.target.value.replace(/\D/g, "").slice(0, 6);
  e.target.value = inputText.value;
}
function commitInput() {
  if (!editing.value) return;
  editing.value = false;
  const n = Number(inputText.value);
  if (!n) {
    inputText.value = String(draft.value);
    return;
  }
  commitValue(n);
}
function cancelInput(e) {
  editing.value = false;
  inputText.value = String(draft.value);
  e.target.blur();
}

function setCount(count) {
  return batchSettings(async () => {
    if (dpi.value.active >= count) await setSetting("dpi.active", count - 1);
    await setSetting("dpi.count", count);
  });
}
</script>

<style scoped>
.dpi {
  border-radius: var(--r-xl);
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.dpi-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: baseline;
  gap: 8px;
}
.h {
  font-size: 17px;
  font-weight: 600;
}
.small {
  font-size: 13px;
}
.stages {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 12px;
}
.stage {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 14px;
  border-radius: var(--r-lg);
  border: 2px solid var(--line);
  background: var(--glass-bg);
  text-align: left;
  transition: border-color 0.2s var(--ease), background 0.2s var(--ease), transform 0.2s var(--spring);
}
.stage:hover {
  transform: translateY(-2px);
}
.stage.on {
  border-color: var(--c);
  background: var(--tint);
}
.stage-top {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--text-2);
}
.stage-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--c);
}
.active-badge {
  margin-left: auto;
  padding: 1px 8px;
  border-radius: var(--r-pill);
  background: var(--success-bg);
  color: var(--success);
  font-size: 11px;
  font-weight: 600;
}
.stage-value {
  font-size: 22px;
  font-weight: 700;
  letter-spacing: -0.02em;
}
.stage-bar {
  height: 4px;
  margin-top: 6px;
  border-radius: var(--r-pill);
  background: var(--c);
}

.editor {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.editor-row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
}
.editor-label {
  font-size: 13px;
  font-weight: 500;
}
.readout {
  display: inline-flex;
  align-items: baseline;
  gap: 6px;
}
.num {
  font-family: var(--font-display);
  font-size: 28px;
  font-weight: 700;
  letter-spacing: -0.03em;
  text-align: right;
  border: none;
  border-radius: 8px;
  background: transparent;
  padding: 0 4px;
  min-width: 0;
}
.num:hover {
  background: var(--hover);
}
.num:focus {
  outline: 2px solid var(--c);
  background: var(--surface);
}
.unit {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-2);
}
.scale {
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  color: var(--text-2);
}
.presets {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 8px;
}
.preset {
  height: 30px;
  padding: 0 12px;
  border-radius: var(--r-pill);
  font-size: 13px;
  font-weight: 500;
  background: var(--btn-2);
  transition: background 0.2s, color 0.2s;
}
.preset:hover {
  background: var(--btn-2-hover);
}
.preset.on {
  background: var(--inverse);
  color: var(--on-inverse);
  font-weight: 600;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
  padding-top: 16px;
  border-top: 1px solid var(--line);
}
.spacer {
  flex: 1 1 auto;
}
.in-use {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 36px;
  padding: 0 14px;
  border-radius: var(--r-pill);
  background: var(--success-bg);
  color: var(--success);
  font-weight: 600;
}
.led,
.count {
  display: flex;
  align-items: center;
  gap: 10px;
}
.swatch {
  position: relative;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.12), 0 0 0 3px var(--surface), 0 0 0 4px var(--line-strong);
  cursor: pointer;
  overflow: hidden;
}
.swatch input {
  position: absolute;
  inset: 0;
  opacity: 0;
  cursor: pointer;
}
.swatch:focus-within {
  outline: 2px solid var(--focus);
  outline-offset: 4px;
}

@media (max-width: 700px) {
  .dpi {
    padding: 18px;
  }
  .stages {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .spacer {
    display: none;
  }
}
</style>
