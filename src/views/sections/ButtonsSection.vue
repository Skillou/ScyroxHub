<template>
  <div class="page">
    <header class="page-head">
      <div>
        <h1 class="page-title">{{ t("nav.buttons") }}</h1>
        <p class="page-sub">{{ t("buttons.subtitle") }}</p>
      </div>
      <UiButton variant="secondary" :loading="restoring" @click="restoreDefaults">
        <RotateCcw :size="15" aria-hidden="true" /> {{ t("buttons.reset") }}
      </UiButton>
    </header>

    <div class="layout">
      <section class="schematic-card card" :aria-label="t('buttons.schematic')">
        <MouseSchematic :items="items" :selected="slot?.role" :alt="device.info?.name" :led-color="ledColor" @select="selectRole" />
      </section>

      <div class="side">
        <section aria-labelledby="list-title">
          <h2 id="list-title" class="list-title">{{ t("buttons.list") }}</h2>
          <div class="card list">
            <button
              v-for="(it, i) in items"
              :key="i"
              type="button"
              class="row-btn"
              :class="{ on: i === selected }"
              :aria-pressed="i === selected"
              @click="selected = i"
            >
              <span class="bullet" aria-hidden="true" />
              <span class="row-name">{{ it.label }}</span>
              <span class="row-action">{{ it.value }}</span>
              <ChevronRight :size="14" :stroke-width="2.4" class="chev" aria-hidden="true" />
            </button>
          </div>
        </section>

        <section v-if="slot" aria-labelledby="assign-title">
          <h2 id="assign-title" class="list-title">{{ t("buttons.actionFor", { name: tl(slot.label) }) }}</h2>
          <div class="card assign">
            <UiSegmented v-model="category" :options="categoryOptions" :label="t('buttons.category')" />

            <p v-if="slot.role === 'left' && current?.id === 'left'" class="note warn">
              <TriangleAlert :size="15" /> {{ t("buttons.leftWarning") }}
            </p>

            <ShortcutCapture
              v-if="category === 'keyboard'"
              :current="current?.id === 'key' ? current.codes ?? [] : []"
              :max-keys="caps.maxKeys ?? 4"
              @assign="(codes) => assign({ id: 'key', codes })"
            />
            <div v-else class="options" role="listbox" :aria-label="t('buttons.actionFor', { name: tl(slot.label) })">
              <button
                v-for="o in options"
                :key="o.key"
                type="button"
                role="option"
                class="opt"
                :aria-selected="o.on"
                @click="!o.on && assign(o.action)"
              >
                <span>{{ o.label }}</span>
                <Check v-if="o.on" :size="18" :stroke-width="2.6" class="check" :aria-label="t('buttons.selected')" />
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import { Check, ChevronRight, RotateCcw, TriangleAlert } from "lucide-vue-next";
import UiButton from "@/ui/UiButton.vue";
import UiSegmented from "@/ui/UiSegmented.vue";
import MouseSchematic from "@/ui/MouseSchematic.vue";
import ShortcutCapture from "./buttons/ShortcutCapture.vue";
import { batchSettings, device, setSetting } from "@/core/device/store.js";
import { ACTION_GROUPS, MEDIA_USAGES, describeAction } from "@/core/device/actions.js";
import { defaultActionFor } from "@/core/device/profiles.js";
import { toast } from "@/core/toast.js";
import { t, tl } from "@/i18n/index.js";

const caps = computed(() => device.capabilities?.buttons ?? { slots: [], actions: [], media: [], maxKeys: 4 });
const cfg = computed(() => device.config ?? {});
const slots = computed(() => caps.value.slots);

const items = computed(() =>
  slots.value.map((s, i) => ({ role: s.role, label: tl(s.label), value: describeAction(cfg.value.buttons?.[i], t) }))
);
const ledColor = computed(() => {
  const d = cfg.value.dpi;
  return device.capabilities?.dpi?.colors ? d?.stages?.[d.active]?.color ?? null : null;
});

const selected = ref(0);
const slot = computed(() => slots.value[selected.value] ?? null);
const current = computed(() => cfg.value.buttons?.[selected.value] ?? null);
watch(
  () => slots.value.length,
  (n) => {
    if (selected.value >= n) selected.value = 0;
  }
);
function selectRole(role) {
  const i = slots.value.findIndex((s) => s.role === role);
  if (i !== -1) selected.value = i;
}

