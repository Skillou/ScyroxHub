<template>
  <div>
    <UiGroup v-if="caps.lod || caps.toggles?.length" :title="t('sensor.title')">
      <div v-if="caps.lod" class="block stacked">
        <div class="stacked-head">
          <span class="label">{{ t("sensor.lod") }}</span>
          <span class="hint">{{ t("sensor.lodHint") }}</span>
        </div>
        <UiSegmented
          :options="caps.lod"
          :model-value="cfg.lod"
          :label="t('sensor.lod')"
          @update:model-value="(v) => setSetting('lod', v)"
        />
      </div>
      <UiRow v-for="tg in caps.toggles" :key="tg.key" :label="tl(tg.label)" :hint="tl(tg.hint)">
        <UiToggle
          :model-value="!!cfg.toggles?.[tg.key]"
          :label="tl(tg.label)"
          @update:model-value="(v) => setSetting(`toggles.${tg.key}`, v)"
        />
      </UiRow>
    </UiGroup>

    <UiGroup v-if="caps.debounce" :title="t('clicks.title')" :footer="t('clicks.debounceHint')">
      <div class="block stacked">
        <div class="stacked-head row-between">
          <span class="label">{{ t("clicks.debounce") }}</span>
          <span class="value tabular">{{ debounce }} ms</span>
        </div>
        <UiSlider
          v-model="debounce"
          :min="caps.debounce.min"
          :max="caps.debounce.max"
          :step="caps.debounce.step"
          :label="t('clicks.debounce')"
          @change="(v) => setSetting('debounce', v)"
        />
      </div>
    </UiGroup>

    <UiGroup v-if="caps.longRange && !device.info.wired" :title="t('wireless.title')">
      <UiRow :label="t('wireless.longRange')" :hint="t('wireless.longRangeHint')">
        <UiToggle
          :model-value="!!cfg.longRange"
          :label="t('wireless.longRange')"
          @update:model-value="(v) => setSetting('longRange', v)"
        />
      </UiRow>
    </UiGroup>
  </div>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import UiGroup from "@/ui/UiGroup.vue";
import UiRow from "@/ui/UiRow.vue";
import UiToggle from "@/ui/UiToggle.vue";
import UiSlider from "@/ui/UiSlider.vue";
import UiSegmented from "@/ui/UiSegmented.vue";
import { device, setSetting } from "@/core/device/store.js";
import { t, tl } from "@/i18n/index.js";

const caps = computed(() => device.capabilities ?? {});
const cfg = computed(() => device.config ?? {});

const debounce = ref(cfg.value.debounce ?? 0);
watch(
  () => cfg.value.debounce,
  (v) => (debounce.value = v ?? 0)
);
</script>

<style scoped>
.stacked {
  padding: 14px 16px 16px;
}
.stacked-head {
  display: flex;
  flex-direction: column;
  margin-bottom: 12px;
}
.row-between {
  flex-direction: row;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 4px;
}
.label {
  font-size: 15px;
  font-weight: 450;
}
.hint {
  font-size: 13px;
  color: var(--text-2);
  margin-top: 2px;
}
.value {
  font-size: 15px;
  color: var(--text-2);
}
</style>
