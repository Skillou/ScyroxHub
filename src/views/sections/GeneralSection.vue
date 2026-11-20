<template>
  <div>
    <UiGroup v-if="caps.profiles" :title="t('general.profiles')" :footer="t('general.profilesFooter')">
      <div class="block pad">
        <UiSegmented
          :options="profileOptions"
          :model-value="cfg.profile ?? 0"
          :label="t('general.profiles')"
          @update:model-value="(v) => setSetting('profile', v)"
        />
      </div>
    </UiGroup>

    <UiGroup v-if="info.variants?.length" :title="t('general.model')" :footer="t('general.modelFooter')">
      <UiRow :label="t('general.model')">
        <select class="select" :value="info.variant ?? ''" @change="runAction('setVariant', $event.target.value)">
          <option value="">{{ t("general.modelGeneric", { brand: info.brand }) }}</option>
          <option v-for="v in info.variants" :key="v.id" :value="v.id">{{ v.name }}</option>
        </select>
      </UiRow>
    </UiGroup>

    <UiGroup :title="t('general.info')">
      <UiRow :label="t('general.name')" :value="info.name" />
      <UiRow v-if="info.productName && info.productName !== info.name" :label="t('general.usbName')" :value="info.productName" />
      <UiRow :label="t('general.brand')" :value="info.brand" />
      <UiRow :label="t('general.connection')" :value="info.virtual ? t('status.demo') : info.wired ? t('status.wired') : t('status.wireless')" />
      <UiRow v-if="info.firmware?.device" :label="t('general.firmwareDevice')" :value="info.firmware.device" />
      <UiRow v-if="info.firmware?.dongle && !info.wired" :label="t('general.firmwareDongle')" :value="info.firmware.dongle" />
      <UiRow v-if="info.vendorId != null" :label="t('general.ids')" :value="ids" />
    </UiGroup>

    <UiGroup :title="t('general.app')">
      <div class="block stacked">
        <span class="label">{{ t("general.appearance") }}</span>
        <UiSegmented :options="themes" :model-value="theme" @update:model-value="applyTheme" />
      </div>
      <div class="block stacked">
        <span class="label">{{ t("general.language") }}</span>
        <UiSegmented :options="LOCALES" :model-value="locale" @update:model-value="setLocale" />
      </div>
    </UiGroup>

    <UiGroup>
      <UiRow clickable @click="leave">
        <template #label><span class="accent">{{ t("general.disconnect") }}</span></template>
      </UiRow>
      <UiRow v-if="caps.factoryReset" clickable destructive :label="t('general.reset')" @click="confirmReset = true" />
    </UiGroup>

    <UiSheet :open="confirmReset" :title="t('general.resetTitle')" width="400px" @close="confirmReset = false">
      <p class="sheet-text">{{ t("general.resetBody") }}</p>
      <template #footer>
        <UiButton variant="secondary" @click="confirmReset = false">{{ t("common.cancel") }}</UiButton>
        <UiButton variant="destructive" :loading="resetting" @click="reset">{{ t("general.resetConfirm") }}</UiButton>
      </template>
    </UiSheet>
  </div>
</template>

<script setup>
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import UiGroup from "@/ui/UiGroup.vue";
import UiRow from "@/ui/UiRow.vue";
import UiSegmented from "@/ui/UiSegmented.vue";
import UiSheet from "@/ui/UiSheet.vue";
import UiButton from "@/ui/UiButton.vue";
import { device, disconnect, runAction, setSetting } from "@/core/device/store.js";
import { applyTheme, theme } from "@/core/theme.js";
import { toast } from "@/core/toast.js";
import { LOCALES, locale, setLocale, t } from "@/i18n/index.js";

const router = useRouter();
const caps = computed(() => device.capabilities ?? {});
const cfg = computed(() => device.config ?? {});
const info = computed(() => device.info ?? {});

const profileOptions = computed(() =>
  Array.from({ length: caps.value.profiles?.count ?? 0 }, (_, i) => ({ value: i, label: t("general.profile", { n: i + 1 }) }))
);
const themes = computed(() => [
  { value: "auto", label: t("general.appearanceAuto") },
  { value: "light", label: t("general.appearanceLight") },
  { value: "dark", label: t("general.appearanceDark") },
]);
const ids = computed(() => {
  const h = (n) => n.toString(16).toUpperCase().padStart(4, "0");
  return `${h(info.value.vendorId)}:${h(info.value.productId)}`;
});

const confirmReset = ref(false);
const resetting = ref(false);
async function reset() {
  resetting.value = true;
  const ok = await runAction("factoryReset");
  resetting.value = false;
  confirmReset.value = false;
  if (ok) toast(t("general.resetDone"), { type: "success" });
}

async function leave() {
  await disconnect();
  router.push({ name: "welcome" });
}
</script>

<style scoped>
.pad {
  padding: 14px 16px;
}
.stacked {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 14px 16px;
}
.label {
  font-size: 15px;
  font-weight: 450;
}
.accent {
  color: var(--accent);
}
.select {
  appearance: none;
  border: none;
  border-radius: 8px;
  padding: 6px 30px 6px 12px;
  font-size: 15px;
  color: var(--text);
  background: var(--fill)
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%238e8e93' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m7 15 5 5 5-5M7 9l5-5 5 5'/%3E%3C/svg%3E")
    no-repeat right 10px center;
  cursor: pointer;
}
.sheet-text {
  color: var(--text-2);
}
</style>
