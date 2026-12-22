<template>
  <div class="page">
    <header>
      <h1 class="page-title">{{ t("nav.settings") }}</h1>
      <p class="page-sub">{{ t("settings.subtitle") }}</p>
    </header>

    <!-- Mouvement -->
    <section v-if="moveToggles.length" aria-labelledby="g-move">
      <SectionTitle id="g-move" :icon="Move" color="blue">{{ t("settings.movement") }}</SectionTitle>
      <div class="card">
        <div v-for="tg in moveToggles" :key="tg.key" class="list-row">
          <div class="row-text">
            <span :id="`tg-${tg.key}`" class="row-label">{{ tl(tg.label) }}</span>
            <span v-if="tg.hint" :id="`tg-${tg.key}-hint`" class="row-hint">{{ tl(tg.hint) }}</span>
          </div>
          <UiToggle
            :model-value="!!cfg.toggles?.[tg.key]"
            :labelledby="`tg-${tg.key}`"
            :describedby="tg.hint ? `tg-${tg.key}-hint` : undefined"
            color="var(--blue)"
            @update:model-value="(v) => setSetting(`toggles.${tg.key}`, v)"
          />
        </div>
      </div>
    </section>

    <!-- Sans fil -->
    <section v-if="caps.longRange && !info.wired" aria-labelledby="g-wireless">
      <SectionTitle id="g-wireless" :icon="Wifi" color="violet">{{ t("settings.wireless") }}</SectionTitle>
      <div class="card">
        <div class="list-row">
          <div class="row-text">
            <span id="tg-longRange" class="row-label">{{ t("wireless.longRange") }}</span>
            <span id="tg-longRange-hint" class="row-hint">{{ t("wireless.longRangeHint") }}</span>
          </div>
          <UiToggle
            :model-value="!!cfg.longRange"
            labelledby="tg-longRange"
            describedby="tg-longRange-hint"
            color="var(--violet)"
            @update:model-value="(v) => setSetting('longRange', v)"
          />
        </div>
      </div>
    </section>

    <!-- Énergie -->
    <section v-if="caps.sleep || caps.battery" id="energy" aria-labelledby="g-energy">
      <SectionTitle id="g-energy" :icon="Zap" color="green">{{ t("settings.energy") }}</SectionTitle>
      <div class="card">
        <div v-if="caps.battery" class="list-row">
          <span class="row-label">{{ t("energy.battery") }}</span>
          <span class="battery tabular">
            <BatteryRing :level="battery?.level ?? null" :charging="battery?.charging" :size="28" :label="batteryText" />
            <span class="row-value">{{ batteryText }}</span>
          </span>
        </div>
        <div v-if="caps.battery && canNotify" class="list-row">
          <div class="row-text">
            <span id="tg-notify" class="row-label">{{ t("energy.notify") }}</span>
            <span id="tg-notify-hint" class="row-hint">{{ t("energy.notifyHint", { n: LOW_BATTERY }) }}</span>
          </div>
          <UiToggle
            :model-value="batteryNotify"
            labelledby="tg-notify"
            describedby="tg-notify-hint"
            color="var(--green)"
            @update:model-value="setBatteryNotify"
          />
        </div>
        <div v-if="caps.sleep" class="list-block">
          <div class="between">
            <span id="sleep-label" class="row-label">{{ t("energy.sleepAfter") }}</span>
            <span class="row-value">{{ t("energy.sleepIdle", { v: formatDuration(cfg.sleep) }) }}</span>
          </div>
          <UiSegmented
            :options="sleepOptions"
            :model-value="cfg.sleep"
            :label="t('energy.sleepAfter')"
            :min-width="56"
            @update:model-value="(v) => setSetting('sleep', v)"
          />
          <Transition name="fade">
            <p v-if="cfg.sleep <= 120" class="note warn">{{ t("energy.sleepTip") }}</p>
          </Transition>
        </div>
      </div>
    </section>

    <!-- Clics -->
    <section v-if="caps.debounce" id="clicks" aria-labelledby="g-clicks">
      <SectionTitle id="g-clicks" :icon="MousePointerClick" color="orange">{{ t("settings.clicks") }}</SectionTitle>
      <div class="card">
        <div class="list-block">
          <div>
            <span class="row-label">{{ t("clicks.debounce") }}</span>
            <span class="row-hint">{{ t("clicks.debounceHint") }}</span>
          </div>
          <UiSegmented
            :options="debounceOptions"
            :model-value="cfg.debounce"
            :label="t('clicks.debounce')"
            :min-width="56"
            @update:model-value="(v) => setSetting('debounce', v)"
          />
        </div>
        <div class="list-block">
          <div>
            <span class="row-label">{{ t("clickTest.title") }}</span>
            <span class="row-hint">{{ t("clickTest.hint") }}</span>
          </div>
          <ClickTester />
        </div>
      </div>
    </section>

    <!-- Appareil -->
    <section aria-labelledby="g-device">
      <SectionTitle id="g-device" :icon="Info" color="gray">{{ t("settings.device") }}</SectionTitle>
      <div class="card">
        <div v-if="firmwareText" class="list-row">
          <span>{{ info.wired || !info.firmware?.dongle ? t("device.firmware") : `${t("device.firmware")} · ${t("device.firmwareDongle")}` }}</span>
          <span class="fw-right">
            <span class="row-value tabular">{{ firmwareText }}</span>
            <UiButton v-if="caps.firmwareUpdate" size="sm" :variant="updateAvailable ? 'primary' : 'secondary'" :title="updateAvailable ? t('fw.available') : null" @click="openFirmwareUpdate()">
              {{ updateAvailable ? t("fw.available") : t("fw.update") }}
            </UiButton>
          </span>
        </div>
        <DeviceLook />
        <div class="list-row">
          <span>{{ t("device.connection") }}</span>
          <span class="row-value">{{ connection }}</span>
        </div>
        <div v-if="info.productName && info.productName !== info.name" class="list-row">
          <span>{{ t("device.usbName") }}</span>
          <span class="row-value">{{ info.productName }}</span>
        </div>
        <div v-if="info.vendorId != null" class="list-row">
          <span>{{ t("device.usb") }}</span>
          <span class="row-value tabular mono">{{ usbIds }}</span>
        </div>
        <div class="list-row tight">
          <UiButton variant="ghost" class="flush" @click="leave">
            <LogOut :size="16" aria-hidden="true" /> {{ t("device.disconnect") }}
          </UiButton>
        </div>
        <div v-if="caps.factoryReset" class="list-row tight">
          <UiButton variant="danger" size="lg" @click="confirmReset = true">{{ t("device.reset") }}</UiButton>
        </div>
      </div>
      <p v-if="caps.factoryReset" class="footnote">{{ t("device.resetFootnote") }}</p>
    </section>

    <!-- Application -->
    <section aria-labelledby="g-app">
      <SectionTitle id="g-app" :icon="Palette" color="pink">{{ t("settings.app") }}</SectionTitle>
      <div class="card">
        <div class="list-block">
          <span class="row-label">{{ t("prefs.appearance") }}</span>
          <UiSegmented :options="themes" :model-value="theme" :label="t('prefs.appearance')" @update:model-value="applyTheme" />
        </div>
        <div class="list-block">
          <span class="row-label">{{ t("prefs.language") }}</span>
          <UiSegmented :options="LOCALES" :model-value="locale" :label="t('prefs.language')" @update:model-value="setLocale" />
        </div>
        <div v-if="canInstall || isInstalled" class="list-row">
          <span class="install-text">
            <span>{{ t("install.title") }}</span>
            <span class="muted small">{{ isInstalled ? t("install.done") : t("install.hint") }}</span>
          </span>
          <UiButton v-if="canInstall" size="sm" @click="installApp">
            <Download :size="15" aria-hidden="true" /> {{ t("install.action") }}
          </UiButton>
        </div>
        <div class="list-row">
          <span>{{ t("shortcuts.title") }}</span>
          <UiButton size="sm" variant="secondary" @click="shortcutsHelpOpen = true">
            <Keyboard :size="15" aria-hidden="true" /> {{ t("shortcuts.show") }}
          </UiButton>
        </div>
        <div class="list-row">
          <span class="install-text">
            <span>SkiuMouse</span>
            <span class="muted small tabular">{{ t("release.version", { v: APP_VERSION }) }}</span>
          </span>
          <UiButton size="sm" variant="secondary" @click="whatsNewOpen = true">
            <Gift :size="15" aria-hidden="true" /> {{ t("release.title") }}
          </UiButton>
        </div>
      </div>
    </section>

    <UiSheet :open="confirmReset" :title="t('device.resetTitle')" @close="confirmReset = false">
      <p>{{ t("device.resetBody") }}</p>
      <template #footer>
        <UiButton variant="secondary" @click="confirmReset = false">{{ t("common.cancel") }}</UiButton>
        <UiButton variant="danger-solid" :loading="resetting" @click="reset">{{ t("device.resetConfirm") }}</UiButton>
      </template>
    </UiSheet>
  </div>
