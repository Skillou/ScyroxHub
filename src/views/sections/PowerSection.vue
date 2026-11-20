<template>
  <div>
    <UiGroup v-if="caps.battery" :title="t('power.battery')">
      <div class="block battery">
        <div class="ring" :style="{ '--p': level, '--c': ringColor }">
          <div class="ring-inner">
            <template v-if="battery">
              <span class="pct tabular">{{ level }}<small>%</small></span>
              <span class="state">
                <Zap v-if="battery.charging" :size="13" fill="currentColor" :stroke-width="0" />
                {{ battery.charging ? t("power.charging") : t("power.discharging") }}
              </span>
            </template>
            <span v-else class="state">{{ t("power.unknown") }}</span>
          </div>
        </div>
      </div>
    </UiGroup>

    <UiGroup v-if="caps.sleep" :title="t('power.sleep')" :footer="t('power.sleepFooter')">
      <div class="block pad">
        <UiSegmented
          :options="sleepOptions"
          :model-value="cfg.sleep"
          :label="t('power.sleep')"
          @update:model-value="(v) => setSetting('sleep', v)"
        />
      </div>
    </UiGroup>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { Zap } from "lucide-vue-next";
import UiGroup from "@/ui/UiGroup.vue";
import UiSegmented from "@/ui/UiSegmented.vue";
import { device, setSetting } from "@/core/device/store.js";
import { t } from "@/i18n/index.js";

const caps = computed(() => device.capabilities ?? {});
const cfg = computed(() => device.config ?? {});
const battery = computed(() => device.status.battery);
const level = computed(() => battery.value?.level ?? 0);
const ringColor = computed(() => {
  if (battery.value?.charging) return "var(--green)";
  if (level.value <= 20) return "var(--red)";
  return "var(--green)";
});
const sleepOptions = computed(() =>
  (caps.value.sleep?.values ?? []).map((s) => ({
    value: s,
    label: s < 60 ? t("power.seconds", { n: s }) : t("power.minutes", { n: Math.round((s / 60) * 10) / 10 }),
  }))
);
</script>

<style scoped>
.battery {
  display: grid;
  place-items: center;
  padding: 32px 16px;
}
.ring {
  --size: 180px;
  width: var(--size);
  height: var(--size);
  border-radius: 50%;
  background: conic-gradient(var(--c) calc(var(--p) * 1%), var(--fill) 0);
  display: grid;
  place-items: center;
  transition: background 0.6s var(--ease);
}
.ring-inner {
  width: calc(var(--size) - 24px);
  height: calc(var(--size) - 24px);
  border-radius: 50%;
  background: var(--surface);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
}
.pct {
  font-family: var(--font-display);
  font-size: 48px;
  font-weight: 700;
  letter-spacing: -0.04em;
  line-height: 1;
}
.pct small {
  font-size: 22px;
  font-weight: 600;
  color: var(--text-2);
  margin-left: 2px;
}
.state {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  color: var(--text-2);
}
.pad {
  padding: 14px 16px;
}
</style>
