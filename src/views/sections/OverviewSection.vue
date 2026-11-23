<template>
  <div class="page">
    <header class="page-head">
      <div>
        <p class="page-eyebrow">{{ greeting }}</p>
        <h1 class="page-title">{{ t("nav.overview") }}</h1>
      </div>
      <span class="status-pill">
        <span class="status-dot" :class="{ idle: info.virtual }" aria-hidden="true" />
        {{ info.virtual ? t("status.demo") : t("status.connected") }}
      </span>
    </header>

    <section class="hero card" :aria-label="t('overview.device')">
      <div class="hero-visual">
        <DeviceVisual :label="info.name" :led-color="ledColor" />
      </div>
      <div class="hero-body">
        <div>
          <h2 class="hero-name">{{ info.name }}</h2>
          <p class="hero-sub">{{ heroSub }}</p>
        </div>

        <div v-if="caps.battery" class="battery">
          <BatteryRing :level="battery?.level ?? null" :charging="battery?.charging" :label="batteryLabel" />
          <div class="battery-text">
            <span class="battery-pct tabular">{{ battery ? `${battery.level} %` : "—" }}</span>
            <span class="muted">{{ batteryState }}</span>
          </div>
        </div>
        <div v-else-if="info.wired" class="battery">
          <span class="plug" aria-hidden="true"><Cable :size="24" /></span>
          <span class="muted">{{ t("overview.wiredPower") }}</span>
        </div>

        <div class="hero-actions">
          <UiButton v-if="hasSection('buttons')" size="lg" :to="{ name: 'buttons' }">{{ t("overview.configureButtons") }}</UiButton>
          <UiButton v-if="hasSection('performance')" size="lg" variant="secondary" :to="{ name: 'performance' }">
            {{ t("nav.performance") }}
          </UiButton>
        </div>
      </div>
    </section>

    <section v-if="tiles.length" class="tiles" :aria-label="t('overview.current')">
      <RouterLink v-for="tile in tiles" :key="tile.key" class="tile card" :to="tile.to">
        <ColorChip :icon="tile.icon" :color="tile.color" :size="36" />
        <span class="tile-label">{{ tile.label }}</span>
        <span class="tile-value tabular">{{ tile.value }}</span>
      </RouterLink>
    </section>

    <section v-if="firmware.length || caps.firmwareUpdate" class="card" :aria-label="t('overview.software')">
      <div v-for="row in firmware" :key="row.id" class="list-row">
        <span class="fw-label">
          <span class="fw-art" aria-hidden="true"><FirmwareArt :kind="row.id === 'dongle' ? 'dongle' : 'mouse'" /></span>
          {{ row.label }}
        </span>
        <span class="fw-right">
          <button v-if="row.outdated" type="button" class="fw-new" @click="openFirmwareUpdate(row.id)">
            <ChevronsUp :size="13" :stroke-width="2.6" aria-hidden="true" /> {{ t("fw.newVersion", { v: row.latest }) }}
          </button>
          <span v-else-if="row.upToDate" class="fw-ok"><Check :size="13" :stroke-width="3" aria-hidden="true" /> {{ t("fw.upToDate") }}</span>
          <span class="row-value tabular">{{ row.value }}</span>
        </span>
      </div>
      <div v-if="caps.firmwareUpdate" class="list-row">
        <div class="row-text">
          <span class="row-label">{{ t("fw.title") }}</span>
          <span class="row-hint">{{ caps.firmwareUpdate.mode === "external" ? t("fw.rowHintExternal", { site: caps.firmwareUpdate.site }) : t("fw.rowHint") }}</span>
        </div>
        <UiButton size="sm" @click="openFirmwareUpdate()"><Download :size="14" aria-hidden="true" /> {{ t("fw.update") }}</UiButton>
      </div>
    </section>

    <p v-if="!info.virtual" class="note-center">{{ t("overview.bluetooth") }}</p>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { Activity, Cable, Check, ChevronsUp, Download, Crosshair, MousePointerClick, MoonStar, ScanLine } from "lucide-vue-next";
import UiButton from "@/ui/UiButton.vue";
import ColorChip from "@/ui/ColorChip.vue";
import BatteryRing from "@/ui/BatteryRing.vue";
import DeviceVisual from "@/ui/DeviceVisual.vue";
import { device } from "@/core/device/store.js";
import { finishLabel } from "@/core/finish.js";
import { firmwareTargets, openFirmwareUpdate } from "@/core/firmwareFlow.js";
import FirmwareArt from "@/ui/FirmwareArt.vue";
import { sections } from "@/router/sections.js";
import { fmt, t } from "@/i18n/index.js";
import { formatDuration, formatRate } from "./format.js";

const caps = computed(() => device.capabilities ?? {});
const cfg = computed(() => device.config ?? {});
const info = computed(() => device.info ?? {});
const battery = computed(() => device.status?.battery ?? null);

const hasSection = (name) => sections.some((s) => s.name === name && s.meta.visible(caps.value));

const greeting = computed(() => {
  const h = new Date().getHours();
  return t(h < 12 ? "overview.morning" : h < 18 ? "overview.afternoon" : "overview.evening");
});

const link = computed(() => (info.value.virtual ? t("status.demo") : info.value.wired ? t("status.wired") : t("status.wireless")));
const heroSub = computed(() => {
  const parts = [];
  if (finishLabel.value) parts.push(finishLabel.value);
  parts.push(link.value);
  return parts.join(" · ");
});

