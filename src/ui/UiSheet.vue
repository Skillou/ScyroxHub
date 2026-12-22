<template>
  <Teleport to="body">
    <Transition name="sheet">
      <div v-if="open" class="backdrop" @click.self="closable && emit('close')">
        <div
          ref="panel"
          class="sheet"
          role="dialog"
          aria-modal="true"
          :aria-labelledby="titleId"
          tabindex="-1"
          :style="{ maxWidth: width }"
          @keydown="onKeydown"
        >
          <header class="head">
            <h2 :id="titleId" class="title">{{ title }}</h2>
            <button v-if="closable" type="button" class="close" :aria-label="t('common.close')" @click="emit('close')">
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
import { nextTick, onBeforeUnmount, ref, useId, watch } from "vue";
import { X } from "lucide-vue-next";
import { t } from "@/i18n/index.js";

const props = defineProps({
  open: Boolean,
  title: String,
  width: { type: String, default: "440px" },
  /** false : pas de croix, Échap et clic extérieur ignorés (opération en cours). */
  closable: { type: Boolean, default: true },
});
const emit = defineEmits(["close"]);
const panel = ref(null);
const titleId = `sheet-${useId()}`;
let returnFocus = null;

watch(
  () => props.open,
  async (open, before) => {
    if (!open && !before) return; // montée fermée : rien à faire
    document.documentElement.style.overflow = open ? "hidden" : "";
    if (open) {
      returnFocus = document.activeElement;
      await nextTick();
      const first = panel.value?.querySelector("[autofocus]") ?? panel.value;
      first?.focus();
    } else {
      returnFocus?.focus?.();
      returnFocus = null;
    }
  },
  { immediate: true } // une fenêtre chargée à la demande est montée déjà ouverte
);
onBeforeUnmount(() => (document.documentElement.style.overflow = ""));

// Échap ferme, Tab reste dans la fenêtre.
function onKeydown(e) {
  if (e.key === "Escape") {
    e.stopPropagation();
    if (props.closable) emit("close");
    return;
  }
  if (e.key !== "Tab" || !panel.value) return;
  const items = [...panel.value.querySelectorAll('button:not(:disabled), [href], input:not(:disabled), select, textarea, [tabindex="0"]')];
  if (!items.length) return;
  const first = items[0];
  const last = items[items.length - 1];
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
}
</script>

<style scoped>
.backdrop {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: grid;
  place-items: center;
  padding: 16px;
  background: rgba(10, 10, 16, 0.28);
  -webkit-backdrop-filter: blur(6px);
  backdrop-filter: blur(6px);
}
.sheet {
  width: 100%;
  max-height: min(720px, calc(100dvh - 32px));
  display: flex;
  flex-direction: column;
  background: var(--glass-strong);
  -webkit-backdrop-filter: blur(40px) saturate(180%);
  backdrop-filter: blur(40px) saturate(180%);
  border: 1px solid var(--glass-border);
  border-radius: var(--r-xl);
  box-shadow: var(--shadow-pop);
  overflow: hidden;
  outline: none;
}
:root[data-theme="dark"] .sheet {
  background: rgba(30, 30, 38, 0.92);
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) .sheet {
    background: rgba(30, 30, 38, 0.92);
  }
}
.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 22px 20px 10px 24px;
}
.title {
  font-size: 20px;
  font-weight: 700;
  letter-spacing: -0.02em;
}
.close {
  width: 32px;
  height: 32px;
  flex-shrink: 0;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: var(--btn-2);
  color: var(--text-2);
}
.close:hover {
  background: var(--btn-2-hover);
}
.body {
  padding: 4px 24px 20px;
  overflow-y: auto;
  color: var(--text-2);
  font-size: 14px;
}
.foot {
  display: flex;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 10px;
  padding: 6px 24px 22px;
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
    border-radius: var(--r-xl) var(--r-xl) 0 0;
    padding-bottom: env(safe-area-inset-bottom);
  }
}
</style>
