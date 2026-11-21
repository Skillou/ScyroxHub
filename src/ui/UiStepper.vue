<template>
  <div class="stepper" role="group" :aria-label="label">
    <button type="button" :disabled="!canDecrement || disabled" :aria-label="decrementLabel" @click="emit('decrement')">
      <Minus :size="16" :stroke-width="2.4" />
    </button>
    <output class="value tabular" aria-live="polite">{{ display }}</output>
    <button type="button" :disabled="!canIncrement || disabled" :aria-label="incrementLabel" @click="emit('increment')">
      <Plus :size="16" :stroke-width="2.4" />
    </button>
  </div>
</template>

<script setup>
import { Minus, Plus } from "lucide-vue-next";

defineProps({
  display: { type: [String, Number], required: true },
  label: String,
  canDecrement: { type: Boolean, default: true },
  canIncrement: { type: Boolean, default: true },
  disabled: Boolean,
  decrementLabel: { type: String, default: "−" },
  incrementLabel: { type: String, default: "+" },
});
const emit = defineEmits(["decrement", "increment"]);
</script>

<style scoped>
.stepper {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px;
  border-radius: 10px;
  background: var(--fill);
  flex-shrink: 0;
}
button {
  width: 40px;
  height: 36px;
  display: grid;
  place-items: center;
  border-radius: 8px;
  background: var(--surface);
  color: var(--text);
  transition: transform 0.15s var(--ease), opacity 0.2s;
}
button:active:not(:disabled) {
  transform: scale(0.94);
}
button:disabled {
  opacity: 0.4;
}
.value {
  min-width: 72px;
  text-align: center;
  font-weight: 600;
}
</style>
