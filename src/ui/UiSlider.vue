<template>
  <input
    :id="id"
    class="slider"
    type="range"
    :min="min"
    :max="max"
    :step="step"
    :value="modelValue"
    :disabled="disabled"
    :aria-label="label"
    :aria-valuetext="valueText"
    :style="{ '--p': percent + '%', '--tint': tint }"
    @input="emit('update:modelValue', Number($event.target.value))"
    @change="emit('change', Number($event.target.value))"
  />
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  id: String,
  modelValue: { type: Number, default: 0 },
  min: { type: Number, default: 0 },
  max: { type: Number, default: 100 },
  step: { type: Number, default: 1 },
  disabled: Boolean,
  label: String,
  valueText: String,
  tint: { type: String, default: "var(--inverse)" },
});
const emit = defineEmits(["update:modelValue", "change"]);
const percent = computed(() => Math.min(100, Math.max(0, ((props.modelValue - props.min) / (props.max - props.min || 1)) * 100)));
</script>

<style scoped>
.slider {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 28px;
  background: transparent;
  cursor: pointer;
}
.slider::-webkit-slider-runnable-track {
  height: 6px;
  border-radius: 999px;
  background: linear-gradient(to right, var(--tint) var(--p), var(--toggle-off) var(--p));
}
.slider::-moz-range-track {
  height: 6px;
  border-radius: 999px;
  background: linear-gradient(to right, var(--tint) var(--p), var(--toggle-off) var(--p));
}
.slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 24px;
  height: 24px;
  margin-top: -9px;
  border-radius: 50%;
  background: #fff;
  border: none;
  box-shadow: 0 0 0 5px color-mix(in srgb, var(--tint) 22%, transparent), 0 2px 6px rgba(0, 0, 0, 0.25);
  transition: transform 0.2s var(--spring), box-shadow 0.2s;
}
.slider::-moz-range-thumb {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #fff;
  border: none;
  box-shadow: 0 0 0 5px color-mix(in srgb, var(--tint) 22%, transparent), 0 2px 6px rgba(0, 0, 0, 0.25);
}
.slider:active::-webkit-slider-thumb {
  transform: scale(1.12);
}
.slider:focus-visible {
  outline: none;
}
.slider:focus-visible::-webkit-slider-thumb {
  outline: 2px solid var(--focus);
  outline-offset: 3px;
}
.slider:disabled {
  opacity: 0.4;
  cursor: default;
}
</style>
