<template>
  <div class="welcome">
    <nav class="topbar">
      <div class="brand">
        <span class="brand-mark"><MousePointer2 :size="15" :stroke-width="2.5" /></span>
        {{ t("app.name") }}
      </div>
      <div class="prefs">
        <UiSegmented class="lang" small :model-value="locale" :options="LOCALES" :label="t('general.language')" @update:model-value="setLocale" />
      </div>
    </nav>

    <main class="hero">
      <div class="copy">
        <p class="eyebrow">{{ t("welcome.eyebrow") }}</p>
        <h1 class="headline">
          {{ t("welcome.title1") }}<br />
          <span class="gradient">{{ t("welcome.title2") }}</span>
        </h1>
        <p class="subtitle">{{ t("welcome.subtitle") }}</p>

        <div v-if="!isWebHidSupported" class="notice">
          <TriangleAlert :size="18" />
          <span>{{ t("welcome.unsupported") }}</span>
        </div>

        <div class="cta">
          <UiButton size="lg" :loading="busy" :disabled="!isWebHidSupported || busy" @click="connect(false)">
            {{ busy ? t("welcome.connecting") : t("welcome.connect") }}
          </UiButton>
          <UiButton size="lg" variant="secondary" :disabled="busy" @click="demo">
            {{ t("welcome.demo") }}
          </UiButton>
        </div>

        <Transition name="fade">
          <p v-if="device.phase === 'error' && device.error" class="error" role="alert">
            <CircleAlert :size="16" /> {{ device.error }}
          </p>
        </Transition>

        <button v-if="isWebHidSupported" type="button" class="link" :disabled="busy" @click="connect(true)">
          {{ t("welcome.showAll") }}
        </button>
      </div>

      <div class="visual" aria-hidden="true">
        <div class="glow" />
        <MouseIllustration class="mouse" :roles="['left', 'right', 'middle', 'back', 'forward', 'dpi']" />
      </div>
    </main>

    <section class="features">
      <article v-for="f in features" :key="f.key" class="feature">
        <IconTile :icon="f.icon" :color="f.color" :size="36" />
        <h3>{{ t(`welcome.features.${f.key}.title`) }}</h3>
        <p>{{ t(`welcome.features.${f.key}.text`) }}</p>
      </article>
    </section>

    <section class="brands">
      <h2>{{ t("welcome.brands") }}</h2>
      <div class="brand-list">
        <div v-for="d in drivers" :key="d.id" class="brand-chip">
          <strong>{{ d.brand }}</strong>
          <span v-if="d.description">{{ d.description }}</span>
        </div>
      </div>
      <p class="brands-more">{{ t("welcome.brandsMore") }}</p>
    </section>

    <footer class="foot">
      <Lock :size="13" /> {{ t("welcome.privacy") }}
    </footer>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { CircleAlert, Gauge, Lock, MousePointer2, MousePointerClick, Radio, TriangleAlert, Zap } from "lucide-vue-next";
import UiButton from "@/ui/UiButton.vue";
import UiSegmented from "@/ui/UiSegmented.vue";
import IconTile from "@/ui/IconTile.vue";
import MouseIllustration from "@/ui/MouseIllustration.vue";
import { isWebHidSupported } from "@/core/hid/HidTransport.js";
import { device, requestDevice, startDemo } from "@/core/device/store.js";
import { listDrivers } from "@/core/device/registry.js";
import { LOCALES, locale, setLocale, t } from "@/i18n/index.js";

const busy = computed(() => device.phase === "connecting");
const drivers = listDrivers();

const features = [
  { key: "dpi", icon: Gauge, color: "accent" },
  { key: "polling", icon: Radio, color: "purple" },
  { key: "buttons", icon: MousePointerClick, color: "orange" },
  { key: "instant", icon: Zap, color: "green" },
];

async function connect(showAll) {
  try {
    await requestDevice({ showAll });
  } catch (err) {
    // NotFoundError = sélecteur fermé sans choix : pas une erreur à afficher
    if (err?.name !== "NotFoundError") {
      device.phase = "error";
      device.error = err?.message || String(err);
    }
  }
}

function demo() {
  startDemo();
}
</script>

<style scoped>
.welcome {
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
  overflow-x: hidden;
}

.topbar {
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 52px;
  padding: 0 max(16px, calc((100vw - 1080px) / 2));
  background: var(--glass);
  backdrop-filter: saturate(180%) blur(20px);
  -webkit-backdrop-filter: saturate(180%) blur(20px);
  border-bottom: 0.5px solid var(--separator);
}
.brand {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  font-size: 15px;
}
.brand-mark {
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  border-radius: 7px;
  background: var(--text);
  color: var(--bg);
}
.lang {
  width: 180px;
}

