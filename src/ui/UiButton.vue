<template>
  <component
    :is="to ? RouterLink : 'button'"
    :to="to"
    :type="to ? undefined : type"
    class="btn"
    :class="[variant, size, { block, loading, icon: iconOnly }]"
    :disabled="to ? undefined : disabled || loading"
    :aria-busy="loading || undefined"
  >
    <span v-if="loading" class="spinner" aria-hidden="true" />
    <slot />
  </component>
</template>

<script setup>
import { RouterLink } from "vue-router";

defineProps({
  /** primary (noir) | secondary (gris) | ghost | danger (texte rouge) | danger-solid */
  variant: { type: String, default: "primary" },
  /** sm (32) | md (36) | lg (44) */
  size: { type: String, default: "md" },
  type: { type: String, default: "button" },
  to: { type: [String, Object], default: null },
  block: Boolean,
  disabled: Boolean,
  loading: Boolean,
  iconOnly: Boolean,
});
</script>

<style scoped>
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border-radius: var(--r-pill);
  font-weight: 600;
  white-space: nowrap;
  text-decoration: none;
  transition: background 0.2s var(--ease), transform 0.15s var(--ease), opacity 0.2s, box-shadow 0.2s;
  -webkit-tap-highlight-color: transparent;
}
.btn:active:not(:disabled) {
  transform: scale(0.97);
}
.btn:disabled {
  opacity: 0.45;
}
.sm {
  height: 32px;
  padding: 0 14px;
  font-size: 13px;
}
.md {
  height: 36px;
  padding: 0 16px;
  font-size: 14px;
}
.lg {
  height: 44px;
  padding: 0 22px;
  font-size: 15px;
}
.icon {
  padding: 0;
  aspect-ratio: 1;
}
.block {
  width: 100%;
}
.primary {
  background: var(--inverse);
  color: var(--on-inverse);
}
.primary:hover:not(:disabled) {
  box-shadow: 0 8px 22px rgba(10, 10, 10, 0.18);
}
.secondary {
  background: var(--btn-2);
  color: var(--text);
  font-weight: 500;
}
.secondary:hover:not(:disabled) {
  background: var(--btn-2-hover);
}
.ghost {
  color: var(--text);
  font-weight: 500;
}
.ghost:hover:not(:disabled) {
  background: var(--hover);
}
.danger {
  color: var(--danger);
  font-weight: 500;
  padding-left: 0;
  padding-right: 0;
}
.danger:hover:not(:disabled) {
  text-decoration: underline;
}
.danger-solid {
  background: var(--danger);
  color: #fff;
}
</style>
