<template>
  <img
    v-if="photo"
    class="photo"
    :src="photo.src"
    :width="photo.width"
    :height="photo.height"
    :alt="label ?? ''"
    draggable="false"
    @error="failed = true"
  />
  <MouseIllustration v-else :roles="roles" :shell="finish.shell" :side="finish.side" :led-color="ledColor" :label="label" />
</template>

<script setup>
import { computed, ref, watch } from "vue";
import MouseIllustration from "./MouseIllustration.vue";
import { device } from "@/core/device/store.js";
import { finish } from "@/core/finish.js";

/** Photo du modèle si le pilote en fournit une, sinon illustration à la finition choisie. */
const props = defineProps({
  label: String,
  ledColor: { type: String, default: null },
  /** Force l'illustration générique (pas de photo). */
  generic: Boolean,
});

const failed = ref(false);
const photo = computed(() => (props.generic || failed.value ? null : device.info?.image ?? null));
watch(
  () => device.info?.image?.src,
  () => (failed.value = false)
);
const roles = computed(() => device.capabilities?.buttons?.slots?.map((s) => s.role) ?? ["left", "right", "middle", "back", "forward"]);
</script>

<style scoped>
.photo {
  width: 100%;
  height: auto;
  max-height: 100%;
  object-fit: contain;
  user-select: none;
  filter: drop-shadow(0 22px 34px rgba(10, 10, 20, 0.25)) drop-shadow(0 4px 10px rgba(10, 10, 20, 0.12));
}
</style>
