<template>
  <section class="aim card" aria-labelledby="aim-title">
    <div class="head">
      <ColorChip color="pink" :size="30"><Crosshair :size="16" :stroke-width="2.4" /></ColorChip>
      <div>
        <h2 id="aim-title" class="h">{{ t("aim.title") }}</h2>
        <p class="muted small">{{ t("aim.hint") }}</p>
      </div>
    </div>

    <div class="inputs">
      <label class="field">
        <span class="field-label">{{ t("aim.game") }}</span>
        <select v-model="state.game" class="control">
          <option v-for="g in GAMES" :key="g.id" :value="g.id">{{ g.name }}</option>
        </select>
      </label>
      <label class="field">
        <span class="field-label">{{ t("aim.sens") }}</span>
        <input
          v-model.number="state.sens"
          class="control tabular"
          type="number"
          inputmode="decimal"
          min="0.001"
          step="0.01"
          :aria-invalid="!validSens"
        />
      </label>
      <div class="field">
        <span class="field-label">{{ t("aim.dpi") }}</span>
        <span class="control readonly tabular">
          <span class="dot" :style="{ background: accentAt(dpi.active).base }" aria-hidden="true" />
          {{ fmt(activeDpi) }} DPI
          <span class="muted">· {{ t("dpi.stage", { n: dpi.active + 1 }) }}</span>
        </span>
      </div>
    </div>

    <div class="results" aria-live="polite">
      <div class="tile">
        <span class="tile-label">{{ t("aim.cm360") }}</span>
        <span class="tile-value tabular">{{ cm != null ? fmt(cm, { maximumFractionDigits: 1 }) : "—" }}<small> cm</small></span>
        <span class="tile-sub">{{ t("aim.cm360Hint") }}</span>
      </div>
      <div class="tile">
        <span class="tile-label">eDPI</span>
        <span class="tile-value tabular">{{ e != null ? fmt(e, { maximumFractionDigits: 1 }) : "—" }}</span>
        <span class="tile-sub">{{ t("aim.edpiHint") }}</span>
      </div>
      <div class="tile">
        <span class="tile-label">{{ t("aim.style") }}</span>
        <span class="tile-value style">{{ style ? t(`aim.styles.${style}`) : "—" }}</span>
        <span class="tile-sub">{{ style ? t(`aim.stylesHint.${style}`) : "" }}</span>
      </div>
    </div>

    <div v-if="validSens && stages.length > 1" class="block">
      <h3 class="block-title">{{ t("aim.perStage") }}</h3>
      <ul class="stage-list">
        <li v-for="s in stages" :key="s.i" class="stage" :class="{ on: s.active }" :style="{ '--c': accentAt(s.i).base }">
          <span class="stage-name"><span class="dot" aria-hidden="true" /> {{ fmt(s.dpi) }} DPI</span>
          <span class="stage-sens tabular">{{ fmt(s.sens) }}</span>
        </li>
      </ul>
    </div>

    <div v-if="validSens" class="block convert">
      <label class="convert-label" :for="targetId">{{ t("aim.convert") }}</label>
      <span class="convert-out">
        <select :id="targetId" v-model="state.target" class="control compact">
          <option v-for="g in GAMES" :key="g.id" :value="g.id">{{ g.name }}</option>
        </select>
        <span class="convert-arrow" aria-hidden="true">→</span>
        <strong class="convert-value tabular">{{ converted != null ? fmt(converted) : "—" }}</strong>
      </span>
    </div>
  </section>
</template>

<script setup>
import { computed, reactive, useId, watch } from "vue";
import { Crosshair } from "lucide-vue-next";
import ColorChip from "@/ui/ColorChip.vue";
import { device } from "@/core/device/store.js";
import { accentAt } from "@/core/palette.js";
import { GAMES, aimStyle, cmPer360, convertSens, edpi, gameById, roundSens, sensForDpi } from "@/core/sensitivity.js";
import { fmt, t } from "@/i18n/index.js";

