<template>
  <div class="page">
    <header class="page-head">
      <div>
        <h1 class="page-title">{{ t("nav.profiles") }}</h1>
        <p class="page-sub">{{ onboardCount ? t("profiles.subtitleOnboard", { n: onboardCount }) : t("profiles.subtitleLocal") }}</p>
      </div>
      <div class="head-actions">
        <UiButton variant="secondary" @click="fileInput?.click()">
          <Upload :size="15" aria-hidden="true" /> {{ t("profiles.import") }}
        </UiButton>
        <UiButton @click="openSave">
          <Plus :size="16" aria-hidden="true" /> {{ t("profiles.saveCurrent") }}
        </UiButton>
        <input ref="fileInput" type="file" accept=".json,application/json" class="sr-only" tabindex="-1" @change="onImport" />
      </div>
    </header>

    <!-- Profils embarqués -->
    <section v-if="onboardCount" aria-labelledby="onboard-title">
      <h2 id="onboard-title" class="sub-title">{{ t("profiles.onboard") }}</h2>
      <div class="grid">
        <article
          v-for="i in onboardCount"
          :key="i"
          class="profile card"
          :class="{ on: i - 1 === activeProfile }"
          :style="{ '--c': accentAt(i - 1).base }"
        >
          <div class="p-top">
            <span class="badge-num" :style="{ background: chipGradient(ACCENT_ORDER[(i - 1) % ACCENT_ORDER.length]) }" aria-hidden="true">{{ i }}</span>
            <span v-if="i - 1 === activeProfile" class="active-pill">{{ t("profiles.active") }}</span>
          </div>
          <div>
            <h3 class="p-name">{{ t("profiles.profile", { n: i }) }}</h3>
            <p class="p-sub">{{ t("profiles.slot", { n: i, total: onboardCount }) }}</p>
          </div>
          <div class="p-actions">
            <UiButton
              :variant="i - 1 === activeProfile ? 'ghost' : 'secondary'"
              class="grow"
              :disabled="i - 1 === activeProfile || !!device.saving"
              @click="setSetting('profile', i - 1)"
            >
              {{ i - 1 === activeProfile ? t("profiles.current") : t("profiles.activate") }}
            </UiButton>
            <button
              v-if="i - 1 === activeProfile"
              type="button"
              class="round"
              :aria-label="t('profiles.exportOne', { name: t('profiles.profile', { n: i }) })"
              :title="t('profiles.exportOne', { name: t('profiles.profile', { n: i }) })"
              @click="exportProfile(null, `${device.info?.name ?? 'SkiuMouse'} ${t('profiles.profile', { n: i })}`)"
            >
              <Share :size="16" />
            </button>
          </div>
        </article>
      </div>
    </section>

    <!-- Sur cet ordinateur -->
    <section aria-labelledby="local-title">
      <h2 id="local-title" class="sub-title">{{ t("profiles.local") }}</h2>

      <div v-if="!localProfiles.length" class="empty card">
        <span class="empty-icon" aria-hidden="true"><Monitor :size="24" :stroke-width="1.8" /></span>
        <p class="muted">{{ t("profiles.localEmpty") }}</p>
        <UiButton size="lg" @click="openSave">{{ t("profiles.saveCurrent") }}</UiButton>
      </div>

      <TransitionGroup v-else name="list" tag="div" class="grid">
        <article v-for="(p, i) in localProfiles" :key="p.id" class="profile card" :style="{ '--c': accentAt(i).base }">
          <div class="p-top">
            <span class="badge-num" :style="{ background: chipGradient(ACCENT_ORDER[i % ACCENT_ORDER.length]) }" aria-hidden="true">
              {{ initial(p.name) }}
            </span>
            <button type="button" class="round" :aria-label="t('profiles.renameOne', { name: p.name })" :title="t('profiles.renameOne', { name: p.name })" @click="openRename(p)">
              <Pencil :size="15" />
            </button>
          </div>
          <div class="min0">
            <h3 class="p-name ellipsis">{{ p.name }}</h3>
            <p class="p-sub ellipsis">{{ origin(p) }}</p>
          </div>
          <div class="p-actions">
            <UiButton variant="primary" class="grow" :disabled="!!device.saving" @click="askApply(p)">{{ t("profiles.apply") }}</UiButton>
            <button type="button" class="round" :aria-label="t('profiles.linkOne', { name: p.name })" :title="t('profiles.linkOne', { name: p.name })" @click="copyLink(p)">
              <Link2 :size="16" />
            </button>
            <button type="button" class="round" :aria-label="t('profiles.exportOne', { name: p.name })" :title="t('profiles.exportOne', { name: p.name })" @click="exportProfile(p)">
              <Share :size="16" />
            </button>
            <button type="button" class="round danger" :aria-label="t('profiles.deleteOne', { name: p.name })" :title="t('profiles.deleteOne', { name: p.name })" @click="deleting = p">
              <Trash2 :size="16" />
            </button>
          </div>
        </article>
      </TransitionGroup>
      <p class="footnote">{{ t("profiles.fileHint") }}</p>
    </section>

    <!-- Enregistrer -->
    <UiSheet :open="saving" :title="t('profiles.saveTitle')" @close="saving = false">
      <form id="save-form" class="save-form" @submit.prevent="save">
        <p>{{ t("profiles.saveBody") }}</p>
        <label for="profile-name" class="field-label">{{ t("profiles.name") }}</label>
        <input id="profile-name" v-model="name" class="field" maxlength="40" autocomplete="off" autofocus required />
      </form>
      <template #footer>
        <UiButton variant="secondary" @click="saving = false">{{ t("common.cancel") }}</UiButton>
        <UiButton type="submit" form="save-form" :disabled="!name.trim()">{{ t("common.save") }}</UiButton>
      </template>
    </UiSheet>

    <!-- Appliquer -->
    <UiSheet :open="!!applying" :title="applying ? t('profiles.applyTitle', { name: applying.name }) : ''" @close="applying = null">
      <template v-if="changes.length">
        <p>{{ t("profiles.applyBody") }}</p>
        <ul class="changes" :aria-label="t('profiles.changes')">
          <li v-for="c in changes" :key="c.path">
            <span class="muted">{{ c.label }}</span>
            <span class="tabular change-values"><s>{{ c.from }}</s> → <strong>{{ c.to }}</strong></span>
          </li>
        </ul>
      </template>
      <p v-else>{{ t("profiles.nothing") }}</p>
      <template #footer>
        <UiButton variant="secondary" :disabled="applyBusy" @click="applying = null">{{ t("common.cancel") }}</UiButton>
        <UiButton :loading="applyBusy" :disabled="!changes.length" @click="confirmApply">{{ t("profiles.apply") }}</UiButton>
      </template>
    </UiSheet>

    <!-- Renommer -->
    <UiSheet :open="!!renaming" :title="t('profiles.rename')" @close="renaming = null">
      <form id="rename-form" class="save-form" @submit.prevent="confirmRename">
        <label for="profile-rename" class="field-label">{{ t("profiles.name") }}</label>
        <input id="profile-rename" v-model="newName" class="field" maxlength="40" autocomplete="off" autofocus required />
      </form>
      <template #footer>
        <UiButton variant="secondary" @click="renaming = null">{{ t("common.cancel") }}</UiButton>
        <UiButton type="submit" form="rename-form" :disabled="!newName.trim()">{{ t("common.save") }}</UiButton>
      </template>
    </UiSheet>

    <!-- Supprimer -->
    <UiSheet :open="!!deleting" :title="deleting ? t('profiles.deleteOne', { name: deleting.name }) : ''" @close="deleting = null">
      <p>{{ t("profiles.deleteBody") }}</p>
      <template #footer>
        <UiButton variant="secondary" @click="deleting = null">{{ t("common.cancel") }}</UiButton>
        <UiButton variant="danger-solid" @click="confirmDelete">{{ t("common.delete") }}</UiButton>
      </template>
    </UiSheet>
  </div>
