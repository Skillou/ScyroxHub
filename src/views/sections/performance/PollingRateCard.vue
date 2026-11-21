<template>
  <section class="polling" aria-labelledby="polling-title" :style="{ '--glow': glow, '--glow-x': `${glowX}%` }" @pointermove="onPointerMove">
    <div class="glow" aria-hidden="true" />

    <div class="head">
      <div>
        <h2 id="polling-title" class="title">{{ t("polling.title") }}</h2>
        <div class="big">
          <span class="num tabular">{{ fmt(modelValue) }}</span>
          <span class="hz">Hz</span>
        </div>
      </div>
      <div class="facts">
        <div class="fact glass-dark">
          <span class="fact-label">{{ t("polling.every") }}</span>
          <span class="fact-value tabular">{{ interval }}</span>
        </div>
        <div class="fact glass-dark">
          <span class="fact-label">{{ t("polling.idealFor") }}</span>
          <span class="fact-value">
            <span class="usage-dot" :style="{ background: usage.color, boxShadow: `0 0 12px ${usage.color}` }" aria-hidden="true" />
            {{ usage.label }}
          </span>
        </div>
      </div>
    </div>

    <div class="reports">
      <div class="reports-head">
        <span>{{ t("polling.reports") }}</span>
        <strong class="tabular">{{ reportText }}</strong>
      </div>
      <div class="ticks" aria-hidden="true">
        <span
          v-for="(tick, i) in ticks"
          :key="i"
          class="tick"
          :style="tick.on ? { height: '44px', background: tick.color, boxShadow: `0 0 10px ${tick.color}` } : null"
        />
      </div>
    </div>

    <div class="rail-wrap" :style="{ '--n': rates.length }">
      <div class="rail" aria-hidden="true" />
      <div class="rail-fill" aria-hidden="true" :style="{ width: `calc((100% - 100% / var(--n)) * ${fillFrac})`, background: fillGradient }" />
      <div ref="group" class="nodes" role="radiogroup" :aria-label="t('polling.title')" @keydown="onKey">
        <button
          v-for="(rate, i) in rates"
          :key="rate"
          type="button"
          role="radio"
          class="node"
          :class="{ on: i === index }"
          :aria-checked="i === index"
          :aria-label="`${fmt(rate)} Hz`"
          :tabindex="i === Math.max(0, index) ? 0 : -1"
          :disabled="disabled"
          @click="pick(rate)"
        >
          <span class="node-hit">
            <span
              class="node-dot"
              :style="
                i === index
                  ? { boxShadow: `0 0 0 7px rgba(255,255,255,0.14), 0 0 30px ${colorOf(rate)}` }
                  : { background: i < index ? colorOf(rate) : null }
              "
            />
          </span>
          <span class="node-label">{{ shortRate(rate) }}</span>
        </button>
      </div>
    </div>

    <div class="bottom">
      <div class="tile meter" :class="{ live: measured != null }" aria-live="off">
        <span class="tile-label">
          <span class="live-dot" aria-hidden="true" />
          {{ t("polling.measure") }}
        </span>
        <span class="tile-value tabular">{{ measured != null ? `${fmt(measured)} Hz` : "—" }}</span>
        <span class="meter-sub">
          <template v-if="peak != null">{{ t("polling.peak", { n: fmt(peak) }) }}</template>
          <template v-else>{{ t("polling.measureHint") }}</template>
        </span>
        <span v-if="peak != null && peak < modelValue * 0.8" class="meter-sub warn">{{ t("polling.measureLow") }}</span>
      </div>
      <div class="tile">
        <span class="tile-label">{{ t("polling.max") }}</span>
        <span class="tile-value tabular">{{ fmt(rates[rates.length - 1]) }} Hz</span>
      </div>
      <div class="tile">
        <span class="tile-label">{{ wired ? t("polling.drainCpu") : t("polling.drainBattery") }}</span>
        <div class="drain" aria-hidden="true">
          <span v-for="(c, i) in RATE_STOPS" :key="i" :style="{ background: i <= colorIndex ? c : null }" />
        </div>
        <span class="drain-label">{{ drainLabel }}</span>
      </div>
    </div>

    <p v-if="modelValue > 1000" class="tip">{{ t("polling.tip") }}</p>
  </section>
