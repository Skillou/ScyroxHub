<template>
  <header class="topbar glass" :aria-label="t('topbar.label')">
    <RouterLink :to="homeLink" class="home" :aria-label="t('topbar.home')">
      <Logo :compact="compactLogo" />
    </RouterLink>

    <span v-if="connected && device.info" class="device-pill">
      <span class="status-dot" :class="dotClass" aria-hidden="true" />
      <span class="device-name">{{ device.info.name }}</span>
    </span>

    <span class="spacer" />

    <span class="saving" role="status" aria-live="polite">
      <Transition name="fade" mode="out-in">
        <span v-if="device.saving" key="busy" class="saving-in">
          <span class="spinner" aria-hidden="true" />
          <span class="saving-text">{{ t("common.saving") }}</span>
        </span>
        <span v-else-if="justSaved" key="done" class="saving-in done">
          <CircleCheck :size="15" :stroke-width="2.4" aria-hidden="true" />
          <span class="saving-text">{{ t("common.saved") }}</span>
        </span>
      </Transition>
    </span>

    <component
      :is="alert.to ? RouterLink : 'span'"
      v-if="alert"
      :to="alert.to"
      class="alert"
      :class="alert.tone"
    >
      <component :is="alert.icon" :size="15" :stroke-width="2.2" aria-hidden="true" />
      <span>{{ alert.text }}</span>
    </component>

    <nav class="tools" :aria-label="t('topbar.tools')">
      <Transition name="fade">
        <button
          v-if="connected && history.undo.length"
          type="button"
          class="tool"
          :aria-label="t('history.undoTitle')"
          :title="`${t('history.undoTitle')} (${MOD}+Z)`"
          @click="undoWithToast"
        >
          <Undo2 :size="20" :stroke-width="1.7" />
        </button>
      </Transition>
      <button
        v-if="connected"
        type="button"
        class="tool hide-touch"
        :aria-label="t('shortcuts.open')"
        :title="`${t('shortcuts.open')} (?)`"
        @click="shortcutsHelpOpen = true"
      >
        <Keyboard :size="20" :stroke-width="1.7" />
      </button>
      <UiMenu :label="t('topbar.appearance')" :model-value="theme" :options="themeOptions" @update:model-value="applyTheme">
        <template #icon><component :is="themeIcon" :size="20" :stroke-width="1.7" /></template>
      </UiMenu>
      <UiMenu :label="t('topbar.language')" :model-value="locale" :options="LOCALES" @update:model-value="setLocale">
        <template #icon><Globe :size="20" :stroke-width="1.7" /></template>
      </UiMenu>
      <RouterLink v-if="connected" :to="{ name: 'settings' }" class="tool" :aria-label="t('topbar.settings')" :title="t('topbar.settings')">
        <Settings :size="20" :stroke-width="1.7" />
      </RouterLink>
    </nav>
  </header>
</template>

<script setup>
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { RouterLink } from "vue-router";
import { BatteryLow, CircleCheck, Globe, Keyboard, Monitor, Moon, MoonStar, Settings, Sparkles, Sun, Timer, Undo2 } from "lucide-vue-next";
import Logo from "@/ui/Logo.vue";
import UiMenu from "@/ui/UiMenu.vue";
import { device, history } from "@/core/device/store.js";
import { undoWithToast } from "@/core/history.js";
import { MOD, shortcutsHelpOpen } from "@/core/shortcuts.js";
import { applyTheme, theme } from "@/core/theme.js";
import { LOCALES, locale, setLocale, t } from "@/i18n/index.js";

defineProps({ compactLogo: Boolean });

const connected = computed(() => device.phase === "ready");

// « Enregistré » s'affiche brièvement quand la dernière écriture a réussi.
const justSaved = ref(false);
let savedTimer = 0;
watch(
  () => device.saving,
  (n, before) => {
    if (n || !before || Date.now() - device.savedAt > 800) return;
    justSaved.value = true;
    clearTimeout(savedTimer);
    savedTimer = setTimeout(() => (justSaved.value = false), 1600);
  }
);
onBeforeUnmount(() => clearTimeout(savedTimer));
const homeLink = computed(() => (connected.value ? { name: "overview" } : { name: "welcome" }));

