<template>
  <UiSheet :open="flow.open" :title="t('fw.title')" width="540px" :closable="flow.step !== 'flashing'" @close="close">
    <!-- Étapes -->
    <ol class="steps" :aria-label="t('fw.title')">
      <li v-for="(s, i) in stepLabels" :key="s" :class="{ done: i < stepIndex, current: i === stepIndex }">
        <span class="step-dot" aria-hidden="true">
          <Check v-if="i < stepIndex" :size="12" :stroke-width="3" />
          <template v-else>{{ i + 1 }}</template>
        </span>
        <span>{{ s }}</span>
      </li>
    </ol>

    <!-- 1a. Que mettre à jour ? -->
    <template v-if="flow.step === 'target'">
      <p class="lead">{{ t("fw.chooseIntro") }}</p>
      <div class="targets">
        <button v-for="tg in flow.targets" :key="tg.id" type="button" class="target" :class="{ outdated: tg.outdated }" @click="chooseTarget(tg.id)">
          <span class="target-art">
            <FirmwareArt :kind="tg.id === 'dongle' ? 'dongle' : 'mouse'" />
            <span v-if="tg.outdated" class="up-badge" :title="t('fw.available')"><ChevronsUp :size="16" :stroke-width="2.6" /></span>
          </span>
          <span class="target-name">{{ t(`fw.t.${tg.id}.name`) }}</span>
          <span class="target-hint">{{ t(`fw.t.${tg.id}.hint`) }}</span>
          <span class="target-ver tabular">{{ t("fw.current") }} · <strong>{{ tg.current ?? "—" }}</strong></span>
          <span class="target-state" :class="tg.outdated ? 'new' : tg.upToDate ? 'ok' : ''">
            {{ tg.outdated ? t("fw.newVersion", { v: tg.latest }) : tg.upToDate ? t("fw.upToDate") : t("fw.latestUnknown") }}
          </span>
        </button>
      </div>
      <p class="muted small">{{ t("fw.chooseHint") }}</p>
    </template>

    <!-- 1b. Préparation -->
    <template v-else-if="flow.step === 'checklist'">
      <div class="prep">
        <div class="prep-art">
          <FirmwareArt :kind="targetId === 'dongle' ? 'receiver' : 'cable'" />
        </div>
        <div class="versions">
          <div>
            <span class="v-label">{{ t(`fw.t.${targetId}.name`) }} · {{ t("fw.current") }}</span>
            <span class="v-value tabular">{{ flow.before[targetId] ?? t("common.unknown") }}</span>
          </div>
          <div v-if="flow.target?.latest">
            <span class="v-label">{{ t("fw.latest") }}</span>
            <span class="v-value tabular" :class="{ fresh: flow.target.outdated }">{{ flow.target.latest }}</span>
          </div>
        </div>
      </div>

      <p class="lead">{{ t("fw.checkIntro") }}</p>
      <ul class="checklist">
        <li v-for="c in checklist" :key="c.key">
          <label class="check-row" :class="{ auto: c.auto != null }">
            <input
              v-if="c.auto == null"
              v-model="flow.checks[c.key]"
              type="checkbox"
            />
            <span v-else class="auto-state" :class="c.auto ? 'ok' : 'ko'" aria-hidden="true">
              <Check v-if="c.auto" :size="14" :stroke-width="3" /><X v-else :size="14" :stroke-width="3" />
            </span>
            <span>
              <span class="c-title">{{ c.title }}</span>
              <span v-if="c.hint" class="c-hint">{{ c.hint }}</span>
            </span>
          </label>
        </li>
      </ul>
      <p class="note warn"><TriangleAlert :size="15" /> <span>{{ t(`fw.t.${targetId}.risk`) }}</span></p>
    </template>

    <!-- 2a. Passage à l'outil officiel -->
    <template v-else-if="flow.step === 'handoff'">
      <p class="lead">{{ t(flow.kind === "download" ? "fw.handoffIntroDownload" : "fw.handoffIntro", { site: flow.site }) }}</p>
      <ol class="howto">
        <li v-for="(line, i) in howto" :key="i">{{ line }}</li>
      </ol>
      <p v-if="flow.kind === 'download'" class="note info"><Monitor :size="15" /> <span>{{ t("fw.windowsOnly") }}</span></p>
      <p v-else class="note info"><Info :size="15" /> <span>{{ t("fw.whyExternal") }}</span></p>
    </template>

    <!-- 2b. Mise à jour en cours dans l'outil officiel -->
    <template v-else-if="flow.step === 'external'">
      <div class="live">
        <span class="orbit" aria-hidden="true"><span class="spinner big" /></span>
        <div>
          <p class="live-title">{{ t("fw.externalTitle", { site: flow.site }) }}</p>
          <p class="muted">{{ t("fw.externalBody") }}</p>
        </div>
      </div>
      <ol class="howto compact">
        <li v-for="(line, i) in howto" :key="i">{{ line }}</li>
      </ol>
      <ul class="events" aria-live="polite">
        <li :class="{ on: true }"><Check :size="14" :stroke-width="3" /> {{ t(`fw.t.${targetId}.released`) }}</li>
        <li :class="{ on: flow.unplugs > 0 }">
          <Check v-if="flow.unplugs" :size="14" :stroke-width="3" /><Circle v-else :size="14" />
          {{ t(`fw.t.${targetId}.restart`) }}<span v-if="flow.unplugs > 1" class="tabular"> × {{ flow.unplugs }}</span>
        </li>
        <li :class="{ on: flow.replugs > 0 && flow.replugs >= flow.unplugs }">
          <Check v-if="flow.replugs && flow.replugs >= flow.unplugs" :size="14" :stroke-width="3" /><Circle v-else :size="14" />
          {{ t(`fw.t.${targetId}.back`) }}
        </li>
      </ul>
      <p class="note warn"><TriangleAlert :size="15" /> <span>{{ t(`fw.t.${targetId}.dontUnplug`) }}</span></p>
    </template>

    <!-- 3a. Reconnexion -->
    <template v-else-if="flow.step === 'reconnect'">
      <p class="lead">{{ t("fw.reconnectBody") }}</p>
      <p v-if="flow.error" class="note danger"><CircleAlert :size="15" /> <span>{{ flow.error }}</span></p>
    </template>

    <!-- 2c. Mise à jour simulée / intégrée -->
    <template v-else-if="flow.step === 'flashing'">
      <p class="flash-target"><span class="flash-art" aria-hidden="true"><FirmwareArt :kind="targetId === 'dongle' ? 'dongle' : 'mouse'" /></span>{{ t(`fw.t.${targetId}.name`) }}<span v-if="flow.target?.latest" class="tabular muted"> · {{ flow.before[targetId] }} → {{ flow.target.latest }}</span></p>
      <div class="progress-wrap">
        <div class="ring" :style="{ '--p': flow.progress }" role="progressbar" :aria-valuenow="flow.progress" aria-valuemin="0" aria-valuemax="100" :aria-label="t('fw.title')">
          <span class="ring-value tabular">{{ flow.progress }}<small>%</small></span>
        </div>
        <ul class="phases">
          <li v-for="p in phases" :key="p.id" :class="p.state">
            <span class="ph-icon" aria-hidden="true">
              <Check v-if="p.state === 'done'" :size="14" :stroke-width="3" />
              <span v-else-if="p.state === 'active'" class="spinner" />
              <Circle v-else :size="14" />
            </span>
            {{ p.label }}
          </li>
        </ul>
      </div>
      <p class="note warn"><TriangleAlert :size="15" /> <span>{{ t(`fw.t.${targetId}.dontUnplug`) }}</span></p>
    </template>

    <!-- 3b. Résultat -->
    <template v-else-if="flow.step === 'done'">
      <div class="result" :class="flow.result">
        <span class="result-icon" aria-hidden="true">
          <CircleCheck v-if="flow.result === 'updated'" :size="34" />
          <Info v-else-if="flow.result === 'same'" :size="34" />
          <CircleAlert v-else :size="34" />
        </span>
        <h3 class="result-title">{{ t(`fw.result.${flow.result}`) }}</h3>
        <p class="muted">{{ flow.result === "updated" ? t(`fw.t.${targetId}.updatedBody`) : t(`fw.result.${flow.result}Body`) }}</p>
      </div>
      <div v-if="flow.result !== 'failed'" class="compare">
        <div v-for="row in compareRows" :key="row.label" class="compare-row">
          <span>{{ row.label }}</span>
          <span class="tabular">
            <span class="muted">{{ row.before ?? "—" }}</span>
            <ArrowRight :size="14" class="arrow" />
            <strong :class="{ changed: row.before !== row.after }">{{ row.after ?? "—" }}</strong>
          </span>
        </div>
      </div>
    </template>

    <template #footer>
      <template v-if="flow.step === 'target'">
        <UiButton variant="secondary" @click="close">{{ t("common.cancel") }}</UiButton>
      </template>
      <template v-else-if="flow.step === 'checklist'">
        <UiButton v-if="flow.targets.length > 1" variant="secondary" @click="backToTargets">{{ t("fw.back") }}</UiButton>
        <UiButton v-else variant="secondary" @click="close">{{ t("common.cancel") }}</UiButton>
        <UiButton :disabled="!ready" @click="next">
          {{ flow.mode === "simulated" ? t("fw.start") : t("fw.continue") }}
        </UiButton>
      </template>
      <template v-else-if="flow.step === 'handoff'">
        <UiButton variant="secondary" @click="flow.step = 'checklist'">{{ t("fw.back") }}</UiButton>
        <UiButton @click="handOffToOfficialTool">
          <template v-if="flow.kind === 'download'"><Download :size="15" aria-hidden="true" /> {{ t("fw.download") }}</template>
          <template v-else><ExternalLink :size="15" aria-hidden="true" /> {{ t("fw.open", { site: flow.site }) }}</template>
        </UiButton>
      </template>
      <template v-else-if="flow.step === 'external'">
        <UiButton variant="secondary" @click="openOfficialTool">{{ flow.kind === "download" ? t("fw.redownload") : t("fw.reopen") }}</UiButton>
        <UiButton :loading="flow.reconnecting" @click="reconnectAfterUpdate()">{{ t("fw.finished") }}</UiButton>
      </template>
      <template v-else-if="flow.step === 'reconnect'">
        <UiButton variant="secondary" @click="close">{{ t("common.close") }}</UiButton>
        <UiButton :loading="flow.reconnecting" @click="reconnectAfterUpdate({ pick: true })">
          <Usb :size="15" aria-hidden="true" /> {{ t("fw.pick") }}
        </UiButton>
      </template>
      <template v-else-if="flow.step === 'done'">
        <UiButton v-if="flow.result === 'failed'" variant="secondary" @click="openFirmwareUpdate(targetId)">{{ t("fw.retry") }}</UiButton>
        <UiButton @click="close">{{ t("fw.close") }}</UiButton>
      </template>
    </template>
  </UiSheet>
