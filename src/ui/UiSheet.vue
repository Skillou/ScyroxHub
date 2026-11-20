<template>
  <Teleport to="body">
    <Transition name="sheet">
      <div v-if="open" class="backdrop" @click.self="emit('close')" @keydown.esc="emit('close')">
        <div ref="panel" class="sheet" role="dialog" aria-modal="true" :aria-label="title" tabindex="-1" :style="{ maxWidth: width }">
          <header class="head">
            <h2 class="title">{{ title }}</h2>
            <button type="button" class="close" :aria-label="t('common.done')" @click="emit('close')">
              <X :size="15" :stroke-width="2.6" />
            </button>
          </header>
          <div class="body">
            <slot />
          </div>
          <footer v-if="$slots.footer" class="foot">
            <slot name="footer" />
          </footer>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { nextTick, ref, watch } from "vue";
import { X } from "lucide-vue-next";
import { t } from "@/i18n/index.js";

const props = defineProps({ open: Boolean, title: String, width: { type: String, default: "460px" } });
const emit = defineEmits(["close"]);
const panel = ref(null);

watch(
  () => props.open,
  async (open) => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    if (open) {
      await nextTick();
      panel.value?.focus();
    }
  }
);
</script>

<style scoped>
.backdrop {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: grid;
  place-items: center;
  padding: 16px;
  background: rgba(0, 0, 0, 0.32);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
}
.sheet {
  width: 100%;
  max-height: min(720px, calc(100dvh - 32px));
  display: flex;
  flex-direction: column;
  background: var(--bg-elevated);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-lg);
  overflow: hidden;
  outline: none;
}
.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 20px 12px 24px;
}
.title {
  font-family: var(--font-display);
  font-size: 20px;
  font-weight: 650;
  letter-spacing: -0.02em;
}
.close {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: var(--fill);
  color: var(--text-2);
}
.close:hover {
  background: var(--fill-strong);
}
.body {
  padding: 4px 24px 24px;
  overflow-y: auto;
}
.foot {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 14px 24px 22px;
}

.sheet-enter-active,
.sheet-leave-active {
  transition: opacity 0.25s var(--ease);
}
.sheet-enter-active .sheet,
.sheet-leave-active .sheet {
  transition: transform 0.4s var(--spring), opacity 0.25s var(--ease);
}
.sheet-enter-from,
.sheet-leave-to {
  opacity: 0;
}
.sheet-enter-from .sheet,
.sheet-leave-to .sheet {
  transform: translateY(24px) scale(0.97);
  opacity: 0;
}

@media (max-width: 600px) {
  .backdrop {
    place-items: end stretch;
    padding: 0;
  }
  .sheet {
    max-width: none !important;
    border-radius: var(--radius-xl) var(--radius-xl) 0 0;
  }
}
</style>