const dotClass = computed(() => {
  if (device.info?.virtual) return "idle";
  return device.config ? "" : "warn";
});

const themeOptions = computed(() => [
  { value: "auto", label: t("prefs.auto"), icon: Monitor },
  { value: "light", label: t("prefs.light"), icon: Sun },
  { value: "dark", label: t("prefs.dark"), icon: Moon },
]);
const themeIcon = computed(() => (theme.value === "dark" ? Moon : theme.value === "light" ? Sun : Monitor));

/** Une seule alerte à la fois, la plus utile en premier. */
const alert = computed(() => {
  if (!connected.value) return null;
  const caps = device.capabilities ?? {};
  const battery = device.status?.battery;
  if (!device.config) return { text: t("topbar.alertAsleep"), icon: MoonStar, tone: "warn" };
  if (caps.battery && battery && battery.level <= 20 && !battery.charging) {
    return { text: t("topbar.alertLowBattery", { n: battery.level }), icon: BatteryLow, tone: "warn", to: { name: "settings", hash: "#energy" } };
  }
  if (caps.sleep && device.config.sleep != null && device.config.sleep <= 60) {
    return { text: t("topbar.alertShortSleep"), icon: Timer, to: { name: "settings", hash: "#energy" } };
  }
  if (device.info?.virtual) return { text: t("topbar.alertDemo"), icon: Sparkles, tone: "soft" };
  return null;
});
</script>

<style scoped>
.topbar {
  position: sticky;
  top: 12px;
  z-index: 40;
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 60px;
  margin: 12px 12px 4px;
  padding: 8px 10px 8px 16px;
  border-radius: 22px;
  box-shadow: var(--shadow-bar);
}
.home {
  display: inline-flex;
  color: var(--text);
  text-decoration: none;
  border-radius: 10px;
  flex-shrink: 0;
}
.device-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 32px;
  min-width: 0;
  padding: 0 14px;
  border-radius: var(--r-pill);
  background: var(--hover);
  font-size: 13px;
  font-weight: 500;
}
.device-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.spacer {
  flex: 1 1 auto;
}
.saving-in {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.saving-in.done {
  color: var(--success);
  font-weight: 500;
}
.saving {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: var(--text-2);
  white-space: nowrap;
}
.alert {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 36px;
  padding: 0 16px;
  border-radius: var(--r-pill);
  background: var(--inverse);
  color: var(--on-inverse);
  text-decoration: none;
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
  min-width: 0;
  overflow: hidden;
  transition: transform 0.15s var(--ease), box-shadow 0.2s;
}
.alert span {
  overflow: hidden;
  text-overflow: ellipsis;
}
a.alert:hover {
  box-shadow: 0 8px 22px rgba(10, 10, 10, 0.18);
}
.alert.soft {
  background: var(--hover);
  color: var(--text);
  font-weight: 500;
}
.tools {
  display: flex;
  align-items: center;
  gap: 2px;
  flex-shrink: 0;
}
.tool {
  width: 40px;
  height: 40px;
  border-radius: var(--r-pill);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text);
  transition: background 0.15s var(--ease);
}
button.tool {
  border: 0;
  background: transparent;
  cursor: pointer;
  font: inherit;
}
@media (hover: none) {
  .hide-touch {
    display: none;
  }
}
.tool:hover,
.tool.router-link-active {
  background: var(--hover);
}

@media (max-width: 1100px) {
  .saving-text {
    display: none;
  }
}
@media (max-width: 900px) {
  .device-pill {
    display: none;
  }
}
@media (max-width: 640px) {
  .topbar {
    flex-wrap: wrap;
    top: 8px;
    margin: 8px 8px 4px;
    padding: 8px 8px 8px 12px;
    gap: 8px;
  }
  .alert {
    order: 10;
    flex: 1 1 100%;
    justify-content: center;
  }
}
</style>
