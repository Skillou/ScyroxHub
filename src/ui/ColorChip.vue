<template>
  <span
    class="chip"
    aria-hidden="true"
    :style="{ width: `${size}px`, height: `${size}px`, borderRadius: `${radius}px`, background: chipGradient(color) }"
  >
    <slot>
      <component :is="icon" v-if="icon" :size="Math.round(size * 0.56)" :stroke-width="2.2" color="#fff" />
    </slot>
  </span>
</template>

<script setup>
import { computed } from "vue";
import { chipGradient } from "@/core/palette.js";

const props = defineProps({
  icon: { type: [Object, Function], default: null },
  /** blue | violet | pink | orange | green | gray */
  color: { type: String, default: "blue" },
  /** 28 | 32 | 36 */
  size: { type: Number, default: 28 },
});
const radius = computed(() => (props.size >= 36 ? 11 : props.size >= 32 ? 10 : 9));
</script>

<style scoped>
.chip {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-weight: 700;
}
</style>