</template>

<script setup>
import { computed, nextTick, ref, watch } from "vue";
import { usePollingMeter } from "@/core/pollingMeter.js";
import { ALL_POLLING_RATES } from "@/core/device/contract.js";
import { RATE_GLOWS, RATE_STOPS } from "@/core/palette.js";
import { fmt, t, tm } from "@/i18n/index.js";
import { shortRate } from "../format.js";

const props = defineProps({
  modelValue: { type: Number, required: true },
  rates: { type: Array, required: true },
  wired: Boolean,
  disabled: Boolean,
});
const emit = defineEmits(["update:modelValue"]);
const group = ref(null);

// Mesure réelle : on repart de zéro à chaque changement de réglage.
const { hz: measured, peak, onPointerMove, reset } = usePollingMeter();
watch(() => props.modelValue, reset);

const index = computed(() => props.rates.indexOf(props.modelValue));
/** Position sur l'échelle complète 125 → 8 000 Hz (pour la couleur). */
const colorIndex = computed(() => {
  const i = ALL_POLLING_RATES.indexOf(props.modelValue);
  return i === -1 ? 3 : i;
});
const colorOf = (rate) => RATE_STOPS[Math.max(0, ALL_POLLING_RATES.indexOf(rate))] ?? RATE_STOPS[3];

const glow = computed(() => RATE_GLOWS[colorIndex.value]);
const glowX = computed(() => 8 + colorIndex.value * 14);
const fillFrac = computed(() => (props.rates.length > 1 ? Math.max(0, index.value) / (props.rates.length - 1) : 0));
const fillGradient = computed(() => `linear-gradient(90deg, #5B8DEF, #8A6CF0, ${colorOf(props.modelValue)})`);

const interval = computed(() => `${fmt(1000 / props.modelValue, { maximumFractionDigits: 3 })} ms`);

const usage = computed(() => {
  const i = colorIndex.value;
  if (i <= 2) return { label: t("polling.office"), color: "#5B8DEF" };
  if (i <= 4) return { label: t("polling.versatile"), color: "#A86CD8" };
  return { label: t("polling.competitive"), color: "#F4A261" };
});

/** Barre des rapports : 64 traits sur 8 ms, `Hz × 0,008` actifs. */
const count = computed(() => Math.max(1, Math.round(props.modelValue * 0.008)));
const ticks = computed(() =>
  Array.from({ length: 64 }, (_, i) => {
    const on = i === 0 || Math.floor((i * count.value) / 64) !== Math.floor(((i - 1) * count.value) / 64);
    return { on, color: RATE_STOPS[Math.min(6, Math.floor((i / 64) * 7))] };
  })
);
const reportText = computed(() => t(count.value > 1 ? "polling.reportsN" : "polling.report", { n: count.value }));
const drainLabel = computed(() => tm("polling.drain")?.[colorIndex.value] ?? "");

function pick(rate) {
  if (rate !== props.modelValue) emit("update:modelValue", rate);
}
async function onKey(e) {
  const n = props.rates.length;
  const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
  let next = d ? Math.min(n - 1, Math.max(0, Math.max(0, index.value) + d)) : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : null;
  if (next == null) return;
  e.preventDefault();
  pick(props.rates[next]);
  await nextTick();
  group.value?.querySelectorAll(".node")[next]?.focus();
}
</script>

<style scoped>
.polling {
  position: relative;
  overflow: hidden;
  border-radius: var(--r-hero);
  padding: 32px;
  background: var(--night);
  border: 1px solid var(--night-border);
  color: #fff;
  display: flex;
  flex-direction: column;
  gap: 28px;
  box-shadow: var(--night-shadow);
  --muted: rgba(255, 255, 255, 0.62);
}
.polling > :not(.glow) {
  position: relative;
}
.glow {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background:
    radial-gradient(460px 300px at var(--glow-x) -10%, var(--glow), transparent 72%),
    radial-gradient(520px 340px at 105% 110%, rgba(138, 108, 240, 0.22), transparent 70%);
  transition: background 0.6s var(--ease);
}

