<template>
  <div v-if="device.info" class="shell">
    <a href="#main" class="skip" @click.prevent="focusMain">{{ t("nav.main") }}</a>
    <AppTopBar />
    <div class="frame">
      <AppSidebar :items="visibleSections" @switch="switchDevice" />

      <main id="main" ref="main" class="main" tabindex="-1">
        <div class="main-inner" :class="{ narrow: route.meta.narrow }">
          <section v-if="!device.config" class="asleep card" aria-live="polite">
            <div class="asleep-visual">
              <DeviceVisual :label="device.info.name" />
              <span class="zz" aria-hidden="true"><MoonStar :size="22" /></span>
            </div>
            <h1 class="asleep-title">{{ t("asleep.title") }}</h1>
            <p class="asleep-body">{{ t("asleep.body") }}</p>
            <span class="status-pill"><span class="spinner" aria-hidden="true" /> {{ device.info.name }}</span>
          </section>

          <section v-else-if="crash" class="asleep card" role="alert">
            <h1 class="asleep-title">{{ t("errors.crashTitle") }}</h1>
            <p class="asleep-body">{{ t("errors.crashBody") }}</p>
            <p class="crash-detail">{{ crash }}</p>
            <div class="crash-actions">
              <UiButton variant="secondary" @click="crash = null">{{ t("errors.retry") }}</UiButton>
              <UiButton @click="reload">{{ t("errors.reload") }}</UiButton>
            </div>
          </section>

          <RouterView v-else v-slot="{ Component }">
            <Transition name="section" mode="out-in">
              <component :is="Component" :key="route.name" />
            </Transition>
          </RouterView>
        </div>
      </main>
    </div>
    <ShortcutsSheet :open="shortcutsHelpOpen" :section-count="visibleSections.length" @close="shortcutsHelpOpen = false" />
  </div>
</template>

<script setup>
import { computed, onErrorCaptured, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { MoonStar } from "lucide-vue-next";
import AppTopBar from "./shell/AppTopBar.vue";
import AppSidebar from "./shell/AppSidebar.vue";
import DeviceVisual from "@/ui/DeviceVisual.vue";
import UiButton from "@/ui/UiButton.vue";
import ShortcutsSheet from "./shell/ShortcutsSheet.vue";
import { device, disconnect, setSetting } from "@/core/device/store.js";
import { redoWithToast, undoWithToast } from "@/core/history.js";
import { shortcutsHelpOpen, useShortcuts } from "@/core/shortcuts.js";
import { toast } from "@/core/toast.js";
import { sections } from "@/router/sections.js";
import { fmt, t } from "@/i18n/index.js";

const route = useRoute();
const router = useRouter();
const main = ref(null);

const caps = computed(() => device.capabilities ?? {});
const visibleSections = computed(() => sections.filter((s) => s.meta.visible(caps.value)));

// Si l'écran courant n'existe pas pour ce pilote, on va au premier disponible.
watch(
  [visibleSections, () => route.name],
  ([list, name]) => {
    if (list.length && name && !list.some((s) => s.name === name)) router.replace({ name: list[0].name });
  },
  { immediate: true }
);

// Une erreur dans un écran affiche un message au lieu d'une page vide.
const crash = ref(null);
onErrorCaptured((err) => {
  console.error("[écran]", err);
  crash.value = err?.message || String(err);
  return false;
});
watch(
  () => route.name,
  () => (crash.value = null)
);
const reload = () => location.reload();

function focusMain() {
  main.value?.focus();
}

// ── Raccourcis clavier ──
useShortcuts({
  undo: () => device.config && undoWithToast(),
  redo: () => device.config && redoWithToast(),
  help: () => (shortcutsHelpOpen.value = true),
  section: (i) => {
    const s = visibleSections.value[i];
    if (s) router.push({ name: s.name });
  },
  dpi: async (delta) => {
    const dpi = device.config?.dpi;
    if (!dpi || !caps.value.dpi) return;
    const next = (dpi.active + delta + dpi.count) % dpi.count;
    if (await setSetting("dpi.active", next)) {
      toast(t("shortcuts.dpiToast", { n: next + 1, v: fmt(dpi.stages[next].value) }), {
        key: "history",
        duration: 2000,
        action: { label: t("history.undo"), run: undoWithToast },
      });
    }
  },
});

async function switchDevice() {
  await disconnect();
  router.push({ name: "welcome" });
}
</script>

<style scoped>
.shell {
  min-height: 100dvh;
}
.skip {
  position: absolute;
  left: 16px;
  top: -60px;
  z-index: 100;
  padding: 10px 16px;
  border-radius: var(--r-pill);
  background: var(--inverse);
  color: var(--on-inverse);
  text-decoration: none;
  font-weight: 600;
}
.skip:focus {
  top: 16px;
}
.frame {
  display: flex;
  align-items: flex-start;
}
.main {
  flex: 1 1 auto;
  min-width: 0;
  padding: 40px 48px 64px;
  outline: none;
}
.main-inner {
  max-width: 1040px;
  margin: 0 auto;
}
.main-inner.narrow {
  max-width: 760px;
}

.asleep {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 12px;
  padding: 48px 24px;
  border-radius: var(--r-hero);
  margin-top: 24px;
}
.asleep-visual {
  position: relative;
  width: 120px;
  height: 170px;
  display: grid;
  place-items: center;
  margin-bottom: 8px;
  opacity: 0.85;
  animation: doze 3.2s ease-in-out infinite;
}
.asleep-visual :deep(img),
.asleep-visual :deep(svg.mouse) {
  max-height: 170px;
  width: auto;
}
.zz {
  position: absolute;
  top: -6px;
  right: -18px;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  color: #fff;
  background: linear-gradient(135deg, var(--violet-light), var(--violet));
  box-shadow: 0 8px 20px rgba(124, 92, 240, 0.35);
}
@keyframes doze {
  50% {
    transform: translateY(-6px);
  }
}
.asleep-title {
  font-size: 32px;
  font-weight: 700;
  letter-spacing: -0.03em;
}
.asleep-body {
  max-width: 460px;
  color: var(--text-2);
  font-size: 15px;
}
.crash-detail {
  max-width: 520px;
  padding: 8px 12px;
  border-radius: 10px;
  background: var(--fill);
  font-family: ui-monospace, Consolas, monospace;
  font-size: 12px;
  color: var(--text-2);
  overflow-wrap: anywhere;
}
.crash-actions {
  display: flex;
  gap: 10px;
  margin-top: 8px;
}
.asleep .status-pill {
  margin-top: 8px;
}

.section-enter-active,
.section-leave-active {
  transition: opacity 0.2s var(--ease), transform 0.3s var(--ease);
}
.section-enter-from {
  opacity: 0;
  transform: translateY(8px);
}
.section-leave-to {
  opacity: 0;
}

@media (max-width: 900px) {
  .frame {
    flex-direction: column;
    align-items: stretch;
  }
  .main {
    padding: 20px 16px 64px;
  }
}
</style>
