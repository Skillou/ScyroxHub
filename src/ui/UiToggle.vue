<template>
  <button
    type="button"
    role="switch"
    class="toggle"
    :class="{ on: modelValue }"
    :aria-checked="modelValue"
    :aria-label="label"
    :disabled="disabled"
    @click="emit('update:modelValue', !modelValue)"
  >
    <span class="knob" />
  </button>
</template>

<script setup>
defineProps({ modelValue: Boolean, disabled: Boolean, label: String });
const emit = defineEmits(["update:modelValue"]);
</script>

<style scoped>
.toggle {
  position: relative;
  width: 51px;
  height: 31px;
  border-radius: 999px;
  background: var(--fill-strong);
  transition: background 0.25s var(--ease);
  flex-shrink: 0;
}
.toggle.on {
  background: var(--green);
}
.toggle:disabled {
  opacity: 0.4;
}
.knob {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 27px;
  height: 27px;
  border-radius: 50%;
  background: #fff;
  box-shadow: var(--knob-shadow);
  transition: transform 0.3s var(--spring), width 0.2s var(--ease);
}
.toggle:active:not(:disabled) .knob {
  width: 31px;
}
.on .knob {
  transform: translateX(20px);
}
.on:active:not(:disabled) .knob {
  transform: translateX(16px);
}
</style>