</template>

<script setup>
import { computed, onBeforeUnmount, watch } from "vue";
import { ArrowRight, Check, ChevronsUp, Circle, CircleAlert, CircleCheck, Download, ExternalLink, Info, Monitor, TriangleAlert, Usb, X } from "lucide-vue-next";
import FirmwareArt from "@/ui/FirmwareArt.vue";
import UiSheet from "@/ui/UiSheet.vue";
import UiButton from "@/ui/UiButton.vue";
import { device } from "@/core/device/store.js";
import {
  backToTargets,
  chooseTarget,
  closeFirmwareUpdate,
  flow,
  handOffToOfficialTool,
  openFirmwareUpdate,
  openOfficialTool,
  reconnectAfterUpdate,
  startSimulatedUpdate,
} from "@/core/firmwareFlow.js";
import { t, tm } from "@/i18n/index.js";

const stepLabels = computed(() => [t("fw.stepPrepare"), t("fw.stepUpdate"), t("fw.stepCheck")]);
const targetId = computed(() => flow.target?.id ?? "device");
const howto = computed(() => tm(`fw.t.${targetId.value}.${flow.kind === "download" ? "howtoDownload" : "howto"}`) ?? []);
const stepIndex = computed(() => ({ target: 0, checklist: 0, handoff: 1, external: 1, flashing: 1, reconnect: 2, done: 3 })[flow.step] ?? 0);

