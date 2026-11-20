<template>
  <div class="showcase">
    <div class="photo-wrap">
      <img
        class="photo"
        :src="image.src"
        :width="image.width"
        :height="image.height"
        :alt="alt"
        draggable="false"
        @error="emit('error')"
      />

      <!-- Traits de liaison bulle → bouton -->
      <svg class="lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <line
          v-for="p in points"
          :key="p.role"
          :class="{ on: p.role === active || p.role === hovered }"
          :x1="p.side === 'left' ? -12 : 112"
          :y1="p.cardY"
          :x2="p.x"
          :y2="p.y"
          vector-effect="non-scaling-stroke"
        />
      </svg>

      <button
        v-for="p in points"
        :key="`dot-${p.role}`"
        type="button"
        class="dot"
        :class="{ on: p.role === active || p.role === hovered }"
        :style="{ left: `${p.x}%`, top: `${p.y}%` }"
        :aria-label="p.label"
        @click="emit('select', p.role)"
        @mouseenter="emit('hover', p.role)"
        @mouseleave="emit('hover', null)"
      />

      <button
        v-for="p in points"
        :key="`card-${p.role}`"
        type="button"
        class="card"
        :class="[p.side, { active: p.role === active, hovered: p.role === hovered }]"
        :style="{ top: `${p.cardY}%` }"
        @click="emit('select', p.role)"
        @mouseenter="emit('hover', p.role)"
        @mouseleave="emit('hover', null)"
      >
        <span class="card-label">{{ p.label }}</span>
        <span class="card-value">{{ p.value }}</span>
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  /** { src, width, height, hotspots: { role: { x, y, side, cardY? } } } */
  image: { type: Object, required: true },
  /** [{ role, label, value }] — libellé du bouton et action actuelle */
  items: { type: Array, required: true },
  active: String,
  hovered: String,
  alt: String,
});
const emit = defineEmits(["select", "hover", "error"]);

const points = computed(() =>
  props.items
    .filter((it) => props.image.hotspots?.[it.role])
    .map((it) => {
      const h = props.image.hotspots[it.role];
      return { ...it, x: h.x, y: h.y, side: h.side ?? (h.x < 50 ? "left" : "right"), cardY: h.cardY ?? h.y };
    })
);
</script>

<style scoped>
.showcase {
  display: flex;
  justify-content: center;
  padding: 12px 0 8px;
}
.photo-wrap {
  position: relative;
  width: 38%;
  max-width: 280px;
}
.photo {
  display: block;
  width: 100%;
  height: auto;
  user-select: none;
  filter: drop-shadow(0 24px 40px rgba(0, 0, 0, 0.18)) drop-shadow(0 4px 10px rgba(0, 0, 0, 0.1));
}

.lines {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
  pointer-events: none;
}
.lines line {
  stroke: color-mix(in srgb, var(--text) 22%, transparent);
  stroke-width: 1;
  transition: stroke 0.2s var(--ease);
}
.lines line.on {
  stroke: var(--accent);
  stroke-width: 1.5;
}

.dot {
  position: absolute;
  width: 26px;
  height: 26px;
  transform: translate(-50%, -50%);
  border-radius: 50%;
  border: 2px dashed rgba(255, 255, 255, 0.95);
  background: color-mix(in srgb, var(--accent) 25%, transparent);
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.2);
  transition: transform 0.25s var(--spring), background 0.2s;
}
.dot::after {
  content: "";
  position: absolute;
  inset: -6px;
  border-radius: 50%;
  border: 2px solid var(--accent);
  opacity: 0;
}
.dot:hover,
.dot.on {
  transform: translate(-50%, -50%) scale(1.15);
  background: var(--accent);
}
.dot.on::after {
  animation: ping 1.4s var(--ease) infinite;
}
@keyframes ping {
  0% {
    opacity: 0.8;
    transform: scale(0.8);
  }
  100% {
    opacity: 0;
    transform: scale(1.5);
  }
}

.card {
  position: absolute;
  width: 64%;
  min-width: 130px;
  transform: translateY(-50%);
  display: flex;
  flex-direction: column;
  gap: 1px;
  padding: 9px 14px 10px;
  border-radius: 14px;
  text-align: left;
  background: var(--glass);
  backdrop-filter: saturate(180%) blur(20px);
  -webkit-backdrop-filter: saturate(180%) blur(20px);
  box-shadow: var(--shadow-md);
  border: 0.5px solid var(--separator);
  transition: transform 0.25s var(--spring), background 0.2s, color 0.2s, box-shadow 0.2s;
}
.card.left {
  right: 112%;
}
.card.right {
  left: 112%;
}
.card:hover,
.card.hovered {
  transform: translateY(-50%) scale(1.03);
  box-shadow: 0 0 0 2px var(--accent), var(--shadow-md);
}
.card.active {
  background: var(--text);
  color: var(--bg);
}
.card-label {
  font-size: 11px;
  color: var(--text-2);
}
.card.active .card-label {
  color: color-mix(in srgb, var(--bg) 65%, transparent);
}
.card-value {
  font-size: 15px;
  font-weight: 600;
  letter-spacing: -0.015em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

@media (max-width: 700px) {
  .photo-wrap {
    width: 56%;
  }
  .card,
  .lines {
    display: none;
  }
}
</style>