const STORAGE_KEY = "skiu.aim";
const targetId = `aim-${useId()}`;

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return { game: gameById(saved.game).id, sens: Number(saved.sens) > 0 ? Number(saved.sens) : 1, target: gameById(saved.target ?? "valorant").id };
  } catch {
    return { game: "cs2", sens: 1, target: "valorant" };
  }
}
const state = reactive(load());
watch(state, (v) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(v));
  } catch {
    /* stockage indisponible */
  }
});

const dpi = computed(() => device.config.dpi);
const activeDpi = computed(() => dpi.value.stages[dpi.value.active]?.value ?? 0);
const game = computed(() => gameById(state.game));
const validSens = computed(() => Number.isFinite(state.sens) && state.sens > 0);

const cm = computed(() => cmPer360(activeDpi.value, state.sens, game.value.yaw));
const e = computed(() => edpi(activeDpi.value, state.sens));
const style = computed(() => aimStyle(cm.value));

const stages = computed(() =>
  dpi.value.stages.slice(0, dpi.value.count).map((s, i) => ({
    i,
    dpi: s.value,
    active: i === dpi.value.active,
    sens: roundSens(sensForDpi(state.sens, activeDpi.value, s.value)),
  }))
);

const converted = computed(() => roundSens(convertSens(state.sens, game.value.yaw, gameById(state.target).yaw)));
</script>

<style scoped>
.aim {
  border-radius: var(--r-xl);
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.head {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}
.h {
  font-size: 17px;
  font-weight: 600;
}
.small {
  font-size: 13px;
}
.inputs {
  display: grid;
  grid-template-columns: 1.3fr 0.8fr 1.2fr;
  gap: 12px;
}
.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}
.field-label {
  font-size: 12px;
  color: var(--text-2);
  padding-left: 2px;
}
.control {
  height: 40px;
  padding: 0 12px;
  border-radius: 12px;
  border: 1px solid var(--input-border);
  background: var(--surface);
  color: var(--text);
  font: inherit;
  font-size: 14px;
  min-width: 0;
}
.control:focus-visible {
  outline: 2px solid var(--focus);
  outline-offset: 1px;
}
.control[aria-invalid="true"] {
  border-color: var(--danger);
}
.control.readonly {
  display: flex;
  align-items: center;
  gap: 8px;
  background: var(--fill);
  border-color: transparent;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
}
.control.readonly .muted {
  font-weight: 400;
  overflow: hidden;
  text-overflow: ellipsis;
}
.control.compact {
  height: 34px;
}
.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
  background: var(--c);
}
.results {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}
.tile {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 14px 16px;
  border-radius: var(--r-lg);
  background: var(--fill);
}
.tile-label {
  font-size: 12px;
  color: var(--text-2);
}
.tile-value {
  font-family: var(--font-display);
  font-size: 26px;
  font-weight: 700;
  letter-spacing: -0.02em;
}
.tile-value small {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-2);
}
.tile-value.style {
  font-size: 20px;
  line-height: 1.6;
}
.tile-sub {
  font-size: 12px;
  color: var(--text-3);
}
.block {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.block-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-2);
}
.stage-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 8px;
}
.stage {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 14px;
  border-radius: 12px;
  border: 1.5px solid var(--line);
  font-size: 13px;
}
.stage.on {
  border-color: var(--c);
}
.stage-name {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--text-2);
}
.stage-sens {
  font-weight: 700;
  font-size: 15px;
}
.convert {
  flex-direction: row;
  flex-wrap: wrap;
  align-items: center;
  padding-top: 16px;
  border-top: 1px solid var(--line);
  font-size: 14px;
}
.convert-label {
  color: var(--text-2);
}
.convert-out {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}
.convert-arrow {
  color: var(--text-3);
}
.convert-value {
  font-size: 18px;
}

@media (max-width: 700px) {
  .inputs {
    grid-template-columns: 1fr 1fr;
  }
  .inputs .field:last-child {
    grid-column: 1 / -1;
  }
  .results {
    grid-template-columns: 1fr 1fr;
  }
  .results .tile:last-child {
    grid-column: 1 / -1;
  }
}
</style>
