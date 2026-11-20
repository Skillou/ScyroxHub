<template>
  <section class="group">
    <h2 v-if="title" class="group-title">{{ title }}</h2>
    <div class="group-card" :class="{ flush }">
      <slot />
    </div>
    <p v-if="footer || $slots.footer" class="group-footer">
      <slot name="footer">{{ footer }}</slot>
    </p>
  </section>
</template>

<script setup>
defineProps({ title: String, footer: String, flush: Boolean });
</script>

<style scoped>
.group + .group {
  margin-top: 34px;
}
.group-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-2);
  text-transform: uppercase;
  letter-spacing: 0.02em;
  padding: 0 16px 8px;
}
.group-card {
  background: var(--surface);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  overflow: hidden;
}
.group-card:not(.flush) > :deep(.row + .row),
.group-card:not(.flush) > :deep(.row + .block),
.group-card:not(.flush) > :deep(.block + .row),
.group-card:not(.flush) > :deep(.block + .block) {
  border-top: 0.5px solid var(--separator);
}
.group-footer {
  font-size: 13px;
  color: var(--text-2);
  padding: 8px 16px 0;
  line-height: 1.4;
}
</style>