const battery = computed(() => (device.capabilities?.battery ? device.status?.battery : null));
const checklist = computed(() => {
  const list = [];
  if (targetId.value === "dongle") {
    list.push({ key: "direct", title: t("fw.checkDongleDirect"), hint: t("fw.checkDongleDirectHint") });
    list.push({ key: "mouseOn", title: t("fw.checkMouseOn") });
  } else if (!flow.wired) {
    list.push({ key: "cable", title: t("fw.checkCable"), hint: t("fw.checkCableHint") });
  }
  if (battery.value && targetId.value === "device") {
    list.push({
      key: "battery",
      title: t("fw.checkBattery", { n: battery.value.level }),
      hint: battery.value.level < 30 && !battery.value.charging ? t("fw.checkBatteryLow") : null,
      auto: battery.value.level >= 30 || battery.value.charging,
    });
  }
  list.push({ key: "apps", title: t("fw.checkApps") });
  list.push({ key: "stay", title: t(`fw.t.${targetId.value}.stay`) });
  return list;
});
const ready = computed(() => checklist.value.every((c) => (c.auto != null ? c.auto : flow.checks[c.key])));

function next() {
  if (flow.mode === "simulated") startSimulatedUpdate();
  else flow.step = "handoff";
}
function close() {
  closeFirmwareUpdate();
}

