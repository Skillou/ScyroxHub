<template>
  <div class="page">
    <header>
      <h1 class="page-title">{{ t("nav.performance") }}</h1>
      <p class="page-sub">{{ t("performance.subtitle") }}</p>
    </header>

    <PollingRateCard
      v-if="caps.pollingRates?.length && cfg.pollingRate"
      :model-value="cfg.pollingRate"
      :rates="rates"
      :wired="!!device.info?.wired"
      @update:model-value="(v) => setSetting('pollingRate', v)"
    />

    <section v-if="hasPerfMode" aria-labelledby="sensor-title">
      <h2 id="sensor-title" class="sub-title">{{ t("sensorMode.title") }}</h2>
      <div class="modes" role="radiogroup" aria-labelledby="sensor-title">
        <button
          v-for="m in modes"
          :key="m.id"
          type="button"
          role="radio"
          class="mode card"
          :class="{ on: m.on }"
          :aria-checked="m.on"
          :style="{ '--c': ACCENTS[m.color].base }"
          @click="!m.on && setSetting('toggles.highPerformance', m.value)"
        >
          <span class="mode-top">
            <span class="mode-name">
              <ColorChip :color="m.color" :size="30"><component :is="m.icon" :size="16" fill="#fff" :stroke-width="0" /></ColorChip>
              {{ m.name }}
            </span>
            <span class="radio" aria-hidden="true" />
          </span>
          <span class="mode-desc">{{ m.desc }}</span>
        </button>
      </div>
    </section>

    <DpiPanel v-if="caps.dpi && cfg.dpi" />
    <AimCalculator v-if="caps.dpi && cfg.dpi" />

    <section v-if="caps.lod?.length" class="card lod" aria-labelledby="lod-title">
      <div class="lod-text">
        <h2 id="lod-title" class="lod-title">{{ t("lod.title") }}</h2>
        <p class="muted small">{{ t("lod.hint") }}</p>
      </div>
      <UiStepper
        :display="lodLabel"
        :label="t('lod.title')"
        :can-decrement="lodIndex > 0"
        :can-increment="lodIndex < caps.lod.length - 1"
        :decrement-label="t('lod.decrease')"
        :increment-label="t('lod.increase')"
        @decrement="stepLod(-1)"
        @increment="stepLod(1)"
      />
    </section>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { Leaf, Zap } from "lucide-vue-next";
import PollingRateCard from "./performance/PollingRateCard.vue";
import DpiPanel from "./performance/DpiPanel.vue";
import AimCalculator from "./performance/AimCalculator.vue";
import UiStepper from "@/ui/UiStepper.vue";
import ColorChip from "@/ui/ColorChip.vue";
import { device, setSetting } from "@/core/device/store.js";
import { ACCENTS } from "@/core/palette.js";
import { t } from "@/i18n/index.js";

const caps = computed(() => device.capabilities ?? {});
const cfg = computed(() => device.config ?? {});

// La valeur actuelle reste sélectionnable même si le pilote ne la liste pas.
const rates = computed(() => {
  const list = [...caps.value.pollingRates];
  if (cfg.value.pollingRate && !list.includes(cfg.value.pollingRate)) list.push(cfg.value.pollingRate);
  return list.sort((a, b) => a - b);
});

// « Mode haute performance » présenté comme dans la maquette : deux cartes radio.
const hasPerfMode = computed(() => caps.value.toggles?.some((tg) => tg.key === "highPerformance"));
const modes = computed(() => {
  const on = !!cfg.value.toggles?.highPerformance;
  return [
    { id: "base", value: false, on: !on, color: "blue", icon: Leaf, name: t("sensorMode.base"), desc: t("sensorMode.baseDesc") },
    { id: "perf", value: true, on, color: "orange", icon: Zap, name: t("sensorMode.perf"), desc: t("sensorMode.perfDesc") },
  ];
});

const lodIndex = computed(() => caps.value.lod?.findIndex((o) => o.value === cfg.value.lod) ?? -1);
const lodLabel = computed(() => caps.value.lod?.[lodIndex.value]?.label ?? (cfg.value.lod != null ? String(cfg.value.lod) : "—"));
function stepLod(d) {
  const list = caps.value.lod;
  const i = lodIndex.value === -1 ? 0 : Math.min(list.length - 1, Math.max(0, lodIndex.value + d));
  if (list[i].value !== cfg.value.lod) setSetting("lod", list[i].value);
}
</script>

<style scoped>
.sub-title {
  margin: 0 0 10px 4px;
  font-size: 17px;
  font-weight: 600;
}
.small {
  font-size: 13px;
}
.modes {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 16px;
}
.mode {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 18px;
  text-align: left;
  border-width: 2px;
  transition: border-color 0.2s var(--ease), transform 0.2s var(--spring);
}
.mode:hover {
  transform: translateY(-2px);
}
.mode.on {
  border-color: var(--c);
}
.mode-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}
.mode-name {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 15px;
  font-weight: 600;
}
.radio {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  border: 2px solid var(--line-strong);
  transition: border 0.2s var(--ease);
}
.mode.on .radio {
  border: 6px solid var(--c);
}
.mode-desc {
  font-size: 13px;
  color: var(--text-2);
}
.lod {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 18px 24px;
  border-radius: var(--r-xl);
}
.lod-text {
  flex: 1 1 280px;
}
.lod-title {
  font-family: var(--font);
  font-size: 15px;
  font-weight: 600;
}
.lod-text p {
  margin-top: 2px;
}
</style>
