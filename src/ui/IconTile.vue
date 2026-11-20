<template>
  <span class="tile" :style="{ background: `var(--${color}, ${color})`, width: `${size}px`, height: `${size}px` }">
    <component :is="icon" :size="Math.round(size * 0.6)" :stroke-width="2.2" color="#fff" />
  </span>
</template>

<script setup>
defineProps({
  icon: { type: [Object, Function], required: true },
  color: { type: String, default: "accent" },
  size: { type: Number, default: 29 },
});
</script>

<style scoped>
.tile {
  display: inline-grid;
  place-items: center;
  border-radius: 7px;
  flex-shrink: 0;
}
</style>
