<template>
  <svg class="mouse" viewBox="0 0 200 300" :role="label ? 'img' : undefined" :aria-label="label" :aria-hidden="label ? undefined : 'true'">
    <defs>
      <pattern :id="`mesh-${uid}`" width="16" height="14" patternUnits="userSpaceOnUse">
        <ellipse cx="8" cy="7" rx="5" ry="4.2" fill="#000" :fill-opacity="light ? 0.16 : 0.38" />
      </pattern>
      <clipPath :id="`palm-${uid}`">
        <path d="M30 132 Q100 150 170 132 L176 170 C180 240 150 292 100 292 C50 292 20 240 24 170 Z" />
      </clipPath>
      <radialGradient :id="`sheen-${uid}`" cx="0.3" cy="0.12" r="0.75">
        <stop offset="0" stop-color="#fff" stop-opacity="0.28" />
        <stop offset="1" stop-color="#fff" stop-opacity="0" />
      </radialGradient>
    </defs>

    <!-- Boutons latéraux -->
    <rect v-if="has('forward')" x="17" y="132" width="9" height="28" rx="3" :fill="side" />
    <rect v-if="has('back')" x="17" y="166" width="9" height="28" rx="3" :fill="side" />

    <!-- Coque -->
    <path
      class="shell"
      d="M100 8 C60 8 34 20 30 60 L24 170 C20 240 50 292 100 292 C150 292 180 240 176 170 L170 60 C166 20 140 8 100 8 Z"
      :fill="shell"
      :stroke="light ? 'rgba(10,10,10,0.12)' : 'none'"
    />
    <rect width="200" height="300" :fill="`url(#mesh-${uid})`" :clip-path="`url(#palm-${uid})`" />
    <path d="M100 8 C60 8 34 20 30 60 L24 170 C20 240 50 292 100 292 C150 292 180 240 176 170 L170 60 C166 20 140 8 100 8 Z" :fill="`url(#sheen-${uid})`" />
    <path d="M100 8 C60 8 34 20 30 60 L28 100 C60 90 80 60 100 50 Z" fill="#fff" fill-opacity="0.14" />

    <!-- Séparations des clics -->
    <path d="M100 10 L100 128" stroke="#000" :stroke-opacity="light ? 0.18 : 0.35" stroke-width="2" />
    <path d="M30 124 Q100 144 170 124" stroke="#000" :stroke-opacity="light ? 0.15 : 0.3" stroke-width="2" fill="none" />

    <!-- Molette et bouton DPI -->
    <rect x="91" y="38" width="18" height="46" rx="9" fill="#0A0A0A" />
    <rect x="95" y="44" width="10" height="34" rx="5" fill="#3A3A3C" />
    <path d="M97 50h6M97 56h6M97 62h6M97 68h6M97 74h6" stroke="#55555c" stroke-width="1.4" stroke-linecap="round" />
    <rect v-if="has('dpi')" x="94" y="94" width="12" height="18" rx="4" fill="#0A0A0A" />

    <!-- Voyant -->
    <rect v-if="ledColor" x="92" y="270" width="16" height="3" rx="1.5" :fill="ledColor" class="led" />
  </svg>
</template>

<script setup>
import { computed, useId } from "vue";

const props = defineProps({
  roles: { type: Array, default: () => ["left", "right", "middle", "back", "forward"] },
  shell: { type: String, default: "#1C1C21" },
  side: { type: String, default: "#3A3A42" },
  ledColor: { type: String, default: null },
  label: String,
});
const uid = useId();
const has = (role) => props.roles.includes(role);

/** Coque claire : motifs et séparations atténués. */
const light = computed(() => {
  const hex = props.shell.replace("#", "");
  if (hex.length !== 6) return false;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return 0.299 * r + 0.587 * g + 0.114 * b > 170;
});
</script>

<script>
/** Position des boutons dans le viewBox 200 × 300 (utilisée par le schéma). */
export const MOUSE_HOTSPOTS = {
  left: { x: 65, y: 72 },
  right: { x: 135, y: 72 },
  middle: { x: 100, y: 58 },
  dpi: { x: 100, y: 103 },
  forward: { x: 21.5, y: 146 },
  back: { x: 21.5, y: 180 },
};
</script>

<style scoped>
.mouse {
  width: 100%;
  height: auto;
  overflow: visible;
}
.shell {
  filter: drop-shadow(0 18px 28px rgba(10, 10, 20, 0.22));
}
.led {
  filter: drop-shadow(0 0 4px currentColor);
}
</style>
