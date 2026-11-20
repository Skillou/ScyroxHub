<template>
  <component
    :is="clickable ? 'button' : 'div'"
    class="row"
    :class="{ clickable, destructive }"
    :type="clickable ? 'button' : undefined"
  >
    <IconTile v-if="icon" :icon="icon" :color="iconColor" />
    <div class="text">
      <div class="label">
        <slot name="label">{{ label }}</slot>
      </div>
      <div v-if="hint" class="hint">{{ hint }}</div>
    </div>
    <div class="trailing">
      <span v-if="value != null" class="value">{{ value }}</span>
      <slot />
      <ChevronRight v-if="chevron" class="chevron" :size="16" :stroke-width="2.5" />
    </div>
  </component>
</template>

<script setup>
import { ChevronRight } from "lucide-vue-next";
import IconTile from "./IconTile.vue";

defineProps({
  label: String,
  hint: String,
  value: [String, Number],
  icon: [Object, Function],
  iconColor: String,
  clickable: Boolean,
  chevron: Boolean,
  destructive: Boolean,
});
</script>

<style scoped>
.row {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-height: 48px;
  padding: 10px 16px;
  text-align: left;
  background: transparent;
  transition: background 0.15s var(--ease);
}
.clickable:hover {
  background: var(--fill);
}
.clickable:active {
  background: var(--fill-strong);
}
.text {
  flex: 1;
  min-width: 0;
}
.label {
  font-size: 15px;
  font-weight: 450;
}
.destructive .label {
  color: var(--red);
}
.hint {
  font-size: 13px;
  color: var(--text-2);
  margin-top: 2px;
  line-height: 1.35;
}
.trailing {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
  color: var(--text-2);
}
.value {
  font-size: 15px;
  color: var(--text-2);
  text-align: right;
}
.chevron {
  color: var(--text-3);
}
</style>