</template>

<script setup>
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { Download, Gift, Info, Keyboard, LogOut, MousePointerClick, Move, Palette, Wifi, Zap } from "lucide-vue-next";
import { canInstall, installApp, isInstalled } from "@/core/install.js";
import { LOW_BATTERY, batteryNotify, canNotify, setBatteryNotify } from "@/core/batteryAlert.js";
import { APP_VERSION, whatsNewOpen } from "@/core/release.js";
import { shortcutsHelpOpen } from "@/core/shortcuts.js";
import SectionTitle from "@/ui/SectionTitle.vue";
import UiToggle from "@/ui/UiToggle.vue";
import UiSegmented from "@/ui/UiSegmented.vue";
import UiButton from "@/ui/UiButton.vue";
import UiSheet from "@/ui/UiSheet.vue";
import BatteryRing from "@/ui/BatteryRing.vue";
import ClickTester from "./settings/ClickTester.vue";
import DeviceLook from "./settings/DeviceLook.vue";
import { device, disconnect, runAction, setSetting } from "@/core/device/store.js";
import { openFirmwareUpdate, updateAvailable } from "@/core/firmwareFlow.js";
import { applyTheme, theme } from "@/core/theme.js";
import { toast } from "@/core/toast.js";
import { LOCALES, locale, setLocale, t, tl } from "@/i18n/index.js";
import { formatDuration } from "./format.js";

