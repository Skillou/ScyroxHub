<template>
  <div class="host" role="status" aria-live="polite">
    <TransitionGroup name="toast">
      <div v-for="item in toasts" :key="item.id" class="toast" :class="item.type">
        <CircleAlert v-if="item.type === 'error'" :size="18" />
        <CircleCheck v-else-if="item.type === 'success'" :size="18" />
        <Info v-else :size="18" />
        <span>{{ item.message }}</span>
        <button v-if="item.action" type="button" class="toast-action" @click="run(item)">{{ item.action.label }}</button>
      </div>
    </TransitionGroup>
  </div>
</template>

<script setup>
import { CircleAlert, CircleCheck, Info } from "lucide-vue-next";
import { dismissToast, toasts } from "@/core/toast.js";

function run(item) {
  dismissToast(item.id);
  item.action.run();
}
</script>

<style scoped>
.host {
  position: fixed;
  left: 50%;
  bottom: calc(24px + env(safe-area-inset-bottom));
  transform: translateX(-50%);
  z-index: 200;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  pointer-events: none;
  width: max-content;
  max-width: calc(100vw - 32px);
}
.toast {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 44px;
  padding: 10px 18px 10px 14px;
  border-radius: var(--r-pill);
  background: var(--inverse);
  color: var(--on-inverse);
  box-shadow: 0 14px 40px rgba(10, 10, 10, 0.25);
  font-size: 14px;
  font-weight: 500;
}
.toast-action {
  pointer-events: auto;
  margin: -4px -8px -4px 6px;
  padding: 6px 12px;
  border-radius: var(--r-pill);
  background: color-mix(in srgb, var(--on-inverse) 14%, transparent);
  color: inherit;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s var(--ease);
}
.toast-action:hover {
  background: color-mix(in srgb, var(--on-inverse) 24%, transparent);
}
.toast.error svg {
  color: #ff6b6b;
}
.toast.success svg {
  color: #4cd98a;
}
.toast.info svg {
  color: #9dbbff;
}
:root[data-theme="dark"] .toast-action {
  pointer-events: auto;
  margin: -4px -8px -4px 6px;
  padding: 6px 12px;
  border-radius: var(--r-pill);
  background: color-mix(in srgb, var(--on-inverse) 14%, transparent);
  color: inherit;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s var(--ease);
}
.toast-action:hover {
  background: color-mix(in srgb, var(--on-inverse) 24%, transparent);
}
.toast.error svg {
  color: var(--danger);
}
.toast-enter-active,
.toast-leave-active {
  transition: all 0.4s var(--spring);
}
.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(16px) scale(0.95);
}
</style>
