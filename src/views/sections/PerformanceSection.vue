<template>
  <div>
    <UiGroup v-if="caps.dpi && dpi" :title="t('dpi.title')" :footer="t('dpi.footer')">
      <div class="block hero">
        <div class="readout">
          <input
            class="num tabular"
            inputmode="numeric"
            :aria-label="t('dpi.title')"
            :value="inputText"
            :style="{ width: `${Math.max(3, inputText.length) + 0.5}ch` }"
            @focus="editing = true"
            @input="inputText = $event.target.value.replace(/\D/g, '')"
            @keydown.enter="$event.target.blur()"
            @blur="commitInput"
          />
          <span class="unit">DPI</span>
        </div>
        <p class="caption">
          {{ t("dpi.of", { n: selected + 1, total: dpi.count }) }}
          <span v-if="selected === dpi.active" class="badge">{{ t("dpi.active") }}</span>
        </p>

        <div class="slider-wrap">
          <UiSlider
            v-model="draft"
            :min="caps.dpi.min"
            :max="caps.dpi.max"
            :step="caps.dpi.step"
            :tint="stage.color"
            :label="t('dpi.title')"
            @change="commitValue"
          />
          <div class="scale tabular">
            <span>{{ format(caps.dpi.min) }}</span>
            <span>{{ format(caps.dpi.max) }}</span>
          </div>
        </div>

        <div class="presets">
          <button
            v-for="p in presets"
            :key="p"
            type="button"
            class="preset tabular"
            :class="{ on: stage.value === p }"
            @click="commitValue(p)"
          >
            {{ format(p) }}
          </button>
        </div>

        <div class="stages" role="tablist">
          <button
            v-for="(s, i) in visibleStages"
            :key="i"
            type="button"
            role="tab"
            class="stage"
            :class="{ selected: i === selected }"
            :aria-selected="i === selected"
            @click="selected = i"
          >
            <span class="stage-dot" :style="{ background: s.color }" />
            <span class="stage-value tabular">{{ format(s.value) }}</span>
            <span class="stage-label">{{ i === dpi.active ? t("dpi.active") : t("dpi.stage", { n: i + 1 }) }}</span>
          </button>
        </div>
      </div>

      <UiRow v-if="selected !== dpi.active" clickable @click="setSetting('dpi.active', selected)">
        <template #label><span class="accent">{{ t("dpi.makeActive") }}</span></template>
      </UiRow>
      <UiRow v-if="caps.dpi.colors" :label="t('dpi.color')">
        <label class="swatch" :style="{ background: stage.color }">
          <input type="color" :value="stage.color" :aria-label="t('dpi.color')" @change="setSetting(`dpi.stages.${selected}.color`, $event.target.value)" />
        </label>
      </UiRow>
      <UiRow :label="t('dpi.count')" :value="dpi.count">
        <UiStepper :model-value="dpi.count" :min="1" :max="caps.dpi.maxStages" @update:model-value="setCount" />
      </UiRow>
    </UiGroup>

    <UiGroup v-if="caps.pollingRates?.length" :title="t('polling.title')" :footer="t('polling.footer')">
      <div class="block pad">
        <UiSegmented
          :options="rates"
          :model-value="device.config.pollingRate"
          :label="t('polling.title')"
          @update:model-value="(v) => setSetting('pollingRate', v)"
        />
      </div>
    </UiGroup>
  </div>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import UiGroup from "@/ui/UiGroup.vue";
import UiRow from "@/ui/UiRow.vue";
import UiSlider from "@/ui/UiSlider.vue";
import UiStepper from "@/ui/UiStepper.vue";
import UiSegmented from "@/ui/UiSegmented.vue";
import { device, setSetting } from "@/core/device/store.js";
import { clamp } from "@/core/utils/index.js";
import { t, locale } from "@/i18n/index.js";

const caps = computed(() => device.capabilities ?? {});
const dpi = computed(() => device.config?.dpi);
const selected = ref(dpi.value?.active ?? 0);
const visibleStages = computed(() => dpi.value?.stages.slice(0, dpi.value.count) ?? []);
const stage = computed(() => dpi.value?.stages[selected.value] ?? { value: 800, color: "#0a84ff" });

