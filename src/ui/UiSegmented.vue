<template>
  <div
    class="segmented"
    role="radiogroup"
    :aria-label="label"
    :style="{ '--n': options.length, '--i': Math.max(0, index) }"
    :class="{ small, disabled }"
  >
    <span v-if="index >= 0" class="indicator" />
    <button
      v-for="opt in options"
      :key="opt.value"
      type="button"
      role="radio"
      class="seg"
      :class="{ active: opt.value === modelValue }"
      :aria-checked="opt.value === modelValue"
      :disabled="disabled"
      @click="opt.value !== modelValue && emit('update:modelValue', opt.value)"
    >
      {{ opt.label }}
    </button>
  </div>
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  modelValue: [String, Number, Boolean],
  /** [{ value, label }] */
  options: { type: Array, required: true },
  label: String,
  small: Boolean,
  disabled: Boolean,
});
const emit = defineEmits(["update:modelValue"]);
const index = computed(() => props.options.findIndex((o) => o.value === props.modelValue));
</script>

<style scoped>
.segmented {
  position: relative;
  display: grid;
  grid-template-columns: repeat(var(--n), minmax(0, 1fr));
  padding: 2px;
  border-radius: 9px;
  background: var(--fill);
  isolation: isolate;
  width: 100%;
}
.indicator {
  position: absolute;
  z-index: -1;
  top: 2px;
  bottom: 2px;
  left: 2px;
  width: calc((100% - 4px) / var(--n));
  transform: translateX(calc(var(--i) * 100%));
  border-radius: 7px;
  background: var(--bg-elevated);
  box-shadow: 0 3px 8px rgba(0, 0, 0, 0.12), 0 3px 1px rgba(0, 0, 0, 0.04);
  transition: transform 0.35s var(--spring);
}
:root[data-theme="dark"] .indicator {
  background: #636366;
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) .indicator {
    background: #636366;
  }
}
.seg {
  position: relative;
  height: 30px;
  padding: 0 8px;
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  border-radius: 7px;
  color: var(--text);
  transition: opacity 0.2s;
}
.seg:not(.active):hover {
  opacity: 0.65;
}
.seg.active {
  font-weight: 600;
}
.small .seg {
  height: 26px;
  font-size: 12px;
}
.disabled {
  opacity: 0.5;
}
</style>