// ── Catégories ──
const groups = computed(() =>
  ACTION_GROUPS.map((g) => ({ ...g, actions: g.actions.filter((a) => caps.value.actions.includes(a)) })).filter((g) => g.actions.length)
);
const categoryOptions = computed(() => groups.value.map((g) => ({ value: g.id, label: t(g.label) })));
const groupOf = (action) => groups.value.find((g) => g.actions.includes(action?.id))?.id ?? groups.value[0]?.id;

const category = ref(groupOf(current.value));
// En changeant de bouton, on ouvre la catégorie de son action actuelle.
watch(selected, () => (category.value = groupOf(current.value)));

const options = computed(() => {
  const g = groups.value.find((x) => x.id === category.value);
  if (!g) return [];
  const list = [];
  for (const id of g.actions) {
    if (id === "media") {
      for (const m of MEDIA_USAGES.filter((u) => caps.value.media?.includes(u.usage))) {
        list.push({ key: `media-${m.usage}`, label: t(m.label), action: { id: "media", usage: m.usage }, on: current.value?.id === "media" && current.value.usage === m.usage });
      }
    } else if (id !== "key") {
      list.push({ key: id, label: t(`actions.${id}`), action: { id }, on: current.value?.id === id });
    }
  }
  return list;
});

async function assign(action) {
  const ok = await setSetting(`buttons.${selected.value}`, action);
  if (ok) toast(`${tl(slot.value.label)} → ${describeAction(action, t)}`, { type: "success", duration: 1800 });
}

// ── Restaurer par défaut ──
const restoring = ref(false);
async function restoreDefaults() {
  restoring.value = true;
  let changed = 0;
  let failed = 0;
  await batchSettings(async () => {
    for (const [i, s] of slots.value.entries()) {
      const def = defaultActionFor(s.role, caps.value.actions);
      if (!def || JSON.stringify(def) === JSON.stringify(cfg.value.buttons?.[i])) continue;
      changed++;
      if (!(await setSetting(`buttons.${i}`, def, { quiet: true }))) failed++;
    }
  });
  restoring.value = false;
  if (failed) toast(t("errors.write"), { type: "error" });
  else toast(changed ? t("buttons.resetDone") : t("buttons.resetNone"), { type: changed ? "success" : "info" });
}
</script>

<style scoped>
.page {
  gap: 24px;
}
.layout {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
  align-items: flex-start;
}
.schematic-card {
  flex: 1 1 380px;
  border-radius: var(--r-hero);
  padding: 32px;
  display: flex;
  justify-content: center;
}
.side {
  flex: 1 1 360px;
  display: flex;
  flex-direction: column;
  gap: 24px;
  min-width: 0;
}
.list {
  overflow: hidden;
}
.row-btn {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-height: 52px;
  padding: 0 16px;
  text-align: left;
  transition: background 0.15s var(--ease);
}
.row-btn + .row-btn {
  border-top: 1px solid var(--line);
}
.row-btn:hover {
  background: var(--hover);
}
.row-btn.on {
  background: rgba(124, 92, 240, 0.1);
}
.row-btn:focus-visible {
  outline-offset: -2px;
}
.bullet {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--line-strong);
  flex-shrink: 0;
  transition: background 0.2s;
}
.row-btn.on .bullet {
  background: var(--violet);
}
.row-name {
  flex: 1 1 auto;
  font-weight: 500;
  white-space: nowrap;
}
.row-action {
  color: var(--text-2);
  text-align: right;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
}
.chev {
  color: var(--text-3);
  flex-shrink: 0;
}
.assign {
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.options {
  display: flex;
  flex-direction: column;
}
.opt {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  min-height: 44px;
  padding: 0 10px;
  border-radius: 8px;
  text-align: left;
  transition: background 0.15s var(--ease);
}
.opt:hover {
  background: var(--hover);
}
.opt[aria-selected="true"] {
  font-weight: 600;
}
.check {
  color: var(--violet);
  flex-shrink: 0;
}

@media (max-width: 700px) {
  .schematic-card {
    padding: 16px;
  }
}
</style>
