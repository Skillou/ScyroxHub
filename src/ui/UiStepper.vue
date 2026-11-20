<template>
  <div class="stepper">
    <button type="button" :disabled="modelValue <= min" aria-label="−" @click="emit('update:modelValue', modelValue - 1)">
      <Minus :size="16" :stroke-width="2.5" />
    </button>
    <span class="sep" />
    <button type="button" :disabled="modelValue >= max" aria-label="+" @click="emit('update:modelValue', modelValue + 1)">
      <Plus :size="16" :stroke-width="2.5" />
    </button>
  </div>
</template>

<script setup>
import { Minus, Plus } from "lucide-vue-next";

defineProps({ modelValue: { type: Number, required: true }, min: { type: Number, default: 0 }, max: { type: Number, default: 10 } });
const emit = defineEmits(["update:modelValue"]);
</script>

<style scoped>
.stepper {
  display: inline-flex;
  align-items: center;
  height: 32px;
  border-radius: 8px;
  background: var(--fill);
}
button {
  width: 46px;
  height: 100%;
  display: grid;
  place-items: center;
  color: var(--text);
  border-radius: 8px;
}
button:hover:not(:disabled) {
  background: var(--fill);
}
button:disabled {
  color: var(--text-3);
}
.sep {
  width: 1px;
  height: 18px;
  background: var(--separator);
}
</style>
