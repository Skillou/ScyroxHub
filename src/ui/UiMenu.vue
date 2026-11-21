<template>
  <div ref="root" class="menu-root" @keydown.esc.stop="close(true)">
    <button
      ref="trigger"
      type="button"
      class="trigger"
      :aria-label="label"
      :title="label"
      aria-haspopup="menu"
      :aria-expanded="open"
      @click="toggle"
    >
      <slot name="icon" />
    </button>
    <Transition name="pop">
      <div v-if="open" class="menu" role="menu" :aria-label="label" @keydown="onKey">
        <p class="menu-title">{{ label }}</p>
        <button
          v-for="opt in options"
          :key="opt.value"
          type="button"
          role="menuitemradio"
          class="item"
          :aria-checked="opt.value === modelValue"
          @click="select(opt.value)"
        >
          <component :is="opt.icon" v-if="opt.icon" :size="16" class="item-icon" />
          <span>{{ opt.label }}</span>
          <Check v-if="opt.value === modelValue" :size="16" :stroke-width="2.6" class="check" />
        </button>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { nextTick, onBeforeUnmount, ref } from "vue";
import { Check } from "lucide-vue-next";

const props = defineProps({
  label: { type: String, required: true },
  modelValue: [String, Number],
  /** [{ value, label, icon? }] */
  options: { type: Array, required: true },
});
const emit = defineEmits(["update:modelValue"]);
const open = ref(false);
const root = ref(null);
const trigger = ref(null);

function onDocClick(e) {
  if (!root.value?.contains(e.target)) close();
}
async function toggle() {
  open.value = !open.value;
  if (open.value) {
    document.addEventListener("pointerdown", onDocClick);
    await nextTick();
    const items = root.value?.querySelectorAll(".item");
    const i = Math.max(0, props.options.findIndex((o) => o.value === props.modelValue));
    items?.[i]?.focus();
  } else {
    document.removeEventListener("pointerdown", onDocClick);
  }
}
function close(refocus = false) {
  if (!open.value) return;
  open.value = false;
  document.removeEventListener("pointerdown", onDocClick);
  if (refocus) trigger.value?.focus();
}
function select(value) {
  emit("update:modelValue", value);
  close(true);
}
function onKey(e) {
  if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
  e.preventDefault();
  const items = [...root.value.querySelectorAll(".item")];
  const i = items.indexOf(document.activeElement);
  const next = (i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
  items[next]?.focus();
}
onBeforeUnmount(() => document.removeEventListener("pointerdown", onDocClick));
</script>

<style scoped>
.menu-root {
  position: relative;
}
.trigger {
  width: 40px;
  height: 40px;
  border-radius: var(--r-pill);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text);
  transition: background 0.15s var(--ease);
}
.trigger:hover,
.trigger[aria-expanded="true"] {
  background: var(--hover);
}
.menu {
  position: absolute;
  right: 0;
  top: calc(100% + 8px);
  z-index: 60;
  min-width: 200px;
  padding: 6px;
  border-radius: 16px;
  background: var(--glass-strong);
  -webkit-backdrop-filter: blur(30px) saturate(180%);
  backdrop-filter: blur(30px) saturate(180%);
  border: 1px solid var(--glass-border);
  box-shadow: var(--shadow-pop);
}
:root[data-theme="dark"] .menu {
  background: rgba(30, 30, 38, 0.94);
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) .menu {
    background: rgba(30, 30, 38, 0.94);
  }
}
.menu-title {
  padding: 6px 10px 4px;
  font-size: 11px;
  font-weight: 600;
  color: var(--text-2);
}
.item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  min-height: 40px;
  padding: 0 10px;
  border-radius: 10px;
  text-align: left;
  font-size: 14px;
}
.item:hover,
.item:focus-visible {
  background: var(--hover);
  outline: none;
}
.item-icon {
  color: var(--text-2);
}
.check {
  margin-left: auto;
  color: var(--violet);
}
.pop-enter-active,
.pop-leave-active {
  transition: opacity 0.15s var(--ease), transform 0.2s var(--spring);
  transform-origin: top right;
}
.pop-enter-from,
.pop-leave-to {
  opacity: 0;
  transform: scale(0.96) translateY(-4px);
}
</style>
