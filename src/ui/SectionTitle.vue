<template>
  <h2 :id="id" class="section-title">
    <ColorChip v-if="icon" :icon="icon" :color="color" :size="28" />
    <span><slot /></span>
    <span v-if="$slots.aside" class="aside"><slot name="aside" /></span>
  </h2>
</template>

<script setup>
import ColorChip from "./ColorChip.vue";

defineProps({
  id: String,
  icon: { type: [Object, Function], default: null },
  color: { type: String, default: "blue" },
});
</script>

<style scoped>
.section-title {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0 0 10px 6px;
  font-size: 17px;
  font-weight: 700;
  letter-spacing: -0.01em;
}
.aside {
  margin-left: auto;
  font-family: var(--font);
  font-size: 13px;
  font-weight: 400;
  letter-spacing: 0;
  color: var(--text-2);
}
</style>