const PHASES = ["prepare", "enter", "write", "verify", "reboot"];
const phaseLabel = (id) =>
  id === "write" ? `${t("fw.phase.write")} · ${flow.progress} %` : id === "reboot" ? t(`fw.t.${targetId.value}.reboot`) : t(`fw.phase.${id}`);
const phases = computed(() => {
  const current = PHASES.indexOf(flow.phase);
  return PHASES.map((id, i) => ({
    id,
    label: phaseLabel(id),
    state: i < current ? "done" : i === current ? "active" : "todo",
  }));
});

const compareRows = computed(() => {
  const rows = [{ id: "device", label: t("device.firmware"), before: flow.before.device, after: flow.after.device }];
  if (flow.before.dongle || flow.after.dongle) rows.push({ id: "dongle", label: t("device.firmwareDongle"), before: flow.before.dongle, after: flow.after.dongle });
  // La cible mise à jour en premier.
  return rows.sort((a, b) => (b.id === targetId.value) - (a.id === targetId.value));
});

// Quitter la page pendant l'écriture est bloqué (le navigateur demande confirmation).
function guard(e) {
  e.preventDefault();
  e.returnValue = "";
}
watch(
  () => flow.step === "flashing",
  (on) => (on ? window.addEventListener("beforeunload", guard) : window.removeEventListener("beforeunload", guard))
);
onBeforeUnmount(() => window.removeEventListener("beforeunload", guard));
</script>

<style scoped>
.steps {
  list-style: none;
  padding: 0;
  margin: 4px 0 18px;
  display: flex;
  gap: 6px;
}
.steps li {
  flex: 1 1 0;
  display: flex;
  align-items: center;
  gap: 8px;
  padding-top: 10px;
  border-top: 3px solid var(--line-strong);
  font-size: 12px;
  color: var(--text-2);
  transition: border-color 0.3s var(--ease);
}
.steps li.current {
  border-color: var(--violet);
  color: var(--text);
  font-weight: 600;
}
.steps li.done {
  border-color: var(--green);
}
.step-dot {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-size: 11px;
  font-weight: 700;
  background: var(--fill);
}
.current .step-dot {
  background: var(--violet);
  color: #fff;
}
.done .step-dot {
  background: var(--green);
  color: #fff;
}

.lead {
  color: var(--text);
  margin-bottom: 12px;
}
.versions {
  display: flex;
  gap: 10px;
  margin-bottom: 16px;
}
.versions > div {
  flex: 1 1 0;
  display: flex;
  flex-direction: column;
  padding: 12px 14px;
  border-radius: 14px;
  background: var(--fill);
}
.v-label {
  font-size: 12px;
}
.v-value {
  font-size: 20px;
  font-weight: 700;
  color: var(--text);
}
.checklist {
  list-style: none;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 14px;
}
.check-row {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  padding: 10px 12px;
  border-radius: 12px;
  background: var(--fill);
  cursor: pointer;
  color: var(--text);
}
.check-row.auto {
  cursor: default;
}
.check-row input {
  width: 18px;
  height: 18px;
  margin-top: 1px;
  accent-color: var(--violet);
  flex-shrink: 0;
}
.auto-state {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  color: #fff;
  flex-shrink: 0;
  margin-top: 1px;
}
.auto-state.ok {
  background: var(--green);
}
.auto-state.ko {
  background: var(--danger);
}
.c-title {
  display: block;
  font-weight: 500;
}
.c-hint {
  display: block;
  font-size: 12px;
  color: var(--text-2);
}
.note.info {
  background: rgba(79, 124, 240, 0.1);
  color: var(--text);
}
.howto {
  margin: 0 0 14px;
  padding-left: 20px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  color: var(--text);
}

