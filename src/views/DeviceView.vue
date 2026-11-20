<template>
  <div v-if="device.info" class="layout">
    <aside class="sidebar">
      <div class="device-card">
        <div class="device-visual">
          <img v-if="device.info.image" class="device-photo" :src="device.info.image.src" alt="" />
          <MouseIllustration v-else :roles="slotRoles" :led-color="activeColor" />
        </div>
        <div class="device-meta">
          <h1 class="device-name">{{ device.info.name }}</h1>
          <p class="device-status">
            <span class="dot" :class="{ online: device.status.online }" />
            {{ statusText }}
          </p>
          <p v-if="battery" class="device-battery tabular">
            <BatteryGlyph :level="battery.level" :charging="battery.charging" />
            {{ battery.level }} %
          </p>
        </div>
      </div>

      <nav class="nav" :aria-label="t('app.name')">
        <RouterLink v-for="s in visibleSections" :key="s.name" :to="{ name: s.name }" class="nav-item" active-class="active">
          <IconTile :icon="s.meta.icon" :color="s.meta.color" :size="26" />
          <span>{{ t(s.meta.title) }}</span>
        </RouterLink>
      </nav>

      <div class="sidebar-foot">
        <Transition name="fade">
          <span v-if="device.saving" class="saving"><span class="spinner" /> {{ t("common.saving") }}</span>
        </Transition>
        <button type="button" class="switch" @click="switchDevice">
          <ArrowLeftRight :size="15" /> {{ t("device.switch") }}
        </button>
      </div>
    </aside>

    <main class="content">
      <div class="content-inner">
        <header class="page-head">
          <h2 class="page-title">{{ t(route.meta.title || "") }}</h2>
          <p v-if="route.meta.subtitle" class="page-subtitle">{{ t(route.meta.subtitle) }}</p>
        </header>

        <div v-if="!device.config" class="asleep">
          <div class="asleep-icon"><Moon :size="28" /></div>
          <h3>{{ t("asleep.title") }}</h3>
          <p>{{ t("asleep.body") }}</p>
        </div>
        <RouterView v-else v-slot="{ Component }">
          <Transition name="section" mode="out-in">
            <component :is="Component" :key="route.name" />
          </Transition>
        </RouterView>
      </div>
    </main>
  </div>
</template>

<script setup>
import { computed, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { ArrowLeftRight, Moon } from "lucide-vue-next";
import IconTile from "@/ui/IconTile.vue";
import BatteryGlyph from "@/ui/BatteryGlyph.vue";
import MouseIllustration from "@/ui/MouseIllustration.vue";
import { device, disconnect } from "@/core/device/store.js";
import { sections } from "@/router/sections.js";
import { t } from "@/i18n/index.js";

const route = useRoute();
const router = useRouter();

const caps = computed(() => device.capabilities ?? {});
const visibleSections = computed(() => sections.filter((s) => s.meta.visible(caps.value)));
const slotRoles = computed(() => caps.value.buttons?.slots?.map((s) => s.role) ?? ["left", "right", "middle"]);
const battery = computed(() => (caps.value.battery ? device.status.battery : null));
const activeColor = computed(() => {
  const dpi = device.config?.dpi;
  return dpi?.stages?.[dpi.active]?.color ?? "var(--accent)";
});

const statusText = computed(() => {
  if (device.info.virtual) return t("status.demo");
  if (!device.status.online) return t("status.asleep");
  return device.info.wired ? t("status.wired") : t("status.wireless");
});

// Si la section courante n'existe pas pour ce pilote, on va à la première disponible.
watch(
  [visibleSections, () => route.name],
  ([list, name]) => {
    if (list.length && !list.some((s) => s.name === name)) router.replace({ name: list[0].name });
  },
  { immediate: true }
);

async function switchDevice() {
  await disconnect();
  router.push({ name: "welcome" });
}
</script>

<style scoped>
.layout {
  display: grid;
  grid-template-columns: 280px 1fr;
  min-height: 100dvh;
}

/* ─── Sidebar ─── */
.sidebar {
  position: sticky;
  top: 0;
  height: 100dvh;
  display: flex;
  flex-direction: column;
  padding: 20px 14px 16px;
  background: var(--sidebar);
  backdrop-filter: saturate(180%) blur(30px);
  -webkit-backdrop-filter: saturate(180%) blur(30px);
  border-right: 0.5px solid var(--separator);
}
.device-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 10px 10px 22px;
}
.device-visual {
  width: 46px;
  flex-shrink: 0;
}
.device-photo {
  width: 100%;
  height: auto;
  filter: drop-shadow(0 6px 10px rgba(0, 0, 0, 0.2));
}
.device-meta {
  min-width: 0;
}
.device-name {
  font-size: 17px;
  font-weight: 650;
  letter-spacing: -0.02em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.device-status,
.device-battery {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: var(--text-2);
  margin-top: 2px;
}
.dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--orange);
}
.dot.online {
  background: var(--green);
}

