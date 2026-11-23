<template>
  <!-- Souris seule -->
  <svg v-if="kind === 'mouse'" class="art" viewBox="0 0 96 96" aria-hidden="true">
    <defs><linearGradient :id="gid" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7c5cf0" /><stop offset="1" stop-color="#e26d8f" /></linearGradient></defs>
    <rect x="30" y="14" width="36" height="62" rx="18" class="body" />
    <path d="M30 40 H66 M48 14 V40" class="line" />
    <rect x="45" y="22" width="6" height="11" rx="3" :fill="`url(#${gid})`" />
    <path d="M28 46 v8" class="line side" />
  </svg>

  <!-- Récepteur USB -->
  <svg v-else-if="kind === 'dongle'" class="art" viewBox="0 0 96 96" aria-hidden="true">
    <defs><linearGradient :id="gid" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7c5cf0" /><stop offset="1" stop-color="#e26d8f" /></linearGradient></defs>
    <rect x="37" y="18" width="22" height="22" rx="2" class="metal" />
    <rect x="42" y="24" width="4" height="4" rx="1" class="hole" />
    <rect x="50" y="24" width="4" height="4" rx="1" class="hole" />
    <rect x="32" y="38" width="32" height="40" rx="8" class="body" />
    <circle cx="48" cy="66" r="3.5" :fill="`url(#${gid})`" />
    <circle cx="48" cy="66" r="7" :fill="`url(#${gid})`" opacity="0.18" />
  </svg>

  <!-- Souris branchée en câble à l'ordinateur -->
  <svg v-else-if="kind === 'cable'" class="art scene" viewBox="0 0 240 120" aria-hidden="true">
    <defs><linearGradient :id="gid" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7c5cf0" /><stop offset="1" stop-color="#e26d8f" /></linearGradient></defs>
    <rect x="22" y="50" width="34" height="56" rx="17" class="body" />
    <path d="M22 74 H56 M39 50 V74" class="line" />
    <path d="M39 44 V24 Q39 14 49 14 H92 Q102 14 102 24 V88 Q102 98 112 98 H124" class="wire" :stroke="`url(#${gid})`" />
    <rect x="35" y="38" width="8" height="12" rx="2" :fill="`url(#${gid})`" />
    <rect x="124" y="93" width="12" height="10" rx="2" :fill="`url(#${gid})`" />
    <rect x="136" y="26" width="92" height="62" rx="8" class="screen" />
    <rect x="128" y="90" width="108" height="10" rx="4" class="body" />
    <circle cx="182" cy="34" r="2" class="hole" />
  </svg>

  <!-- Récepteur branché directement sur l'ordinateur -->
  <svg v-else-if="kind === 'receiver'" class="art scene" viewBox="0 0 240 120" aria-hidden="true">
    <defs><linearGradient :id="gid" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7c5cf0" /><stop offset="1" stop-color="#e26d8f" /></linearGradient></defs>
    <g class="slide">
      <rect x="44" y="56" width="18" height="16" rx="2" class="metal" />
      <rect x="16" y="52" width="30" height="24" rx="6" class="body" />
      <circle cx="26" cy="64" r="2.5" :fill="`url(#${gid})`" />
    </g>
    <path d="M78 64 H104" class="wire" :stroke="`url(#${gid})`" />
    <path d="M98 57 L106 64 L98 71" class="wire" :stroke="`url(#${gid})`" fill="none" />
    <rect x="124" y="12" width="70" height="98" rx="8" class="screen" />
    <path d="M136 26 H182 M136 36 H182" class="line" />
    <rect x="114" y="58" width="12" height="12" rx="2" :fill="`url(#${gid})`" />
    <circle cx="159" cy="78" r="11" class="line power" />
    <path d="M159 70 V78" class="line power" />
  </svg>

  <!-- Souris + récepteur (vue d'ensemble) -->
  <svg v-else class="art scene" viewBox="0 0 240 120" aria-hidden="true">
    <defs><linearGradient :id="gid" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7c5cf0" /><stop offset="1" stop-color="#e26d8f" /></linearGradient></defs>
    <rect x="66" y="22" width="40" height="72" rx="20" class="body" />
    <path d="M66 52 H106 M86 22 V52" class="line" />
    <rect x="83" y="30" width="6" height="12" rx="3" :fill="`url(#${gid})`" />
    <path d="M118 58 q8 -8 16 0 M114 52 q12 -14 24 0" class="line" />
    <rect x="152" y="40" width="16" height="14" rx="2" class="metal" />
    <rect x="148" y="52" width="24" height="32" rx="6" class="body" />
    <circle cx="160" cy="74" r="2.5" :fill="`url(#${gid})`" />
  </svg>
</template>

<script setup>
import { useId } from "vue";

/** Illustrations de la mise à jour : mouse | dongle | cable | receiver | pair */
defineProps({ kind: { type: String, default: "pair" } });
const gid = `fwg-${useId()}`;
</script>

<style scoped>
.art {
  display: block;
  width: 100%;
  height: 100%;
}
.body {
  fill: var(--surface);
  stroke: var(--text-2);
  stroke-width: 2;
}
.screen {
  fill: var(--fill);
  stroke: var(--text-2);
  stroke-width: 2;
}
.metal {
  fill: var(--fill);
  stroke: var(--text-2);
  stroke-width: 2;
}
.hole {
  fill: var(--text-2);
}
.line {
  fill: none;
  stroke: var(--text-2);
  stroke-width: 2;
  stroke-linecap: round;
}
.line.side {
  stroke-width: 3;
}
.wire {
  fill: none;
  stroke-width: 3;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.power {
  stroke: var(--text-2);
  opacity: 0.6;
}
.slide {
  animation: plug 2.4s var(--ease) infinite;
}
@keyframes plug {
  0%,
  15% {
    transform: translateX(0);
  }
  55%,
  85% {
    transform: translateX(52px);
  }
  100% {
    transform: translateX(0);
  }
}
@media (prefers-reduced-motion: reduce) {
  .slide {
    animation: none;
    transform: translateX(52px);
  }
}
</style>
