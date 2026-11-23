<template>
  <div class="stage">
    <div class="schematic" :class="{ photo: !!photo }" :style="{ aspectRatio: ratio }">
      <img
        v-if="photo"
        class="img"
        :src="photo.src"
        :alt="alt ?? ''"
        draggable="false"
        @load="onLoad"
        @error="failed = true"
      />
      <MouseIllustration v-else :roles="roles" :shell="finish.shell" :side="finish.side" :led-color="ledColor" :label="alt" />

      <button
        v-for="p in points"
        :key="p.role"
        type="button"
        class="dot"
        :class="{ on: p.role === selected }"
        :style="{ left: `${p.x}%`, top: `${p.y}%` }"
        :aria-label="`${p.label} : ${p.value}`"
        :aria-pressed="p.role === selected"
        @click="emit('select', p.role)"
      />

      <Transition name="callout" mode="out-in">
        <div
          v-if="current"
          :key="current.role"
          class="callout"
          :class="current.x < 22 ? 'align-start' : current.x > 78 ? 'align-end' : 'align-center'"
          :style="{ left: `${current.x}%`, top: `${current.y}%` }"
          aria-hidden="true"
        >
          <span class="c-label">{{ current.label }}</span>
          <span class="c-value">{{ current.value }}</span>
        </div>
      </Transition>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import MouseIllustration, { MOUSE_HOTSPOTS } from "./MouseIllustration.vue";
import { device } from "@/core/device/store.js";
import { finish, photo as currentPhoto } from "@/core/finish.js";

const props = defineProps({
  /** [{ role, label, value }] */
  items: { type: Array, required: true },
  selected: String,
  alt: String,
  ledColor: { type: String, default: null },
});
const emit = defineEmits(["select"]);

const failed = ref(false);
const photo = computed(() => (failed.value ? null : currentPhoto.value));
const natural = ref(null);
watch(
  () => currentPhoto.value?.src,
  () => {
    failed.value = false;
    natural.value = null;
  }
);
function onLoad(e) {
  natural.value = { w: e.target.naturalWidth, h: e.target.naturalHeight };
}

const roles = computed(() => props.items.map((i) => i.role));
const ratio = computed(() => {
  if (!photo.value) return "200 / 300";
  const w = natural.value?.w ?? photo.value.width;
  const h = natural.value?.h ?? photo.value.height;
  return w && h ? `${w} / ${h}` : "4 / 7";
});

/** Coordonnées en % : hotspots de la photo, sinon de l'illustration. */
const points = computed(() =>
  props.items
    .map((it) => {
      if (photo.value) {
        const h = photo.value.hotspots?.[it.role];
        return h ? { ...it, x: h.x, y: h.y } : null;
      }
      const h = MOUSE_HOTSPOTS[it.role];
      return h ? { ...it, x: (h.x / 200) * 100, y: (h.y / 300) * 100 } : null;
    })
    .filter(Boolean)
);
const current = computed(() => points.value.find((p) => p.role === props.selected) ?? null);
</script>

<style scoped>
.stage {
  position: relative;
  width: 100%;
  max-width: 300px;
  margin: 0 auto;
  padding: 30px;
  border-radius: var(--r-xl);
  background: radial-gradient(closest-side at 50% 45%, rgba(226, 109, 143, 0.26), rgba(124, 92, 240, 0.12) 60%, transparent 100%);
}
.schematic {
  position: relative;
  width: 100%;
}
.schematic.photo {
  width: 78%;
  margin: 0 auto;
}
.img {
  width: 100%;
  height: 100%;
  user-select: none;
  filter: drop-shadow(0 22px 34px rgba(10, 10, 20, 0.25));
}

.dot {
  position: absolute;
  width: 22px;
  height: 22px;
  transform: translate(-50%, -50%);
  border-radius: 50%;
  border: 3px solid rgba(29, 29, 31, 0.55);
  background: #fff;
  box-shadow: 0 0 0 6px rgba(124, 92, 240, 0.18), 0 2px 8px rgba(0, 0, 0, 0.25);
  transition: transform 0.25s var(--spring), background 0.2s, border-color 0.2s;
}
.dot:hover {
  transform: translate(-50%, -50%) scale(1.18);
}
.dot.on {
  background: var(--violet);
  border-color: #fff;
}
.dot.on::after {
  content: "";
  position: absolute;
  inset: -9px;
  border-radius: 50%;
  border: 2px solid var(--violet);
  animation: ping 1.6s var(--ease) infinite;
}
@keyframes ping {
  0% {
    opacity: 0.8;
    transform: scale(0.7);
  }
  100% {
    opacity: 0;
    transform: scale(1.5);
  }
}

.callout {
  position: absolute;
  z-index: 2;
  pointer-events: none;
  padding: 6px 12px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.92);
  color: #0a0a0a;
  -webkit-backdrop-filter: blur(12px);
  backdrop-filter: blur(12px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
  white-space: nowrap;
  max-width: 220px;
}
/* Au-dessus du point, pour ne jamais masquer les boutons voisins. */
.callout.align-center {
  transform: translate(-50%, calc(-100% - 20px));
}
.callout.align-start {
  transform: translate(-16px, calc(-100% - 20px));
}
.callout.align-end {
  transform: translate(calc(-100% + 16px), calc(-100% - 20px));
}
.c-label {
  display: block;
  font-size: 11px;
  color: #6e6e73;
}
.c-value {
  display: block;
  font-size: 13px;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
}
.callout-enter-active,
.callout-leave-active {
  transition: opacity 0.18s var(--ease);
}
.callout-enter-from,
.callout-leave-to {
  opacity: 0;
}
</style>