.head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-end;
  gap: 20px;
}
.title {
  font-family: var(--font);
  font-size: 15px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.72);
}
.big {
  display: flex;
  align-items: baseline;
  gap: 10px;
  margin-top: 8px;
}
.num {
  font-family: var(--font-display);
  font-size: 76px;
  font-weight: 700;
  letter-spacing: -0.045em;
  line-height: 1;
  background: linear-gradient(90deg, #9dbbff, #c3aeff 50%, #ffc896);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.hz {
  font-family: var(--font-display);
  font-size: 24px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.8);
}
.facts {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.fact {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 12px 16px;
  border-radius: 18px;
}
.fact-label,
.tile-label {
  font-size: 12px;
  color: var(--muted);
}
.fact-value {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 20px;
  font-weight: 700;
  letter-spacing: -0.01em;
}
.usage-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

.reports-head {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  font-size: 12px;
  color: var(--muted);
  margin-bottom: 10px;
}
.reports-head strong {
  color: #fff;
  font-weight: 600;
}
.ticks {
  height: 64px;
  display: flex;
  align-items: center;
  padding: 0 10px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.08);
}
.tick {
  flex: 1 1 0;
  height: 8px;
  margin: 0 1px;
  border-radius: 3px;
  background: rgba(255, 255, 255, 0.12);
  transition: height 0.35s var(--spring), background 0.3s var(--ease);
}

.rail-wrap {
  position: relative;
  padding-top: 6px;
}
.rail,
.rail-fill {
  position: absolute;
  left: calc(100% / var(--n) / 2);
  top: 25px;
  height: 6px;
  border-radius: var(--r-pill);
}
.rail {
  right: calc(100% / var(--n) / 2);
  background: rgba(255, 255, 255, 0.12);
}
.rail-fill {
  box-shadow: 0 0 16px var(--glow);
  transition: width 0.45s var(--spring);
}
.nodes {
  position: relative;
  display: grid;
  grid-template-columns: repeat(var(--n), minmax(0, 1fr));
}
.node {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 0 0 4px;
  color: var(--muted);
  border-radius: 12px;
}
.node-hit {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.node-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.22);
  transition: width 0.3s var(--spring), height 0.3s var(--spring), background 0.3s, box-shadow 0.3s;
}
.node:hover .node-dot {
  transform: scale(1.25);
}
.node.on .node-dot {
  width: 26px;
  height: 26px;
  background: #fff;
  transform: none;
}
.node-label {
  font-size: 14px;
  font-weight: 500;
}
.node.on .node-label {
  color: #fff;
  font-weight: 700;
}
.node:focus-visible {
  outline-color: #fff;
}

.bottom {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
}
.tile {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 16px 18px;
  border-radius: var(--r-md);
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.12);
}
.tile-value {
  font-size: 22px;
  font-weight: 700;
}
.meter-sub {
  font-size: 12px;
  color: var(--muted);
}
.meter-sub.warn {
  color: #ffc896;
}
.tile-label {
  display: flex;
  align-items: center;
  gap: 6px;
}
.live-dot {
  display: none;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #4cd98a;
  box-shadow: 0 0 8px #4cd98a;
  animation: blink 1s ease-in-out infinite;
}
.meter.live .live-dot {
  display: inline-block;
}
.meter.live {
  border-color: rgba(76, 217, 138, 0.35);
}
@keyframes blink {
  50% {
    opacity: 0.35;
  }
}
.drain {
  display: flex;
  gap: 4px;
}
.drain span {
  flex: 1 1 0;
  height: 10px;
  border-radius: 3px;
  background: rgba(255, 255, 255, 0.12);
  transition: background 0.3s var(--ease);
}
.drain-label {
  font-size: 13px;
  font-weight: 600;
}
.tip {
  margin-top: -12px;
  font-size: 12px;
  color: var(--muted);
}

@media (max-width: 700px) {
  .polling {
    padding: 22px 16px;
    border-radius: var(--r-xl);
  }
  .num {
    font-size: 56px;
  }
  .node-label {
    font-size: 12px;
  }
  .node-hit {
    width: 36px;
  }
}
</style>
