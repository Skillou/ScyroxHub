<template>
  <UiSheet :open="whatsNewOpen" :title="t('release.title')" width="560px" @close="whatsNewOpen = false">
    <article v-for="r in releases" :key="r.version" class="release">
      <h3 class="version">
        <span class="tabular">{{ r.version }}</span>
        <span v-if="r.version === APP_VERSION" class="current">{{ t("release.current") }}</span>
        <time v-if="r.date" :datetime="r.date" class="muted">{{ formatDate(r.date) }}</time>
      </h3>
      <template v-for="g in r.groups" :key="g.title">
        <h4 class="group">{{ g.title }}</h4>
        <ul class="items">
          <li v-for="item in g.items" :key="item">{{ item }}</li>
        </ul>
      </template>
    </article>
  </UiSheet>
</template>

<script setup>
import UiSheet from "@/ui/UiSheet.vue";
import { APP_VERSION, whatsNewOpen } from "@/core/release.js";
import { parseChangelog } from "@/core/changelog.js";
import { locale, t } from "@/i18n/index.js";
import changelog from "../../../CHANGELOG.md?raw";

const releases = parseChangelog(changelog);
const formatDate = (iso) => new Date(`${iso}T12:00:00`).toLocaleDateString(locale.value, { day: "numeric", month: "long", year: "numeric" });
</script>

<style scoped>
.release + .release {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid var(--line);
}
.version {
  display: flex;
  align-items: baseline;
  gap: 10px;
  font-size: 20px;
  font-weight: 700;
}
.version time {
  margin-left: auto;
  font-size: 13px;
  font-weight: 400;
}
.current {
  padding: 2px 10px;
  border-radius: var(--r-pill);
  background: var(--success-bg);
  color: var(--success);
  font-size: 12px;
  font-weight: 600;
}
.group {
  margin: 12px 0 4px;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-2);
}
.items {
  margin: 0;
  padding-left: 18px;
  font-size: 14px;
  line-height: 1.55;
}
</style>