const ledColor = computed(() => {
  const d = cfg.value.dpi;
  return caps.value.dpi?.colors ? d?.stages?.[d.active]?.color ?? null : null;
});

const batteryLabel = computed(() => (battery.value ? t("overview.battery", { n: battery.value.level }) : t("overview.batteryUnknown")));
const batteryState = computed(() => {
  if (!battery.value) return t("overview.batteryUnknown");
  return battery.value.charging ? t("overview.charging") : t("overview.onBattery");
});

const tiles = computed(() => {
  const c = caps.value;
  const v = cfg.value;
  const list = [];
  if (c.pollingRates?.length && v.pollingRate) {
    list.push({ key: "poll", icon: Activity, color: "blue", label: t("overview.tilePolling"), value: formatRate(v.pollingRate), to: { name: "performance" } });
  }
  if (c.dpi && v.dpi) {
    const stage = v.dpi.stages?.[v.dpi.active];
    list.push({ key: "dpi", icon: Crosshair, color: "violet", label: t("overview.tileDpi"), value: stage ? `${fmt(stage.value)}` : "—", to: { name: "performance" } });
  }
  if (c.sleep && v.sleep != null) {
    list.push({ key: "sleep", icon: MoonStar, color: "pink", label: t("overview.tileSleep"), value: formatDuration(v.sleep), to: { name: "settings", hash: "#energy" } });
  } else if (c.lod?.length && v.lod != null) {
    const o = c.lod.find((x) => x.value === v.lod);
    list.push({ key: "lod", icon: ScanLine, color: "pink", label: t("overview.tileLod"), value: o?.label ?? String(v.lod), to: { name: "performance" } });
  }
  if (c.debounce && v.debounce != null) {
    list.push({ key: "deb", icon: MousePointerClick, color: "orange", label: t("overview.tileDebounce"), value: `${v.debounce} ms`, to: { name: "settings", hash: "#clicks" } });
  }
  return list;
});

const firmware = computed(() => {
  const fw = info.value.firmware ?? {};
  const status = Object.fromEntries(firmwareTargets.value.map((tg) => [tg.id, tg]));
  const rows = [];
  if (fw.device) rows.push({ id: "device", label: t("overview.firmwareDevice"), value: fw.device, ...pick(status.device) });
  if (fw.dongle && !info.value.wired) rows.push({ id: "dongle", label: t("overview.firmwareDongle"), value: fw.dongle, ...pick(status.dongle) });
  return rows;
});
const pick = (tg) => ({ outdated: !!tg?.outdated, upToDate: !!tg?.upToDate, latest: tg?.latest ?? null });
</script>

<style scoped>
.page {
  gap: 24px;
}
.hero {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 48px;
  padding: 40px;
  border-radius: var(--r-hero);
}
.hero-visual {
  flex: 0 0 auto;
  width: 260px;
  height: 320px;
  border-radius: var(--r-xl);
  background: radial-gradient(circle at 50% 42%, rgba(244, 162, 97, 0.35), rgba(226, 109, 143, 0.18) 45%, rgba(91, 141, 239, 0.14) 75%), var(--glass-bg);
  border: 1px solid var(--glass-border);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 25px 40px;
}
.hero-visual :deep(svg.mouse),
.hero-visual :deep(img) {
  width: auto;
  height: 100%;
  max-width: 100%;
}
.hero-body {
  flex: 1 1 320px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-width: 0;
}
.hero-name {
  font-size: 48px;
  font-weight: 700;
  letter-spacing: -0.035em;
  line-height: 1.1;
  overflow-wrap: anywhere;
}
.hero-sub {
  margin-top: 8px;
  font-size: 17px;
  color: var(--text-2);
}
.battery {
  display: flex;
  align-items: center;
  gap: 16px;
}
.battery-text {
  display: flex;
  flex-direction: column;
}
.battery-pct {
  font-size: 28px;
  font-weight: 700;
  letter-spacing: -0.02em;
}
.plug {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: var(--fill);
  color: var(--text-2);
}
.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.tiles {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}
.tile {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 20px;
  color: var(--text);
  text-decoration: none;
  transition: box-shadow 0.2s var(--ease), transform 0.2s var(--ease);
}
.tile:hover {
  box-shadow: 0 4px 18px rgba(0, 0, 0, 0.08);
  transform: translateY(-1px);
}
.tile-label {
  margin-top: 8px;
  font-size: 13px;
  color: var(--text-2);
}
.tile-value {
  font-size: 24px;
  font-weight: 700;
  letter-spacing: -0.02em;
}
.note-center {
  font-size: 12px;
  color: var(--text-2);
  text-align: center;
}

@media (max-width: 700px) {
  .hero {
    padding: 24px;
    gap: 24px;
    justify-content: center;
  }
  .hero-visual {
    width: 100%;
    height: 240px;
  }
  .hero-name {
    font-size: 34px;
  }
  .tiles {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }
  .tile {
    padding: 16px;
  }
  .tile-value {
    font-size: 20px;
  }
}
.fw-label {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}
.fw-art {
  width: 30px;
  height: 30px;
  flex-shrink: 0;
  border-radius: 9px;
  background: var(--fill);
}
.fw-right {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  justify-content: flex-end;
}
.fw-new {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-height: 26px;
  padding: 0 10px;
  border-radius: var(--r-pill);
  font-size: 12px;
  font-weight: 600;
  color: #fff;
  background: linear-gradient(90deg, #7c5cf0, #e26d8f);
}
.fw-new:hover {
  filter: brightness(1.08);
}
.fw-ok {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  font-weight: 600;
  color: var(--success);
}
</style>