const router = useRouter();
const caps = computed(() => device.capabilities ?? {});
const cfg = computed(() => device.config ?? {});
const info = computed(() => device.info ?? {});
const battery = computed(() => device.status?.battery ?? null);

/** « Haute performance » est présenté dans Performance et DPI. */
const moveToggles = computed(() => (caps.value.toggles ?? []).filter((tg) => tg.key !== "highPerformance"));

/** Ajoute la valeur actuelle si la souris en a une hors liste (sinon rien ne serait sélectionné). */
function withCurrent(values, current) {
  const list = [...values];
  if (current != null && !list.includes(current)) list.push(current);
  return list.sort((a, b) => a - b);
}
const sleepOptions = computed(() => withCurrent(caps.value.sleep?.values ?? [], cfg.value.sleep).map((s) => ({ value: s, label: formatDuration(s) })));
const debounceOptions = computed(() => {
  const { min = 0, max = 30 } = caps.value.debounce ?? {};
  const presets = [0, 1, 2, 4, 8, 15, 20, 30].filter((v) => v >= min && v <= max);
  return withCurrent(presets, cfg.value.debounce).map((v) => ({ value: v, label: `${v} ms` }));
});

const batteryText = computed(() => {
  if (!battery.value) return t("overview.batteryUnknown");
  return `${battery.value.level} % · ${battery.value.charging ? t("overview.charging") : t("overview.onBattery")}`;
});

const firmwareText = computed(() => {
  const fw = info.value.firmware ?? {};
  const list = [fw.device, !info.value.wired ? fw.dongle : null].filter(Boolean);
  return list.join(" · ");
});
const connection = computed(() => (info.value.virtual ? t("status.demo") : info.value.wired ? t("status.wired") : t("status.wireless")));
const usbIds = computed(() => {
  const h = (n) => n.toString(16).toUpperCase().padStart(4, "0");
  return `${h(info.value.vendorId)}:${h(info.value.productId)}`;
});

const themes = computed(() => [
  { value: "auto", label: t("prefs.auto") },
  { value: "light", label: t("prefs.light") },
  { value: "dark", label: t("prefs.dark") },
]);

const confirmReset = ref(false);
const resetting = ref(false);
async function reset() {
  resetting.value = true;
  const ok = await runAction("factoryReset");
  resetting.value = false;
  confirmReset.value = false;
  if (ok) toast(t("device.resetDone"), { type: "success" });
}

async function leave() {
  await disconnect();
  router.push({ name: "welcome" });
}
</script>

<style scoped>
.between {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
}
.fw-right {
  display: inline-flex;
  align-items: center;
  gap: 12px;
}
.battery {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}
.mono {
  font-family: ui-monospace, "SF Mono", "Cascadia Mono", Consolas, monospace;
  font-size: 13px;
}
.flush {
  padding-left: 0;
  margin-left: -2px;
  height: 44px;
}
.flush:hover {
  background: none;
  text-decoration: underline;
}
.tight {
  padding-top: 4px;
  padding-bottom: 4px;
}
.list-row .select {
  max-width: 55%;
}
.install-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.install-text .small {
  font-size: 13px;
}
</style>