const draft = ref(stage.value.value);
const editing = ref(false);
const inputText = ref(String(draft.value));

watch(
  () => stage.value.value,
  (v) => (draft.value = v)
);
watch(draft, (v) => {
  if (!editing.value) inputText.value = String(v);
});
watch(
  () => dpi.value?.count,
  (count) => {
    if (count && selected.value >= count) selected.value = count - 1;
  }
);

const presets = computed(() => [400, 800, 1600, 3200, 6400].filter((p) => p >= caps.value.dpi.min && p <= caps.value.dpi.max));
const rates = computed(() =>
  caps.value.pollingRates.map((r) => ({ value: r, label: r < 1000 ? String(r) : `${r / 1000}K` }))
);

const format = (n) => new Intl.NumberFormat(locale.value).format(n);

function normalize(v) {
  const { min, max, step } = caps.value.dpi;
  return clamp(Math.round(v / step) * step, min, max);
}

function commitValue(v) {
  const value = normalize(v);
  draft.value = value;
  if (value !== stage.value.value) setSetting(`dpi.stages.${selected.value}.value`, value);
}

function commitInput() {
  editing.value = false;
  const n = Number(inputText.value);
  if (!n) {
    inputText.value = String(draft.value);
    return;
  }
  commitValue(n);
  inputText.value = String(normalize(n));
}

async function setCount(count) {
  if (dpi.value.active >= count) await setSetting("dpi.active", count - 1);
  await setSetting("dpi.count", count);
}
</script>

<style scoped>
.hero {
  padding: 28px 20px 18px;
  text-align: center;
}
.readout {
  display: inline-flex;
  align-items: baseline;
  gap: 8px;
}
.num {
  font-family: var(--font-display);
  font-size: 64px;
  font-weight: 700;
  letter-spacing: -0.04em;
  line-height: 1;
  border: none;
  background: transparent;
  text-align: right;
  padding: 0;
  outline: none;
  border-radius: 8px;
}
.num:focus {
  background: var(--fill);
}
.unit {
  font-size: 20px;
  font-weight: 600;
  color: var(--text-2);
}
.caption {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 6px;
  font-size: 14px;
  color: var(--text-2);
}
.badge {
  padding: 2px 8px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--green) 16%, transparent);
  color: var(--green);
  font-size: 12px;
  font-weight: 600;
}
.slider-wrap {
  margin: 22px 4px 0;
}
.scale {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: var(--text-3);
  margin-top: 2px;
}
.presets {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 14px;
}
.preset {
  padding: 5px 12px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 500;
  background: var(--fill);
  transition: background 0.2s, color 0.2s;
}
.preset:hover {
  background: var(--fill-strong);
}
.preset.on {
  background: var(--accent-soft);
  color: var(--accent);
}
.stages {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(92px, 1fr));
  gap: 8px;
  margin-top: 22px;
}
.stage {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 12px 6px 10px;
  border-radius: var(--radius);
  background: var(--surface-2);
  border: 2px solid transparent;
  transition: border-color 0.2s var(--ease), background 0.2s var(--ease), transform 0.2s var(--spring);
}
.stage:hover {
  transform: translateY(-1px);
}
.stage.selected {
  border-color: var(--accent);
  background: var(--accent-soft);
}
.stage-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  box-shadow: 0 0 0 2px var(--surface), 0 0 8px currentColor;
}
.stage-value {
  font-size: 16px;
  font-weight: 650;
  letter-spacing: -0.02em;
}
.stage-label {
  font-size: 11px;
  color: var(--text-2);
}
.accent {
  color: var(--accent);
}
.swatch {
  position: relative;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.12), 0 0 0 3px var(--surface), 0 0 0 4px var(--separator);
  cursor: pointer;
  overflow: hidden;
}
.swatch input {
  position: absolute;
  inset: 0;
  opacity: 0;
  cursor: pointer;
}
.pad {
  padding: 14px 16px;
}
@media (max-width: 520px) {
  .num {
    font-size: 52px;
  }
}
</style>
