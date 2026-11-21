<template>
  <div class="capture-wrap">
    <p class="hint">{{ t("buttons.capture.hint") }}</p>
    <div
      class="capture"
      :class="{ listening, empty: !combo.length }"
      tabindex="0"
      role="textbox"
      aria-readonly="true"
      :aria-label="t('buttons.capture.zone')"
      :aria-describedby="liveId"
      @focus="listening = true"
      @blur="onBlur"
      @keydown="onKeyDown"
      @keyup="onKeyUp"
    >
      <template v-if="combo.length">
        <template v-for="(code, i) in combo" :key="code">
          <span v-if="i" class="plus" aria-hidden="true">+</span>
          <kbd>{{ keyLabel(code) }}</kbd>
        </template>
      </template>
      <span v-else class="placeholder">{{ listening ? t("buttons.capture.listening") : t("buttons.capture.idle") }}</span>
    </div>
    <p :id="liveId" class="max" aria-live="polite">
      <span class="sr-only">{{ combo.map(keyLabel).join(" + ") }}</span>
      {{ t("buttons.capture.max", { n: maxKeys }) }}
    </p>
    <div class="actions">
      <UiButton variant="secondary" size="sm" :disabled="!combo.length" @click="clear">{{ t("buttons.capture.clear") }}</UiButton>
      <UiButton size="sm" :disabled="!combo.length || unchanged" @click="emit('assign', [...combo])">{{ t("buttons.capture.assign") }}</UiButton>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, useId, watch } from "vue";
import UiButton from "@/ui/UiButton.vue";
import { isModifier, keyByCode, keyLabel } from "@/core/keyboard/hidKeys.js";
import { t } from "@/i18n/index.js";

const props = defineProps({
  /** Combinaison actuellement attribuée (codes KeyboardEvent.code). */
  current: { type: Array, default: () => [] },
  maxKeys: { type: Number, default: 4 },
});
const emit = defineEmits(["assign"]);
const liveId = `cap-${useId()}`;

const combo = ref([...props.current]);
const listening = ref(false);
const held = new Set();

watch(
  () => props.current,
  (v) => (combo.value = [...v])
);
const unchanged = computed(() => combo.value.join("+") === props.current.join("+"));

function onKeyDown(e) {
  // Tab / Échap sans combinaison en cours : on laisse naviguer.
  if ((e.key === "Tab" || e.key === "Escape") && !held.size) {
    if (e.key === "Escape") e.currentTarget.blur();
    return;
  }
  e.preventDefault();
  e.stopPropagation();
  if (e.repeat || !keyByCode(e.code)) return;
  if (isModifier(e.code)) {
    held.add(e.code);
    combo.value = [...held].slice(0, props.maxKeys);
  } else {
    combo.value = [...held, e.code].slice(0, props.maxKeys);
  }
}
function onKeyUp(e) {
  held.delete(e.code);
}
function onBlur() {
  listening.value = false;
  held.clear();
}
function clear() {
  combo.value = [];
  held.clear();
}
</script>

<style scoped>
.capture-wrap {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 6px 4px 4px;
}
.hint {
  font-size: 13px;
  color: var(--text-2);
}
.capture {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 8px;
  min-height: 96px;
  padding: 16px;
  border-radius: var(--r-md);
  background: var(--fill);
  border: 2px dashed var(--line-strong);
  cursor: pointer;
  transition: border-color 0.2s var(--ease), box-shadow 0.2s var(--ease), background 0.2s;
}
.capture:hover {
  border-color: var(--violet-light);
}
.capture.listening {
  outline: none;
  border-style: solid;
  border-color: var(--violet);
  background: var(--surface);
  box-shadow: 0 0 0 4px rgba(124, 92, 240, 0.16);
}
.capture.listening.empty {
  animation: listen 1.6s ease-in-out infinite;
}
@keyframes listen {
  50% {
    box-shadow: 0 0 0 8px rgba(124, 92, 240, 0.1);
  }
}
kbd {
  min-width: 44px;
  padding: 8px 12px;
  border-radius: 10px;
  background: var(--surface);
  box-shadow: 0 2px 0 var(--line-strong), 0 0 0 1px var(--line-strong);
  font-family: var(--font);
  font-size: 15px;
  font-weight: 600;
  text-align: center;
}
.plus {
  color: var(--text-2);
  font-weight: 600;
}
.placeholder {
  color: var(--text-2);
  font-size: 13px;
}
.max {
  font-size: 12px;
  color: var(--text-2);
  text-align: center;
}
.actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
</style>
