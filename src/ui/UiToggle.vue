<template>
  <button
    type="button"
    role="switch"
    class="toggle"
    :class="{ on: modelValue }"
    :style="{ '--on': color }"
    :aria-checked="modelValue"
    :aria-label="labelledby ? undefined : label"
    :aria-labelledby="labelledby"
    :aria-describedby="describedby"
    :disabled="disabled"
    @click="emit('update:modelValue', !modelValue)"
  >
    <span class="knob" aria-hidden="true" />
  </button>
</template>

<script setup>
defineProps({
  modelValue: Boolean,
  disabled: Boolean,
  label: String,
  labelledby: String,
  describedby: String,
  /** Couleur du groupe quand activé. */
  color: { type: String, default: "var(--blue)" },
});
const emit = defineEmits(["update:modelValue"]);
</script>

<style scoped>
.toggle {
  position: relative;
  flex: 0 0 auto;
  width: 51px;
  height: 31px;
  border-radius: var(--r-pill);
  background: var(--toggle-off);
  transition: background 0.25s var(--ease);
}
.toggle.on {
  background: var(--on);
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
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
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
