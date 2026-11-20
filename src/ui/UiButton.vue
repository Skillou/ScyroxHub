<template>
  <button :type="type" class="btn" :class="[variant, size, { block, loading }]" :disabled="disabled || loading">
    <span v-if="loading" class="spinner" aria-hidden="true" />
    <slot />
  </button>
</template>

<script setup>
defineProps({
  /** primary | secondary | plain | destructive | tinted */
  variant: { type: String, default: "primary" },
  /** sm | md | lg */
  size: { type: String, default: "md" },
  type: { type: String, default: "button" },
  block: Boolean,
  disabled: Boolean,
  loading: Boolean,
});
</script>

<style scoped>
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border-radius: 980px;
  font-weight: 500;
  white-space: nowrap;
  transition: background 0.2s var(--ease), transform 0.15s var(--ease), opacity 0.2s;
}
.btn:active:not(:disabled) {
  transform: scale(0.97);
}
.btn:disabled {
  opacity: 0.45;
}
.sm {
  height: 30px;
  padding: 0 14px;
  font-size: 13px;
}
.md {
  height: 38px;
  padding: 0 20px;
  font-size: 15px;
}
.lg {
  height: 50px;
  padding: 0 30px;
  font-size: 17px;
}
.block {
  width: 100%;
}
.primary {
  background: var(--accent);
  color: var(--on-accent);
}
.primary:hover:not(:disabled) {
  background: var(--accent-hover);
}
.secondary {
  background: var(--fill);
  color: var(--text);
}
.secondary:hover:not(:disabled) {
  background: var(--fill-strong);
}
.tinted {
  background: var(--accent-soft);
  color: var(--accent);
}
.plain {
  color: var(--accent);
  padding-left: 4px;
  padding-right: 4px;
}
.plain:hover:not(:disabled) {
  text-decoration: underline;
}
.destructive {
  background: var(--red);
  color: #fff;
}
.spinner {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 2px solid currentColor;
  border-right-color: transparent;
  animation: spin 0.7s linear infinite;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
