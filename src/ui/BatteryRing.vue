<template>
  <svg role="img" :aria-label="label" :width="size" :height="size" viewBox="0 0 64 64" class="ring">
    <defs>
      <linearGradient :id="gid" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" :stop-color="low ? '#D9577F' : '#2BB673'" />
        <stop offset="1" :stop-color="low ? '#F4A261' : '#8BD45A'" />
      </linearGradient>
    </defs>
    <circle cx="32" cy="32" r="26" fill="none" class="track" stroke-width="6" />
    <circle
      v-if="level != null"
      class="arc"
      cx="32"
      cy="32"
      r="26"
      fill="none"
      :stroke="`url(#${gid})`"
      stroke-width="6"
      stroke-linecap="round"
      :stroke-dasharray="`${dash} ${CIRC}`"
      transform="rotate(-90 32 32)"
    />
    <path v-if="charging" d="M34 18 24 34h7l-2 12 10-16h-7z" fill="currentColor" class="bolt" />
  </svg>
</template>

<script setup>
import { computed, useId } from "vue";

const CIRC = 2 * Math.PI * 26;
const props = defineProps({
  level: { type: Number, default: null },
  charging: Boolean,
  size: { type: Number, default: 64 },
  label: String,
});
const gid = `bat-${useId()}`;
const low = computed(() => props.level != null && props.level <= 20 && !props.charging);
const dash = computed(() => (Math.max(0, Math.min(100, props.level ?? 0)) / 100) * CIRC);
</script>

<style scoped>
.ring {
  flex-shrink: 0;
  color: var(--green);
}
.track {
  stroke: var(--line-strong);
}
.arc {
  transition: stroke-dasharray 0.8s var(--ease);
}
</style>
