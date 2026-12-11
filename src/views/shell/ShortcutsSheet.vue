<template>
  <UiSheet :open="open" :title="t('shortcuts.title')" width="460px" @close="emit('close')">
    <dl class="list">
      <div v-for="row in rows" :key="row.label" class="row">
        <dt>{{ row.label }}</dt>
        <dd>
          <template v-for="(combo, i) in row.keys" :key="i">
            <span v-if="i" class="or">{{ t("shortcuts.or") }}</span>
            <span class="combo"><kbd v-for="k in combo" :key="k">{{ k }}</kbd></span>
          </template>
        </dd>
      </div>
    </dl>
  </UiSheet>
</template>

<script setup>
import { computed } from "vue";
import UiSheet from "@/ui/UiSheet.vue";
import { MOD, isMac } from "@/core/shortcuts.js";
import { t } from "@/i18n/index.js";

const props = defineProps({ open: Boolean, sectionCount: { type: Number, default: 5 } });
const emit = defineEmits(["close"]);

const ALT = isMac ? "⌥" : "Alt";
const SHIFT = isMac ? "⇧" : "Maj";

const rows = computed(() => [
  { label: t("shortcuts.undo"), keys: [[MOD, "Z"]] },
  { label: t("shortcuts.redo"), keys: isMac ? [[MOD, SHIFT, "Z"]] : [[MOD, "Y"], [MOD, SHIFT, "Z"]] },
  { label: t("shortcuts.sections"), keys: [[ALT, `1…${props.sectionCount}`]] },
  { label: t("shortcuts.dpiPrev"), keys: [["["], ["−"]] },
  { label: t("shortcuts.dpiNext"), keys: [["]"], ["+"]] },
  { label: t("shortcuts.help"), keys: [["?"]] },
]);
</script>

<style scoped>
.list {
  display: flex;
  flex-direction: column;
  margin: 0;
}
.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 0;
  border-bottom: 1px solid var(--line);
  font-size: 14px;
}
.row:last-child {
  border-bottom: 0;
}
dd {
  margin: 0;
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}
.combo {
  display: inline-flex;
  gap: 4px;
}
.or {
  color: var(--text-3);
  font-size: 12px;
}
kbd {
  min-width: 26px;
  height: 26px;
  padding: 0 7px;
  display: inline-grid;
  place-items: center;
  border-radius: 7px;
  background: var(--fill);
  box-shadow: inset 0 -1px 0 var(--line);
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  color: var(--text);
}
</style>
