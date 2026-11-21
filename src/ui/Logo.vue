<template>
  <span class="logo">
    <svg aria-hidden="true" :width="size" :height="size" viewBox="0 0 32 32">
      <defs>
        <linearGradient :id="gid" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#5B8DEF" />
          <stop offset="0.55" stop-color="#8A6CF0" />
          <stop offset="1" stop-color="#F4A261" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="10" :fill="`url(#${gid})`" />
      <rect x="0.5" y="0.5" width="31" height="31" rx="9.5" fill="none" stroke="#fff" stroke-opacity="0.4" />
      <rect x="10" y="6.5" width="12" height="19" rx="6" fill="none" stroke="#fff" stroke-width="2" />
      <path d="M16 9.5v3.5" stroke="#fff" stroke-width="2" stroke-linecap="round" />
      <path d="M25.5 3.8l.8 1.8 1.8.8-1.8.8-.8 1.8-.8-1.8-1.8-.8 1.8-.8z" fill="#fff" />
    </svg>
    <span v-if="!compact" class="word"><b>Skiu</b><span class="grad">Mouse</span></span>
  </span>
</template>

<script setup>
import { useId } from "vue";

defineProps({ size: { type: Number, default: 32 }, compact: Boolean });
const gid = `logo-${useId()}`;
</script>

<style scoped>
.logo {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}
.word {
  font-family: var(--font-display);
  font-size: 18px;
  letter-spacing: -0.02em;
  line-height: 1;
  white-space: nowrap;
}
.word b {
  font-weight: 700;
}
.grad {
  font-weight: 600;
  background: linear-gradient(90deg, #3756c8, #6d3fd6 55%, #b8431a);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
:root[data-theme="dark"] .grad {
  background-image: linear-gradient(90deg, #8fb0ff, #b79cff 55%, #ffb27a);
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) .grad {
    background-image: linear-gradient(90deg, #8fb0ff, #b79cff 55%, #ffb27a);
  }
}
</style>
