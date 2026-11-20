<template>
  <div class="buttons-layout" :class="{ 'with-photo': photo }">
    <DeviceShowcase
      v-if="photo"
      class="showcase"
      :image="photo"
      :alt="device.info?.name"
      :items="showcaseItems"
      :active="editing != null ? slots[editing]?.role : null"
      :hovered="hoveredRole"
      @select="(role) => open(slots.findIndex((s) => s.role === role))"
      @hover="(role) => (hoveredRole = role)"
      @error="photoFailed = true"
    />
    <div v-else class="illustration">
      <MouseIllustration
        interactive
        :roles="slots.map((s) => s.role)"
        :active="editing != null ? slots[editing]?.role : null"
        :hovered="hoveredRole"
        :led-color="ledColor"
        @select="(role) => open(slots.findIndex((s) => s.role === role))"
        @hover="(role) => (hoveredRole = role)"
      />
    </div>

    <UiGroup class="list" :footer="t('buttons.footer')">
      <UiRow
        v-for="(slot, i) in slots"
        :key="i"
        clickable
        chevron
        :label="tl(slot.label)"
        :value="describeAction(cfg.buttons?.[i], t)"
        @click="open(i)"
        @mouseenter="hoveredRole = slot.role"
        @mouseleave="hoveredRole = null"
      />
    </UiGroup>

    <UiSheet :open="editing != null" :title="editing != null ? tl(slots[editing].label) : ''" @close="close">
      <template v-if="mode === 'list'">
        <p v-if="slots[editing]?.role === 'left'" class="warning">
          <TriangleAlert :size="16" /> {{ t("buttons.leftWarning") }}
        </p>

        <div v-for="g in groups" :key="g.id" class="picker-group">
          <h3 class="picker-title">{{ t(g.label) }}</h3>
          <div class="picker-card">
            <template v-for="id in g.actions" :key="id">
              <template v-if="id === 'media'">
                <button
                  v-for="u in mediaUsages"
                  :key="u.usage"
                  type="button"
                  class="option"
                  @click="choose({ id: 'media', usage: u.usage })"
                >
                  <span>{{ t(u.label) }}</span>
                  <Check v-if="current?.id === 'media' && current.usage === u.usage" class="check" :size="18" :stroke-width="2.6" />
                </button>
              </template>
              <button v-else-if="id === 'key'" type="button" class="option" @click="startCapture">
                <span>{{ current?.id === "key" ? describeAction(current, t) : t("actions.key") }}</span>
                <Check v-if="current?.id === 'key'" class="check" :size="18" :stroke-width="2.6" />
                <ChevronRight v-else class="chev" :size="16" />
              </button>
              <button v-else type="button" class="option" @click="choose({ id })">
                <span>{{ t(`actions.${id}`) }}</span>
                <Check v-if="current?.id === id" class="check" :size="18" :stroke-width="2.6" />
              </button>
            </template>
          </div>
        </div>
      </template>

      <template v-else>
        <p class="capture-hint">{{ t("buttons.capture.hint") }}</p>
        <div class="capture" :class="{ empty: !combo.length }">
          <template v-if="combo.length">
            <template v-for="(code, i) in combo" :key="code">
              <span v-if="i" class="plus">+</span>
              <kbd>{{ keyLabel(code) }}</kbd>
            </template>
          </template>
          <span v-else class="waiting">{{ t("buttons.capture.empty") }}</span>
        </div>
        <p class="capture-max">{{ t("buttons.capture.max", { n: maxKeys }) }}</p>
      </template>

      <template v-if="mode === 'capture'" #footer>
        <UiButton variant="secondary" @click="combo = []">{{ t("buttons.capture.clear") }}</UiButton>
        <UiButton :disabled="!combo.length" @click="choose({ id: 'key', codes: [...combo] })">{{ t("common.save") }}</UiButton>
      </template>
    </UiSheet>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, ref, watch } from "vue";
import DeviceShowcase from "@/ui/DeviceShowcase.vue";
import { Check, ChevronRight, TriangleAlert } from "lucide-vue-next";
import UiGroup from "@/ui/UiGroup.vue";
import UiRow from "@/ui/UiRow.vue";
import UiSheet from "@/ui/UiSheet.vue";
import UiButton from "@/ui/UiButton.vue";
import MouseIllustration from "@/ui/MouseIllustration.vue";
import { device, setSetting } from "@/core/device/store.js";
import { ACTION_GROUPS, MEDIA_USAGES, describeAction } from "@/core/device/actions.js";
import { isModifier, keyByCode, keyLabel } from "@/core/keyboard/hidKeys.js";
import { t, tl } from "@/i18n/index.js";

const caps = computed(() => device.capabilities?.buttons ?? { slots: [], actions: [], media: [], maxKeys: 4 });
const cfg = computed(() => device.config ?? {});
const slots = computed(() => caps.value.slots);
const maxKeys = computed(() => caps.value.maxKeys ?? 4);
const ledColor = computed(() => {
  const d = cfg.value.dpi;
  return d?.stages?.[d.active]?.color ?? "var(--accent)";
});

