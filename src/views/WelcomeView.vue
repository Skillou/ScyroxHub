<template>
  <div class="welcome">
    <AppTopBar />

    <main class="content">
      <section class="hero">
        <div class="copy">
          <p class="eyebrow">{{ t("welcome.eyebrow") }}</p>
          <h1 class="headline">
            {{ t("welcome.title1") }}<br />
            <span class="gradient">{{ t("welcome.title2") }}</span>
          </h1>
          <p class="subtitle">{{ t("welcome.subtitle") }}</p>

          <p v-if="!isWebHidSupported" class="note warn notice" role="alert">
            <TriangleAlert :size="16" /> 
            <span class="notice-body">
              <span>{{ t("welcome.unsupported") }}</span>
              <button type="button" class="link report" @click="copyAddress"><ClipboardCopy :size="14" aria-hidden="true" /> {{ t("welcome.copyAddress") }}</button>
            </span>
          </p>

          <div class="cta">
            <UiButton size="lg" :loading="busy" :disabled="!isWebHidSupported || busy" @click="connect(false)">
              <Usb v-if="!busy" :size="18" aria-hidden="true" />
              {{ busy ? t("welcome.connecting") : t("welcome.connect") }}
            </UiButton>
            <UiButton size="lg" variant="secondary" :disabled="busy" @click="startDemo">
              <Sparkles :size="17" aria-hidden="true" /> {{ t("welcome.demo") }}
            </UiButton>
          </div>

          <Transition name="fade">
            <p v-if="device.phase === 'error' && device.error" class="note danger notice" role="alert">
              <CircleAlert :size="16" />
              <span class="notice-body">
                <span>{{ device.error }}</span>
                <button v-if="device.unknown" type="button" class="link report" @click="copyReport">
                  <ClipboardCopy :size="14" aria-hidden="true" /> {{ t("welcome.copyReport") }}
                </button>
              </span>
            </p>
          </Transition>

          <button v-if="isWebHidSupported" type="button" class="link" :disabled="busy" @click="connect(true)">
            {{ t("welcome.showAll") }}
          </button>
        </div>

        <div class="visual glass" aria-hidden="true">
          <div class="visual-glow" />
          <MouseIllustration class="mouse" :roles="['left', 'right', 'middle', 'back', 'forward', 'dpi']" shell="#B3122B" side="#C9A44C" />
        </div>
      </section>

      <section class="features" :aria-label="t('welcome.eyebrow')">
        <article v-for="f in features" :key="f.key" class="feature card">
          <ColorChip :icon="f.icon" :color="f.color" :size="36" />
          <h2 class="f-title">{{ t(`welcome.features.${f.key}.title`) }}</h2>
          <p class="muted">{{ t(`welcome.features.${f.key}.text`) }}</p>
        </article>
      </section>

      <section class="how card" aria-labelledby="how-title">
        <h2 id="how-title" class="how-title">{{ t("welcome.howTitle") }}</h2>
        <ol class="steps">
          <li v-for="(step, i) in tm('welcome.how')" :key="i" class="step">
            <span class="step-num" :style="{ background: chipGradient(ACCENT_ORDER[i]) }" aria-hidden="true">{{ i + 1 }}</span>
            <div>
              <strong>{{ step.title }}</strong>
              <p class="muted">{{ step.text }}</p>
            </div>
          </li>
        </ol>
      </section>

      <section class="brands" aria-labelledby="brands-title">
        <h2 id="brands-title" class="brands-title">{{ t("welcome.brands") }}</h2>
        <ul class="brand-list">
          <li v-for="d in drivers" :key="d.id" class="brand-chip glass">
            <strong>{{ d.brand }}</strong>
            <span v-if="d.description">{{ d.description }}</span>
          </li>
        </ul>
        <p class="muted small">{{ t("welcome.brandsMore") }}</p>
      </section>
    </main>

    <footer class="foot">
      <Lock :size="13" aria-hidden="true" /> {{ t("welcome.privacy") }}
    </footer>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { CircleAlert, ClipboardCopy, Crosshair, Gauge, Layers, Lock, MousePointerClick, Sparkles, TriangleAlert, Usb } from "lucide-vue-next";
import AppTopBar from "./shell/AppTopBar.vue";
import UiButton from "@/ui/UiButton.vue";
import ColorChip from "@/ui/ColorChip.vue";
import MouseIllustration from "@/ui/MouseIllustration.vue";
import { isWebHidSupported } from "@/core/hid/HidTransport.js";
import { device, diagnosticReport, requestDevice, startDemo } from "@/core/device/store.js";
import { toast } from "@/core/toast.js";
import { listDrivers } from "@/core/device/registry.js";
import { ACCENT_ORDER, chipGradient } from "@/core/palette.js";
import { t, tm } from "@/i18n/index.js";

const busy = computed(() => device.phase === "connecting");
const drivers = listDrivers();

