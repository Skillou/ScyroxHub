<template>
  <div class="tester">
    <button
      type="button"
      class="pad"
      :class="{ hit: flash, bad: flash === 'bad' }"
      :aria-label="t('clickTest.pad')"
      @pointerdown="onDown"
      @contextmenu.prevent
      @click.prevent
    >
      <MousePointerClick :size="22" aria-hidden="true" />
      <span>{{ t("clickTest.pad") }}</span>
    </button>

    <dl class="stats tabular" aria-live="polite">
      <div>
        <dt>{{ t("clickTest.clicks") }}</dt>
        <dd>{{ clicks }}</dd>
      </div>
      <div>
        <dt>{{ t("clickTest.fastest") }}</dt>
        <dd>{{ fastest != null ? `${fastest} ms` : "—" }}</dd>
      </div>
      <div>
        <dt>{{ t("clickTest.suspect") }}</dt>
        <dd :class="{ bad: suspects }">{{ suspects }}</dd>
      </div>
    </dl>

    <p v-if="suspects" class="note warn">
      <TriangleAlert :size="15" /> {{ t("clickTest.warn", { ms: THRESHOLD }) }}
    </p>
    <p v-else-if="clicks >= 6" class="note ok"><CircleCheck :size="15" /> {{ t("clickTest.ok") }}</p>

    <button v-if="clicks" type="button" class="reset" @click="reset">{{ t("clickTest.reset") }}</button>
  </div>
</template>

<script setup>
import { onBeforeUnmount, ref } from "vue";
import { CircleCheck, MousePointerClick, TriangleAlert } from "lucide-vue-next";
import { t } from "@/i18n/index.js";

/** En dessous, un double clic est trop rapide pour être volontaire : c'est un rebond. */
const THRESHOLD = 40;

const clicks = ref(0);
const fastest = ref(null);
const suspects = ref(0);
const flash = ref(null);
const last = new Map(); // bouton → instant du dernier appui
let flashTimer = 0;

function onDown(e) {
  if (e.pointerType && e.pointerType !== "mouse") return;
  clicks.value++;
  const prev = last.get(e.button);
  last.set(e.button, e.timeStamp);
  let bad = false;
  if (prev != null) {
    const gap = Math.round(e.timeStamp - prev);
    if (fastest.value == null || gap < fastest.value) fastest.value = gap;
    if (gap < THRESHOLD) {
      suspects.value++;
      bad = true;
    }
  }
  flash.value = bad ? "bad" : "ok";
  clearTimeout(flashTimer);
  flashTimer = setTimeout(() => (flash.value = null), 160);
}

function reset() {
  clicks.value = 0;
  fastest.value = null;
  suspects.value = 0;
  last.clear();
}
onBeforeUnmount(() => clearTimeout(flashTimer));
</script>

<style scoped>
.tester {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.pad {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-height: 88px;
  border-radius: var(--r-md);
  background: var(--fill);
  border: 2px dashed var(--line-strong);
  color: var(--text-2);
  font-weight: 500;
  user-select: none;
  transition: background 0.12s var(--ease), border-color 0.12s, transform 0.1s;
}
.pad:hover {
  border-color: var(--orange-light);
  color: var(--text);
}
.pad.hit {
  background: rgba(224, 112, 63, 0.14);
  border-color: var(--orange);
  transform: scale(0.99);
}
.pad.bad {
  background: var(--danger-bg);
  border-color: var(--danger);
}
.stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}
.stats div {
  padding: 10px 12px;
  border-radius: 12px;
  background: var(--fill);
}
dt {
  font-size: 12px;
  color: var(--text-2);
}
dd {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
}
dd.bad {
  color: var(--danger);
}
.note.ok {
  background: var(--success-bg);
  color: var(--success);
}
.reset {
  align-self: flex-end;
  font-size: 13px;
  color: var(--text-2);
  text-decoration: underline;
  text-underline-offset: 3px;
}
</style>
