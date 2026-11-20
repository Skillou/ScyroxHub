<template>
  <div class="host" aria-live="polite">
    <TransitionGroup name="toast">
      <div v-for="item in toasts" :key="item.id" class="toast" :class="item.type">
        <CircleAlert v-if="item.type === 'error'" :size="18" />
        <CircleCheck v-else-if="item.type === 'success'" :size="18" />
        <Info v-else :size="18" />
        <span>{{ item.message }}</span>
      </div>
    </TransitionGroup>
  </div>
</template>

<script setup>
import { CircleAlert, CircleCheck, Info } from "lucide-vue-next";
import { toasts } from "@/core/toast.js";
</script>

<style scoped>
.host {
  position: fixed;
  left: 50%;
  bottom: 28px;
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
  padding: 12px 18px;
  border-radius: 999px;
  background: var(--glass);
  backdrop-filter: saturate(180%) blur(20px);
  -webkit-backdrop-filter: saturate(180%) blur(20px);
  box-shadow: var(--shadow-lg);
  border: 0.5px solid var(--separator);
  font-size: 14px;
  font-weight: 500;
}
.toast.error svg {
  color: var(--red);
}
.toast.success svg {
  color: var(--green);
}
.toast.info svg {
  color: var(--accent);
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