.live {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  border-radius: 16px;
  background: var(--fill);
  margin-bottom: 12px;
}
.orbit {
  width: 52px;
  height: 52px;
  flex-shrink: 0;
  border-radius: 50%;
  display: grid;
  place-items: center;
  color: var(--violet);
  background: rgba(124, 92, 240, 0.12);
}
.spinner.big {
  width: 26px;
  height: 26px;
  border-width: 3px;
}
.live-title {
  font-weight: 600;
  color: var(--text);
}
.events {
  list-style: none;
  padding: 0;
  margin: 0 0 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.events li {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
}
.events li.on {
  color: var(--success);
  font-weight: 500;
}

.progress-wrap {
  display: flex;
  align-items: center;
  gap: 24px;
  margin-bottom: 14px;
}
.ring {
  --p: 0;
  width: 120px;
  height: 120px;
  flex-shrink: 0;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: conic-gradient(#5b8def, #8a6cf0 calc(var(--p) * 0.6%), #f4a261 calc(var(--p) * 1%), var(--line-strong) 0);
  transition: background 0.2s;
}
.ring-value {
  width: 96px;
  height: 96px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1px;
  background: var(--glass-strong);
  font-family: var(--font-display);
  font-size: 28px;
  font-weight: 700;
  color: var(--text);
}
.ring-value small {
  font-size: 14px;
  align-self: center;
  margin-top: 6px;
}
.phases {
  list-style: none;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 13px;
}
.phases li {
  display: flex;
  align-items: center;
  gap: 8px;
}
.phases .active {
  color: var(--text);
  font-weight: 600;
}
.phases .done {
  color: var(--success);
}
.ph-icon {
  width: 16px;
  display: grid;
  place-items: center;
}
.ph-icon .spinner {
  width: 12px;
  height: 12px;
}

.result {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 6px;
  margin-bottom: 16px;
}
.result-icon {
  color: var(--success);
}
.result.same .result-icon {
  color: var(--blue);
}
.result.failed .result-icon {
  color: var(--danger);
}
.result-title {
  font-size: 20px;
  font-weight: 700;
  color: var(--text);
}
.compare {
  border-radius: 14px;
  background: var(--fill);
}
.compare-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  color: var(--text);
}
.compare-row + .compare-row {
  border-top: 1px solid var(--line);
}
.compare-row > span:last-child {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.arrow {
  color: var(--text-2);
}
.changed {
  color: var(--success);
}

/* Choix de la cible */
.targets {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: 10px;
  margin-bottom: 12px;
}
.target {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 16px 14px 14px;
  border-radius: 18px;
  background: var(--fill);
  border: 2px solid transparent;
  color: var(--text);
  text-align: center;
  transition: border-color 0.2s var(--ease), transform 0.2s var(--spring), box-shadow 0.2s var(--ease);
}
.target:hover {
  transform: translateY(-2px);
  border-color: var(--violet);
  box-shadow: 0 10px 24px rgba(124, 92, 240, 0.14);
}
.target:focus-visible {
  outline: 2px solid var(--violet);
  outline-offset: 2px;
}
.target-art {
  position: relative;
  width: 84px;
  height: 84px;
  margin-bottom: 6px;
  border-radius: 22px;
  background: radial-gradient(closest-side, rgba(124, 92, 240, 0.16), transparent);
}
.up-badge {
  position: absolute;
  top: -2px;
  right: -6px;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  color: #fff;
  background: linear-gradient(135deg, #f4a261, #e26d8f);
  box-shadow: 0 4px 10px rgba(226, 109, 143, 0.4);
  animation: bob 1.8s var(--ease) infinite;
}
@keyframes bob {
  50% {
    transform: translateY(-3px);
  }
}
@media (prefers-reduced-motion: reduce) {
  .up-badge {
    animation: none;
  }
}
.target-name {
  font-weight: 700;
  font-size: 15px;
}
.target-hint {
  font-size: 12px;
  color: var(--text-2);
  margin-bottom: 8px;
}
.target-ver {
  font-size: 13px;
  color: var(--text-2);
}
.target-ver strong {
  color: var(--text);
}
.target-state {
  margin-top: 6px;
  font-size: 12px;
  font-weight: 600;
  padding: 3px 10px;
  border-radius: var(--r-pill);
  background: var(--surface);
  color: var(--text-2);
}
.target-state.ok {
  color: var(--success);
}
.target-state.new {
  color: #fff;
  background: linear-gradient(90deg, #7c5cf0, #e26d8f);
}
.small {
  font-size: 12px;
}

/* Préparation */
.prep {
  display: flex;
  gap: 14px;
  align-items: stretch;
  margin-bottom: 16px;
}
.prep-art {
  flex: 0 0 168px;
  padding: 8px;
  border-radius: 14px;
  background: var(--fill);
}
.prep .versions {
  flex: 1;
  flex-direction: column;
  margin-bottom: 0;
  gap: 8px;
}
.fresh {
  background: linear-gradient(90deg, #7c5cf0, #e26d8f);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.howto.compact {
  font-size: 13px;
  color: var(--text-2);
  gap: 4px;
}
.flash-target {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  color: var(--text);
  margin-bottom: 14px;
}
.flash-art {
  width: 32px;
  height: 32px;
}
@media (max-width: 520px) {
  .prep {
    flex-direction: column;
  }
  .prep-art {
    flex-basis: auto;
    height: 110px;
  }
  .prep .versions {
    flex-direction: row;
  }
}
</style>
