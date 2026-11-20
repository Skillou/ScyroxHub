<template>
  <span class="battery" :class="{ low, charging }" :style="{ '--level': level + '%', '--h': height + 'px' }" :aria-label="`${level}%`">
    <span class="shell"><span class="fill" /></span>
    <span class="cap" />
    <Zap v-if="charging" class="bolt" :size="height - 2" :stroke-width="0" fill="currentColor" />
  </span>
</template>

<script setup>
import { computed } from "vue";
import { Zap } from "lucide-vue-next";

const props = defineProps({
  level: { type: Number, default: 0 },
  charging: Boolean,
  height: { type: Number, default: 12 },
});
const low = computed(() => props.level <= 20 && !props.charging);
</script>

<style scoped>
.battery {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 1px;
  color: var(--text);
}
.shell {
  position: relative;
  width: calc(var(--h) * 2.1);
  height: var(--h);
  border-radius: calc(var(--h) * 0.3);
  border: 1px solid color-mix(in srgb, currentColor 40%, transparent);
  padding: 1.5px;
}
.fill {
  display: block;
  height: 100%;
  width: var(--level);
  border-radius: calc(var(--h) * 0.18);
  background: currentColor;
  transition: width 0.5s var(--ease);
}
.cap {
  width: 1.5px;
  height: calc(var(--h) * 0.38);
  border-radius: 0 1px 1px 0;
  background: color-mix(in srgb, currentColor 45%, transparent);
}
.charging .fill {
  background: var(--green);
}
.low .fill {
  background: var(--red);
}
.bolt {
  position: absolute;
  left: calc(var(--h) * 1.05 - (var(--h) - 2px) / 2);
  color: var(--text);
  filter: drop-shadow(0 0 1px var(--bg-elevated));
}
</style>