const features = [
  { key: "dpi", icon: Crosshair, color: "blue" },
  { key: "polling", icon: Gauge, color: "violet" },
  { key: "buttons", icon: MousePointerClick, color: "pink" },
  { key: "profiles", icon: Layers, color: "orange" },
];

async function copy(text, done) {
  try {
    await navigator.clipboard.writeText(text);
    toast(done, { type: "success" });
  } catch {
    toast(t("errors.action"), { type: "error" });
  }
}
const copyReport = () => copy(diagnosticReport(), t("welcome.reportCopied"));
const copyAddress = () => copy(location.href, t("welcome.addressCopied"));

async function connect(showAll) {
  try {
    await requestDevice({ showAll });
  } catch (err) {
    // NotFoundError = sélecteur fermé sans choix : pas une erreur à afficher
    if (err?.name === "NotFoundError") return;
    device.phase = "error";
    device.error = err?.name === "SecurityError" || err?.name === "NotAllowedError" ? t("errors.denied") : err?.message || String(err);
  }
}
</script>

<style scoped>
.welcome {
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
}
.content {
  width: min(1100px, 100% - 32px);
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 28px;
  padding-bottom: 24px;
}
.hero {
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  align-items: center;
  gap: 48px;
  padding: clamp(32px, 7vh, 88px) 0 24px;
}
.eyebrow {
  font-size: 15px;
  font-weight: 600;
  color: var(--violet);
  margin-bottom: 12px;
}
.headline {
  font-size: clamp(44px, 6.6vw, 80px);
  line-height: 1.02;
  font-weight: 700;
  letter-spacing: -0.045em;
}
.gradient {
  background: linear-gradient(90deg, #4f7cf0, #7c5cf0 45%, #d9577f 75%, #e0703f);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.subtitle {
  margin-top: 20px;
  max-width: 520px;
  font-size: clamp(16px, 1.5vw, 19px);
  line-height: 1.5;
  color: var(--text-2);
}
.cta {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 32px;
}
.notice {
  margin-top: 20px;
  max-width: 520px;
}
.notice-body {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
}
.link.report {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin: 0;
  color: inherit;
  font-weight: 600;
}
.link {
  margin-top: 18px;
  font-size: 13px;
  color: var(--text-2);
  text-decoration: underline;
  text-underline-offset: 3px;
}
.link:hover {
  color: var(--text);
}

.visual {
  position: relative;
  aspect-ratio: 4 / 5;
  max-height: 480px;
  justify-self: center;
  width: 100%;
  max-width: 380px;
  border-radius: var(--r-hero);
  display: grid;
  place-items: center;
  overflow: hidden;
}
.visual-glow {
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at 50% 42%, rgba(244, 162, 97, 0.45), rgba(226, 109, 143, 0.22) 42%, rgba(91, 141, 239, 0.16) 72%, transparent);
  animation: breathe 7s ease-in-out infinite;
}
.mouse {
  position: relative;
  width: 52%;
  animation: float 7s ease-in-out infinite;
}
@keyframes float {
  50% {
    transform: translateY(-10px) rotate(-1.5deg);
  }
}
@keyframes breathe {
  50% {
    opacity: 0.7;
    transform: scale(0.94);
  }
}

.features {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}
.feature {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 20px;
}
.f-title {
  margin-top: 12px;
  font-size: 17px;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.how {
  padding: 28px;
  border-radius: var(--r-xl);
}
.how-title {
  font-size: 22px;
  font-weight: 700;
  letter-spacing: -0.02em;
}
.steps {
  list-style: none;
  padding: 0;
  margin-top: 18px;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
}
.step {
  display: flex;
  gap: 14px;
  align-items: flex-start;
}
.step strong {
  font-size: 15px;
}
.step-num {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  color: #fff;
  font-weight: 700;
}

.brands {
  text-align: center;
  padding-top: 20px;
}
.brands-title {
  font-size: 22px;
  font-weight: 700;
  letter-spacing: -0.02em;
}
.brand-list {
  list-style: none;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
  margin: 16px 0 12px;
}
.brand-chip {
  display: flex;
  align-items: baseline;
  gap: 8px;
  padding: 10px 18px;
  border-radius: var(--r-pill);
}
.brand-chip span {
  color: var(--text-2);
  font-size: 13px;
}
.small {
  font-size: 13px;
}
.foot {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  margin-top: auto;
  padding: 40px 16px 28px;
  font-size: 12px;
  color: var(--text-2);
}

@media (max-width: 900px) {
  .hero {
    grid-template-columns: 1fr;
    text-align: center;
    gap: 28px;
    padding-top: 24px;
  }
  .visual {
    order: -1;
    max-width: 260px;
    aspect-ratio: 1;
  }
  .mouse {
    width: 42%;
  }
  .subtitle,
  .notice {
    margin-left: auto;
    margin-right: auto;
  }
  .cta {
    justify-content: center;
  }
  .features {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .steps {
    grid-template-columns: 1fr;
  }
}
@media (max-width: 520px) {
  .features {
    grid-template-columns: 1fr;
  }
  .cta :deep(.btn) {
    width: 100%;
  }
}
</style>
