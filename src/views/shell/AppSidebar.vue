<template>
  <nav class="sidebar" :aria-label="t('nav.main')">
    <div class="device-card glass">
      <div class="device-icon">
        <img v-if="thumb" :src="thumb" alt="" @error="thumbFailed = true" />
        <MouseIcon v-else :size="18" :stroke-width="2" :color="iconColor" />
      </div>
      <div class="device-meta">
        <span class="device-name">{{ device.info?.name }}</span>
        <span class="device-sub tabular">{{ subtitle }}</span>
      </div>
    </div>

    <div v-if="profileCount && device.config" class="profile">
      <label for="sidebar-profile" class="side-label">{{ t("sidebar.activeProfile") }}</label>
      <select
        id="sidebar-profile"
        class="select"
        :value="device.config.profile ?? 0"
        :disabled="!!device.saving"
        @change="setSetting('profile', Number($event.target.value))"
      >
        <option v-for="i in profileCount" :key="i" :value="i - 1">{{ t("profiles.profile", { n: i }) }}</option>
      </select>
    </div>

    <div class="links">
      <span class="side-label group">{{ t("nav.group") }}</span>
      <RouterLink v-for="s in items" :key="s.name" :to="{ name: s.name }" class="link">
        <component :is="s.meta.icon" :size="18" :stroke-width="1.8" aria-hidden="true" />
        <span>{{ t(s.meta.title) }}</span>
      </RouterLink>
    </div>

    <div class="foot">
      <button type="button" class="switch" @click="emit('switch')">
        <ArrowLeftRight :size="14" aria-hidden="true" />
        {{ t("sidebar.switch") }}
      </button>
    </div>
  </nav>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import { ArrowLeftRight, Mouse as MouseIcon } from "lucide-vue-next";
import { device, setSetting } from "@/core/device/store.js";
import { finish } from "@/core/finish.js";
import { t } from "@/i18n/index.js";

defineProps({ items: { type: Array, required: true } });
const emit = defineEmits(["switch"]);

const caps = computed(() => device.capabilities ?? {});
const profileCount = computed(() => caps.value.profiles?.count ?? 0);

const thumbFailed = ref(false);
const thumb = computed(() => (thumbFailed.value ? null : device.info?.image?.src ?? null));
watch(thumb, () => (thumbFailed.value = false));
const iconColor = computed(() => (finish.value.id === "white" ? "var(--text-2)" : finish.value.shell));

const subtitle = computed(() => {
  const info = device.info ?? {};
  const link = info.virtual ? t("status.demo") : info.wired ? t("status.wired") : t("status.wireless");
  if (!device.config && !info.wired) return `${t("status.asleep")} · ${link}`;
  const b = caps.value.battery ? device.status?.battery : null;
  return b ? `${b.level} % · ${link}` : link;
});

</script>

<style scoped>
.sidebar {
  position: sticky;
  top: 84px;
  align-self: start;
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 248px;
  flex-shrink: 0;
  min-height: calc(100dvh - 96px);
  padding: 8px 14px 20px;
}
.device-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: var(--r-sm);
}
.device-icon {
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  border-radius: 10px;
  background: var(--fill);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}
.device-icon img {
  height: 30px;
  width: auto;
}
.device-meta {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.device-name {
  font-weight: 600;
  font-size: 13px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.device-sub {
  font-size: 12px;
  color: var(--text-2);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.profile {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.side-label {
  font-size: 11px;
  font-weight: 600;
  color: var(--text-2);
  padding: 0 8px;
}
.side-label.group {
  padding-bottom: 6px;
}
.links {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.link {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 40px;
  padding: 0 10px;
  border-radius: 8px;
  color: var(--text);
  text-decoration: none;
  transition: background 0.15s var(--ease), box-shadow 0.2s var(--ease);
}
.link:hover {
  background: var(--hover);
}
.link.router-link-active {
  background: var(--glass-strong);
  box-shadow: var(--shadow-active);
  font-weight: 600;
}
.foot {
  margin-top: auto;
  padding: 0 8px;
}
.switch {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 32px;
  font-size: 12px;
  color: var(--text-2);
  border-radius: 6px;
}
.switch:hover {
  color: var(--text);
}

/* Tablette / mobile : la navigation devient une barre d'onglets défilante */
@media (max-width: 900px) {
  .sidebar {
    position: static;
    align-self: stretch;
    width: auto;
    min-width: 0;
    min-height: 0;
    padding: 4px 12px 0;
    gap: 10px;
  }
  .device-card,
  .profile,
  .side-label.group,
  .foot {
    display: none;
  }
  .links {
    flex-direction: row;
    overflow-x: auto;
    scrollbar-width: none;
    gap: 6px;
    padding: 2px 2px 6px;
  }
  .links::-webkit-scrollbar {
    display: none;
  }
  .link {
    flex-shrink: 0;
    border-radius: var(--r-pill);
    padding: 0 14px;
    white-space: nowrap;
  }
}
</style>
