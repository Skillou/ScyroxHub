<template>
  <div class="segmented" :class="{ disabled, scroll: minWidth > 0 }">
    <div
      ref="track"
      class="seg-grid"
      role="radiogroup"
      :aria-label="label"
      :style="{ '--n': options.length, '--i': Math.max(0, index), '--min': minWidth ? `${minWidth}px` : '0px' }"
      @keydown="onKey"
    >
      <span v-if="index >= 0" class="indicator" aria-hidden="true" />
      <button
        v-for="(opt, i) in options"
        :key="String(opt.value)"
        type="button"
        role="radio"
        class="seg"
        :class="{ active: i === index }"
        :aria-checked="i === index"
        :tabindex="i === focusIndex ? 0 : -1"
        :disabled="disabled"
        @click="pick(i)"
      >
        {{ opt.label }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, ref } from "vue";

const props = defineProps({
  modelValue: [String, Number, Boolean],
  /** [{ value, label }] */
  options: { type: Array, required: true },
  label: String,
  disabled: Boolean,
  /** Largeur minimale d'un segment : au-delà, la piste défile horizontalement. */
  minWidth: { type: Number, default: 0 },
});
const emit = defineEmits(["update:modelValue"]);
const track = ref(null);

const index = computed(() => props.options.findIndex((o) => o.value === props.modelValue));
const focusIndex = computed(() => Math.max(0, index.value));

function pick(i) {
  const opt = props.options[i];
  if (opt && opt.value !== props.modelValue) emit("update:modelValue", opt.value);
}

// Flèches gauche / droite, Début / Fin : comportement standard d'un groupe radio.
async function onKey(e) {
  const n = props.options.length;
  const moves = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
  let next = null;
  if (e.key in moves) next = (focusIndex.value + moves[e.key] + n) % n;
  else if (e.key === "Home") next = 0;
  else if (e.key === "End") next = n - 1;
  if (next == null) return;
  e.preventDefault();
  pick(next);
  await nextTick();
  track.value?.querySelectorAll(".seg")[next]?.focus();
}
</script>

<style scoped>
.segmented {
  padding: 2px;
  border-radius: 9px;
  background: var(--track);
  width: 100%;
}
.segmented.scroll {
  overflow-x: auto;
  scrollbar-width: none;
}
.segmented.scroll::-webkit-scrollbar {
  display: none;
}
.seg-grid {
  position: relative;
  display: grid;
  grid-template-columns: repeat(var(--n), minmax(var(--min), 1fr));
  isolation: isolate;
}
.indicator {
  position: absolute;
  z-index: -1;
  top: 0;
  bottom: 0;
  left: 0;
  width: calc(100% / var(--n));
  transform: translateX(calc(var(--i) * 100%));
  border-radius: 7px;
  background: var(--inverse);
  transition: transform 0.35s var(--spring);
}
.seg {
  position: relative;
  height: 32px;
  padding: 0 8px;
  font-size: 13px;
  font-weight: 400;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  border-radius: 7px;
  color: var(--text);
  transition: color 0.2s var(--ease);
}
.seg:not(.active):not(:disabled):hover {
  background: var(--hover);
}
.seg.active {
  color: var(--on-inverse);
  font-weight: 600;
}
.seg:focus-visible {
  outline-offset: -2px;
}
.disabled {
  opacity: 0.5;
}
</style>
