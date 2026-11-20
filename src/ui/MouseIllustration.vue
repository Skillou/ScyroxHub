<template>
  <svg class="mouse" :class="{ interactive }" viewBox="0 0 220 340" role="img" :aria-label="label">
    <defs>
      <linearGradient :id="`body-${uid}`" x1="0" y1="0" x2="0.4" y2="1">
        <stop offset="0" class="stop-a" />
        <stop offset="1" class="stop-b" />
      </linearGradient>
      <radialGradient :id="`sheen-${uid}`" cx="0.35" cy="0.2" r="0.7">
        <stop offset="0" stop-color="#fff" stop-opacity="0.55" />
        <stop offset="1" stop-color="#fff" stop-opacity="0" />
      </radialGradient>
      <filter :id="`led-${uid}`" x="-50%" y="-200%" width="200%" height="500%">
        <feGaussianBlur stdDeviation="4" />
      </filter>
    </defs>

    <!-- Boutons latéraux (derrière le corps) -->
    <rect v-if="has('forward')" v-bind="zone('forward')" x="16" y="146" width="14" height="34" rx="6" />
    <rect v-if="has('back')" v-bind="zone('back')" x="16" y="186" width="14" height="34" rx="6" />

    <!-- Corps -->
    <path
      class="body"
      :fill="`url(#body-${uid})`"
      d="M110 14C166 14 194 64 194 140V226C194 292 156 328 110 328C64 328 26 292 26 226V140C26 64 54 14 110 14Z"
    />
    <path class="sheen" :fill="`url(#sheen-${uid})`" d="M110 14C166 14 194 64 194 140V226C194 292 156 328 110 328C64 328 26 292 26 226V140C26 64 54 14 110 14Z" />

    <!-- Clics -->
    <path v-bind="zone('left')" d="M108 17C60 19 30 64 29 131C54 125.5 81 123 108 123Z" />
    <path v-bind="zone('right')" d="M112 17C160 19 190 64 191 131C166 125.5 139 123 112 123Z" />
    <path class="seam" d="M110 16V123M29 131C80 121 140 121 191 131" />

    <!-- Molette & DPI -->
    <rect v-bind="zone('middle')" x="100" y="44" width="20" height="52" rx="10" />
    <path class="wheel-ridges" d="M104 56H116M104 64H116M104 72H116M104 80H116M104 88H116" />
    <rect v-if="has('dpi')" v-bind="zone('dpi')" x="102" y="104" width="16" height="11" rx="4" />

    <!-- LED / logo -->
    <rect x="92" y="284" width="36" height="4" rx="2" :fill="ledColor" :filter="`url(#led-${uid})`" opacity="0.9" />
    <rect x="96" y="285" width="28" height="2" rx="1" :fill="ledColor" />
  </svg>
</template>

<script setup>
import { useId } from "vue";

const props = defineProps({
  /** rôles affichés (left, right, middle, back, forward, dpi) */
  roles: { type: Array, default: () => ["left", "right", "middle", "back", "forward"] },
  active: String,
  hovered: String,
  interactive: Boolean,
  ledColor: { type: String, default: "var(--accent)" },
  label: { type: String, default: "Souris" },
});
const emit = defineEmits(["select", "hover"]);
const uid = useId();

const has = (role) => props.roles.includes(role);

function zone(role) {
  const enabled = props.interactive && has(role);
  return {
    class: ["zone", { active: props.active === role, hovered: props.hovered === role, enabled }],
    role: enabled ? "button" : undefined,
    tabindex: enabled ? 0 : undefined,
    "aria-label": enabled ? role : undefined,
    onClick: enabled ? () => emit("select", role) : undefined,
    onKeydown: enabled ? (e) => (e.key === "Enter" || e.key === " ") && emit("select", role) : undefined,
    onMouseenter: enabled ? () => emit("hover", role) : undefined,
    onMouseleave: enabled ? () => emit("hover", null) : undefined,
  };
}
</script>

<style scoped>
.mouse {
  width: 100%;
  height: auto;
  overflow: visible;
}
.stop-a {
  stop-color: var(--surface);
}
.stop-b {
  stop-color: var(--surface-3);
}
.body {
  stroke: var(--separator);
  stroke-width: 1;
  filter: drop-shadow(0 18px 30px rgba(0, 0, 0, 0.12));
}
.sheen {
  pointer-events: none;
  mix-blend-mode: soft-light;
}
.seam {
  fill: none;
  stroke: var(--separator);
  stroke-width: 1.5;
  pointer-events: none;
}
.wheel-ridges {
  stroke: color-mix(in srgb, var(--text) 18%, transparent);
  stroke-width: 1.5;
  stroke-linecap: round;
  pointer-events: none;
}
.zone {
  fill: transparent;
  stroke: transparent;
  stroke-width: 1.5;
  transition: fill 0.25s var(--ease), stroke 0.25s var(--ease);
  outline: none;
}
rect.zone {
  fill: var(--surface-2);
  stroke: var(--separator);
}
.enabled {
  cursor: pointer;
}
.zone.hovered,
.enabled:hover,
.enabled:focus-visible {
  fill: color-mix(in srgb, var(--accent) 18%, transparent);
  stroke: color-mix(in srgb, var(--accent) 50%, transparent);
}
.zone.active {
  fill: color-mix(in srgb, var(--accent) 32%, transparent);
  stroke: var(--accent);
}
</style>