.hero {
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  align-items: center;
  gap: 48px;
  width: min(1080px, 100% - 32px);
  margin: 0 auto;
  padding: clamp(48px, 9vh, 110px) 0 56px;
}
.eyebrow {
  font-size: 17px;
  font-weight: 600;
  color: var(--orange);
  margin-bottom: 10px;
}
.headline {
  font-family: var(--font-display);
  font-size: clamp(44px, 7vw, 80px);
  line-height: 1.03;
  font-weight: 700;
  letter-spacing: -0.045em;
}
.gradient {
  background: linear-gradient(100deg, var(--accent) 0%, var(--purple) 55%, #ff375f 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.subtitle {
  margin-top: 22px;
  max-width: 520px;
  font-size: clamp(17px, 1.6vw, 21px);
  line-height: 1.45;
  color: var(--text-2);
  letter-spacing: -0.015em;
}
.cta {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 34px;
}
.notice,
.error {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin-top: 24px;
  max-width: 520px;
  padding: 12px 16px;
  border-radius: var(--radius);
  font-size: 14px;
}
.notice {
  background: color-mix(in srgb, var(--orange) 12%, transparent);
  color: var(--text);
}
.notice svg {
  color: var(--orange);
  flex-shrink: 0;
}
.error {
  align-items: center;
  background: color-mix(in srgb, var(--red) 10%, transparent);
  color: var(--red);
  margin-top: 18px;
}
.link {
  margin-top: 20px;
  font-size: 14px;
  color: var(--accent);
}
.link:hover {
  text-decoration: underline;
}

.visual {
  position: relative;
  display: grid;
  place-items: center;
}
.glow {
  position: absolute;
  width: 80%;
  aspect-ratio: 1;
  border-radius: 50%;
  background: radial-gradient(circle, color-mix(in srgb, var(--accent) 35%, transparent), transparent 65%);
  filter: blur(40px);
  animation: breathe 6s ease-in-out infinite;
}
.mouse {
  position: relative;
  width: min(300px, 70%);
  animation: float 7s ease-in-out infinite;
}
@keyframes float {
  50% {
    transform: translateY(-12px) rotate(-1.5deg);
  }
}
@keyframes breathe {
  50% {
    opacity: 0.6;
    transform: scale(0.92);
  }
}

.features {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  width: min(1080px, 100% - 32px);
  margin: 0 auto;
}
.feature {
  padding: 24px;
  border-radius: var(--radius-lg);
  background: var(--surface);
  box-shadow: var(--shadow-sm);
}
.feature h3 {
  margin-top: 16px;
  font-size: 17px;
  font-weight: 600;
  letter-spacing: -0.02em;
}
.feature p {
  margin-top: 4px;
  font-size: 14px;
  color: var(--text-2);
}

.brands {
  width: min(1080px, 100% - 32px);
  margin: 72px auto 0;
  text-align: center;
}
.brands h2 {
  font-family: var(--font-display);
  font-size: 28px;
  font-weight: 650;
  letter-spacing: -0.03em;
}
.brand-list {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
  margin-top: 20px;
}
.brand-chip {
  display: flex;
  align-items: baseline;
  gap: 8px;
  padding: 10px 18px;
  border-radius: 999px;
  background: var(--surface);
  box-shadow: var(--shadow-sm);
  font-size: 14px;
}
.brand-chip span {
  color: var(--text-2);
  font-size: 13px;
}
.brands-more {
  margin-top: 14px;
  font-size: 13px;
  color: var(--text-2);
}

.foot {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  margin-top: auto;
  padding: 64px 16px 28px;
  font-size: 12px;
  color: var(--text-3);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.25s;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

@media (max-width: 900px) {
  .hero {
    grid-template-columns: 1fr;
    text-align: center;
    gap: 24px;
    padding-top: 40px;
  }
  .visual {
    order: -1;
  }
  .mouse {
    width: 160px;
  }
  .subtitle,
  .notice,
  .error {
    margin-left: auto;
    margin-right: auto;
  }
  .cta {
    justify-content: center;
  }
  .features {
    grid-template-columns: repeat(2, 1fr);
  }
}
@media (max-width: 520px) {
  .features {
    grid-template-columns: 1fr;
  }
  .lang {
    width: 150px;
  }
  .cta :deep(.btn) {
    width: 100%;
  }
}
</style>
