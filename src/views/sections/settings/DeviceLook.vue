<template>
  <!-- Modèle -->
  <div v-if="info.variants?.length" class="list-row">
    <div class="model-current">
      <span class="thumb" aria-hidden="true">
        <img v-if="currentThumb" :src="currentThumb" alt="" />
        <MouseIcon v-else :size="18" />
      </span>
      <div class="row-text">
        <span class="row-label">{{ t("device.model") }}</span>
        <span class="row-hint">{{ currentName }}</span>
      </div>
    </div>
    <UiButton size="sm" variant="secondary" :disabled="!!device.saving" @click="picking = true">{{ t("look.change") }}</UiButton>
  </div>

  <!-- Coloris / finition -->
  <div v-if="finishOptions.length > 1" class="list-block">
    <div class="between">
      <span id="finish-label" class="row-label">{{ t("device.finish") }}</span>
      <span class="row-value">{{ finishLabel }}</span>
    </div>
    <div class="swatches" role="radiogroup" aria-labelledby="finish-label">
      <button
        v-for="o in finishOptions"
        :key="o.id"
        type="button"
        role="radio"
        class="swatch"
        :class="{ on: o.id === currentFinishId, photo: !!o.src }"
        :aria-checked="o.id === currentFinishId"
        :aria-label="o.label"
        :title="o.label"
        @click="setFinish(o.id)"
      >
        <img v-if="o.src" :src="o.src" alt="" loading="lazy" />
        <span v-else class="dot" :style="{ background: o.shell }" />
      </button>
    </div>
  </div>

  <!-- Choix du modèle -->
  <UiSheet :open="picking" :title="t('look.pickTitle')" width="640px" @close="picking = false">
    <p class="hint">{{ t("device.modelHint") }}</p>
    <input v-model="query" class="search" type="search" :placeholder="t('look.search')" :aria-label="t('look.search')" />
    <div class="grid" role="radiogroup" :aria-label="t('device.model')">
      <button
        v-for="m in models"
        :key="m.id"
        type="button"
        role="radio"
        class="model"
        :class="{ on: m.id === (info.variant ?? '') }"
        :aria-checked="m.id === (info.variant ?? '')"
        @click="choose(m.id)"
      >
        <span class="model-img">
          <img v-if="m.thumb" :src="m.thumb" alt="" loading="lazy" />
          <MouseIcon v-else :size="28" />
        </span>
        <span class="model-name">{{ m.name }}</span>
      </button>
    </div>
    <p v-if="!models.length" class="empty">{{ t("look.none") }}</p>
  </UiSheet>
</template>

<script setup>
import { computed, ref } from "vue";
import { Mouse as MouseIcon } from "lucide-vue-next";
import UiButton from "@/ui/UiButton.vue";
import UiSheet from "@/ui/UiSheet.vue";
import { device, runAction } from "@/core/device/store.js";
import { currentFinishId, finishLabel, finishOptions, setFinish } from "@/core/finish.js";
import { toast } from "@/core/toast.js";
import { t } from "@/i18n/index.js";

const info = computed(() => device.info ?? {});
const picking = ref(false);
const query = ref("");

const generic = computed(() => ({ id: "", name: t("device.modelGeneric", { brand: info.value.brand }), thumb: null }));
const current = computed(() => info.value.variants?.find((v) => v.id === info.value.variant) ?? null);
const currentName = computed(() => current.value?.name ?? generic.value.name);
const currentThumb = computed(() => current.value?.thumb ?? null);

const models = computed(() => {
  const q = query.value.trim().toLowerCase();
  const all = [generic.value, ...(info.value.variants ?? [])];
  return q ? all.filter((m) => m.name.toLowerCase().includes(q)) : all;
});

async function choose(id) {
  picking.value = false;
  query.value = "";
  if (id === (info.value.variant ?? "")) return;
  const ok = await runAction("setVariant", id);
  if (ok) toast(t("look.changed", { name: id ? info.value.name : generic.value.name }), { type: "success" });
}
</script>

<style scoped>
.model-current {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}
.thumb {
  width: 40px;
  height: 40px;
  flex-shrink: 0;
  border-radius: 12px;
  background: var(--fill);
  display: grid;
  place-items: center;
  overflow: hidden;
  color: var(--text-2);
}
.thumb img {
  height: 34px;
  width: auto;
}
.between {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
}
.swatches {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.swatch {
  width: 48px;
  height: 48px;
  border-radius: 14px;
  background: var(--fill);
  border: 2px solid transparent;
  display: grid;
  place-items: center;
  overflow: hidden;
  transition: border-color 0.2s var(--ease), transform 0.2s var(--spring);
}
.swatch:hover {
  transform: translateY(-2px);
}
.swatch.on {
  border-color: var(--violet);
  background: rgba(124, 92, 240, 0.1);
}
.swatch img {
  height: 40px;
  width: auto;
}
.dot {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.15);
}

.hint {
  margin-bottom: 12px;
}
.search {
  width: 100%;
  height: 40px;
  padding: 0 14px;
  margin-bottom: 14px;
  border-radius: 12px;
  border: 1px solid var(--input-border);
  background: var(--surface);
  color: var(--text);
}
.search:focus {
  outline: 2px solid var(--violet);
  border-color: transparent;
}
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(118px, 1fr));
  gap: 10px;
}
.model {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 12px 8px 10px;
  border-radius: 16px;
  background: var(--fill);
  border: 2px solid transparent;
  color: var(--text);
  transition: border-color 0.2s var(--ease), transform 0.2s var(--spring);
}
.model:hover {
  transform: translateY(-2px);
}
.model.on {
  border-color: var(--violet);
  background: rgba(124, 92, 240, 0.1);
}
.model-img {
  height: 96px;
  display: grid;
  place-items: center;
  color: var(--text-2);
}
.model-img img {
  height: 96px;
  width: auto;
  filter: drop-shadow(0 6px 10px rgba(10, 10, 20, 0.18));
}
.model-name {
  font-size: 13px;
  font-weight: 600;
  text-align: center;
}
.empty {
  text-align: center;
  padding: 16px;
}
</style>