const groups = computed(() =>
  ACTION_GROUPS.map((g) => ({ ...g, actions: g.actions.filter((a) => caps.value.actions.includes(a)) })).filter(
    (g) => g.actions.length
  )
);
const mediaUsages = computed(() => MEDIA_USAGES.filter((m) => caps.value.media?.includes(m.usage)));

// Photo du modèle si le pilote en fournit une (sinon dessin générique).
const photoFailed = ref(false);
const photo = computed(() => (photoFailed.value ? null : device.info?.image ?? null));
watch(
  () => device.info?.image?.src,
  () => (photoFailed.value = false)
);
const showcaseItems = computed(() =>
  slots.value.map((s, i) => ({ role: s.role, label: tl(s.label), value: describeAction(cfg.value.buttons?.[i], t) }))
);

const editing = ref(null);
const hoveredRole = ref(null);
const mode = ref("list");
const current = computed(() => (editing.value != null ? cfg.value.buttons?.[editing.value] : null));

function open(index) {
  if (index < 0) return;
  editing.value = index;
  mode.value = "list";
}

function close() {
  stopCapture();
  editing.value = null;
}

async function choose(action) {
  const index = editing.value;
  close();
  await setSetting(`buttons.${index}`, action);
}

// ── Capture clavier ──
const combo = ref([]);
const held = new Set();

function onKeyDown(e) {
  if (e.key === "Escape" && !combo.value.length) return; // laisse fermer la feuille
  e.preventDefault();
  e.stopPropagation();
  if (e.repeat || !keyByCode(e.code)) return;
  if (isModifier(e.code)) {
    held.add(e.code);
    combo.value = [...held].slice(0, maxKeys.value);
  } else {
    combo.value = [...held, e.code].slice(0, maxKeys.value);
  }
}
function onKeyUp(e) {
  held.delete(e.code);
}

function startCapture() {
  mode.value = "capture";
  combo.value = current.value?.id === "key" ? [...(current.value.codes ?? [])] : [];
  held.clear();
  window.addEventListener("keydown", onKeyDown, true);
  window.addEventListener("keyup", onKeyUp, true);
}
function stopCapture() {
  window.removeEventListener("keydown", onKeyDown, true);
  window.removeEventListener("keyup", onKeyUp, true);
  held.clear();
}
onBeforeUnmount(stopCapture);
</script>

<style scoped>
.buttons-layout {
  display: grid;
  grid-template-columns: 200px 1fr;
  gap: 32px;
  align-items: start;
}
.buttons-layout.with-photo {
  grid-template-columns: 1fr;
  gap: 28px;
}
.illustration {
  position: sticky;
  top: 48px;
  padding: 8px 12px;
}
.list {
  min-width: 0;
}

.warning {
  display: flex;
  gap: 8px;
  align-items: flex-start;
  padding: 10px 14px;
  margin-bottom: 18px;
  border-radius: var(--radius);
  background: color-mix(in srgb, var(--orange) 12%, transparent);
  font-size: 13px;
}
.warning svg {
  color: var(--orange);
  flex-shrink: 0;
  margin-top: 1px;
}
.picker-group + .picker-group {
  margin-top: 20px;
}
.picker-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-2);
  text-transform: uppercase;
  letter-spacing: 0.02em;
  padding: 0 14px 6px;
}
.picker-card {
  border-radius: var(--radius);
  background: var(--surface-2);
  overflow: hidden;
}
.option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  min-height: 44px;
  padding: 10px 14px;
  text-align: left;
  font-size: 15px;
}
.option + .option {
  border-top: 0.5px solid var(--separator);
}
.option:hover {
  background: var(--fill);
}
.check {
  color: var(--accent);
}
.chev {
  color: var(--text-3);
}

.capture-hint {
  color: var(--text-2);
  font-size: 15px;
}
.capture {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 8px;
  min-height: 120px;
  margin-top: 16px;
  padding: 20px;
  border-radius: var(--radius-lg);
  background: var(--surface-2);
  border: 2px solid var(--accent);
  box-shadow: 0 0 0 4px var(--accent-soft);
}
.capture.empty {
  animation: blink 1.6s ease-in-out infinite;
}
@keyframes blink {
  50% {
    box-shadow: 0 0 0 8px var(--accent-soft);
  }
}
kbd {
  min-width: 44px;
  padding: 10px 14px;
  border-radius: 10px;
  background: var(--bg-elevated);
  box-shadow: 0 2px 0 var(--separator), 0 0 0 0.5px var(--separator);
  font-family: var(--font);
  font-size: 17px;
  font-weight: 600;
  text-align: center;
}
.plus {
  color: var(--text-3);
  font-weight: 600;
}
.waiting {
  color: var(--text-3);
}
.capture-max {
  margin-top: 10px;
  font-size: 12px;
  color: var(--text-3);
  text-align: center;
}

@media (max-width: 820px) {
  .buttons-layout {
    grid-template-columns: 1fr;
    gap: 16px;
  }
  .illustration {
    position: static;
    width: 150px;
    margin: 0 auto;
  }
}
</style>