</template>

<script setup>
import { computed, ref } from "vue";
import { Link2, Monitor, Pencil, Plus, Share, Trash2, Upload } from "lucide-vue-next";
import UiButton from "@/ui/UiButton.vue";
import UiSheet from "@/ui/UiSheet.vue";
import { device, setSetting } from "@/core/device/store.js";
import { applyProfile, deleteProfile, exportProfile, importProfileFile, localProfiles, previewProfile, renameProfile, saveCurrentAsProfile, shareLink } from "@/core/device/profiles.js";
import { describeChanges } from "./profiles/changes.js";
import { ACCENT_ORDER, accentAt, chipGradient } from "@/core/palette.js";
import { toast } from "@/core/toast.js";
import { locale, t } from "@/i18n/index.js";

const onboardCount = computed(() => device.capabilities?.profiles?.count ?? 0);
const activeProfile = computed(() => device.config?.profile ?? 0);

const initial = (name) => (name.trim()[0] ?? "?").toUpperCase();
function origin(p) {
  const date = new Date(p.createdAt).toLocaleDateString(locale.value, { day: "numeric", month: "short", year: "numeric" });
  return p.device?.name ? t("profiles.created", { device: p.device.name, date }) : t("profiles.createdNoDevice", { date });
}

// ── Enregistrer ──
const saving = ref(false);
const name = ref("");
function openSave() {
  name.value = `${t("profiles.defaultName")} ${localProfiles.length + 1}`;
  saving.value = true;
}
function save() {
  if (!name.value.trim()) return;
  saveCurrentAsProfile(name.value);
  saving.value = false;
  toast(t("profiles.saved"), { type: "success" });
}