.nav {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.nav-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 7px 10px;
  border-radius: 9px;
  color: var(--text);
  text-decoration: none;
  font-size: 15px;
  font-weight: 450;
  transition: background 0.15s var(--ease);
}
.nav-item:hover {
  background: var(--fill);
}
.nav-item.active {
  background: var(--accent);
  color: var(--on-accent);
  font-weight: 550;
}

.sidebar-foot {
  margin-top: auto;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 0 10px;
}
.saving {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: var(--text-2);
}
.spinner {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: 1.5px solid currentColor;
  border-right-color: transparent;
  animation: spin 0.7s linear infinite;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
.switch {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--accent);
  padding: 6px 0;
}
.switch:hover {
  text-decoration: underline;
}

/* ─── Content ─── */
.content {
  min-width: 0;
  padding: 48px 32px 80px;
}
.content-inner {
  max-width: 720px;
  margin: 0 auto;
}
.page-head {
  margin-bottom: 32px;
  padding: 0 4px;
}
.page-title {
  font-family: var(--font-display);
  font-size: 34px;
  font-weight: 700;
  letter-spacing: -0.035em;
  line-height: 1.1;
}
.page-subtitle {
  margin-top: 6px;
  font-size: 17px;
  color: var(--text-2);
}

.asleep {
  text-align: center;
  padding: 64px 24px;
  border-radius: var(--radius-lg);
  background: var(--surface);
  box-shadow: var(--shadow-sm);
}
.asleep-icon {
  display: inline-grid;
  place-items: center;
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: var(--accent-soft);
  color: var(--accent);
  margin-bottom: 16px;
  animation: pulse 2.4s ease-in-out infinite;
}
@keyframes pulse {
  50% {
    transform: scale(1.08);
  }
}
.asleep h3 {
  font-size: 21px;
  font-weight: 650;
  letter-spacing: -0.02em;
}
.asleep p {
  margin: 8px auto 0;
  max-width: 400px;
  color: var(--text-2);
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
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* ─── Mobile ─── */
@media (max-width: 820px) {
  .layout {
    grid-template-columns: minmax(0, 1fr);
  }
  .sidebar {
    min-width: 0;
    position: sticky;
    z-index: 20;
    height: auto;
    padding: 12px 0 0;
    border-right: none;
    border-bottom: 0.5px solid var(--separator);
  }
  .device-card {
    padding: 0 16px 10px;
  }
  .device-visual {
    width: 30px;
  }
  .nav {
    flex-direction: row;
    overflow-x: auto;
    padding: 0 12px 10px;
    scrollbar-width: none;
  }
  .nav-item {
    flex-shrink: 0;
  }
  .sidebar-foot {
    position: absolute;
    top: 14px;
    right: 16px;
    padding: 0;
  }
  .saving {
    display: none;
  }
  .content {
    padding: 28px 16px 64px;
  }
  .page-title {
    font-size: 28px;
  }
}
</style>
