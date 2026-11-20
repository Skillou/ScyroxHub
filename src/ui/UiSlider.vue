<template>
  <input
    class="slider"
    type="range"
    :min="min"
    :max="max"
    :step="step"
    :value="modelValue"
    :disabled="disabled"
    :aria-label="label"
    :style="{ '--p': percent + '%', '--tint': tint || 'var(--accent)' }"
    @input="emit('update:modelValue', Number($event.target.value))"
    @change="emit('change', Number($event.target.value))"
  />
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  modelValue: { type: Number, default: 0 },
  min: { type: Number, default: 0 },
  max: { type: Number, default: 100 },
  step: { type: Number, default: 1 },
  disabled: Boolean,
  label: String,
  tint: String,
});
const emit = defineEmits(["update:modelValue", "change"]);
const percent = computed(() => ((props.modelValue - props.min) / (props.max - props.min || 1)) * 100);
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
  height: 4px;
  border-radius: 999px;
  background: linear-gradient(to right, var(--tint) var(--p), var(--fill-strong) var(--p));
}
.slider::-moz-range-track {
  height: 4px;
  border-radius: 999px;
  background: linear-gradient(to right, var(--tint) var(--p), var(--fill-strong) var(--p));
}
.slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 26px;
  height: 26px;
  margin-top: -11px;
  border-radius: 50%;
  background: #fff;
  border: 0.5px solid rgba(0, 0, 0, 0.04);
  box-shadow: var(--knob-shadow);
  transition: transform 0.2s var(--spring);
}
.slider::-moz-range-thumb {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: #fff;
  border: none;
  box-shadow: var(--knob-shadow);
}
.slider:active::-webkit-slider-thumb {
  transform: scale(1.1);
}
.slider:disabled {
  opacity: 0.4;
}
</style>