// ── Appliquer ──
const applying = ref(null);
const applyBusy = ref(false);
const changes = ref([]);
function askApply(p) {
  // Figé à l'ouverture : la liste ne doit pas fondre pendant l'écriture.
  changes.value = describeChanges(previewProfile(p), device.config, device.capabilities);
  applying.value = p;
}
async function confirmApply() {
  const p = applying.value;
  if (!p) return;
  applyBusy.value = true;
  const { total, failed } = await applyProfile(p);
  applyBusy.value = false;
  applying.value = null;
  if (!total) toast(t("profiles.nothing"));
  else if (failed) toast(t("profiles.appliedPartial", { failed, total }), { type: "error", duration: 4000 });
  else toast(t("profiles.applied", { name: p.name }), { type: "success" });
}

// ── Renommer ──
const renaming = ref(null);
const newName = ref("");
function openRename(p) {
  newName.value = p.name;
  renaming.value = p;
}
function confirmRename() {
  renameProfile(renaming.value.id, newName.value);
  renaming.value = null;
}

// ── Supprimer ──
const deleting = ref(null);
function confirmDelete() {
  if (!deleting.value) return;
  deleteProfile(deleting.value.id);
  deleting.value = null;
  toast(t("profiles.deleted"));
}

// ── Partager par lien ──
async function copyLink(p) {
  try {
    await navigator.clipboard.writeText(await shareLink(p));
    toast(t("profiles.linkCopied"), { type: "success" });
  } catch {
    toast(t("errors.action"), { type: "error" });
  }
}

// ── Importer ──
const fileInput = ref(null);
async function onImport(e) {
  const file = e.target.files?.[0];
  e.target.value = "";
  if (!file) return;
  try {
    const p = await importProfileFile(file);
    toast(t("profiles.imported", { name: p.name }), { type: "success" });
  } catch {
    toast(t("profiles.importError"), { type: "error", duration: 4000 });
  }
}
</script>

<style scoped>
.head-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.sub-title {
  margin: 0 0 10px 4px;
  font-size: 17px;
  font-weight: 600;
}
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(264px, 1fr));
  gap: 16px;
}
.profile {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 20px;
  border-radius: var(--r-xl);
  border-width: 2px;
  transition: border-color 0.2s var(--ease), transform 0.2s var(--spring);
}
.profile.on {
  border-color: var(--c);
}
.p-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.badge-num {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 20px;
}
.active-pill {
  font-size: 12px;
  font-weight: 600;
  color: var(--success);
  background: var(--success-bg);
  padding: 4px 10px;
  border-radius: var(--r-pill);
}
.min0 {
  min-width: 0;
}
.p-name {
  font-family: var(--font);
  font-size: 17px;
  font-weight: 600;
}
.p-sub {
  font-size: 13px;
  color: var(--text-2);
}
.ellipsis {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.p-actions {
  display: flex;
  gap: 8px;
  margin-top: auto;
}
.grow {
  flex: 1 1 auto;
}
.round {
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  border-radius: 50%;
  background: var(--fill);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text);
  transition: background 0.15s var(--ease), color 0.15s;
}
.round:hover {
  background: var(--btn-2);
}
.round.danger:hover {
  background: var(--danger-bg);
  color: var(--danger);
}
.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 12px;
  padding: 28px;
  border-radius: var(--r-xl);
}
.empty p {
  max-width: 380px;
}
.empty-icon {
  width: 48px;
  height: 48px;
  border-radius: 24px;
  background: var(--fill);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-2);
}
.save-form {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.field-label {
  margin-top: 8px;
  font-size: 13px;
  font-weight: 600;
  color: var(--text);
}
.field {
  height: 44px;
  padding: 0 14px;
  border-radius: 12px;
  border: 1px solid var(--input-border);
  background: var(--surface);
  color: var(--text);
  font-size: 15px;
}
.field:focus {
  outline: 2px solid var(--violet);
  outline-offset: 0;
  border-color: transparent;
}
.list-enter-active,
.list-leave-active {
  transition: opacity 0.25s var(--ease), transform 0.3s var(--spring);
}
.list-enter-from,
.list-leave-to {
  opacity: 0;
  transform: scale(0.96);
}
.changes {
  max-height: 260px;
  margin: 12px 0 0;
  padding: 0;
  overflow-y: auto;
  list-style: none;
  font-size: 13px;
}
.changes li {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding: 8px 0;
  border-top: 1px solid var(--line);
}
.change-values {
  text-align: right;
}
.change-values s {
  color: var(--text-3);
}
</style>
