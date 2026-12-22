<template>
  <div class="bg-halos" aria-hidden="true" />
  <RouterView v-slot="{ Component }">
    <Transition name="page" mode="out-in">
      <component :is="Component" />
    </Transition>
  </RouterView>
  <ToastHost />
  <FirmwareUpdateDialog />
  <WhatsNewSheet v-if="whatsNewOpen || whatsNewLoaded" />
</template>

<script setup>
import { defineAsyncComponent, onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import ToastHost from "@/ui/ToastHost.vue";
import FirmwareUpdateDialog from "@/views/firmware/FirmwareUpdateDialog.vue";
import { autoReconnect, device, startDemo } from "@/core/device/store.js";
import { importProfileCode } from "@/core/device/profiles.js";
import { toast } from "@/core/toast.js";
import { announceUpdate, whatsNewOpen } from "@/core/release.js";
import { locale, t } from "@/i18n/index.js";

// Chargé à la première ouverture seulement (contient tout le journal des versions).
const WhatsNewSheet = defineAsyncComponent(() => import("@/views/shell/WhatsNewSheet.vue"));
const whatsNewLoaded = ref(false);
watch(whatsNewOpen, (open) => open && (whatsNewLoaded.value = true));

const router = useRouter();
const route = useRoute();

// La navigation suit l'état de connexion, quelle que soit son origine
// (bouton, reconnexion auto, souris débranchée…).
watch(
  () => device.phase,
  (phase) => {
    const inDevice = route.path.startsWith("/device");
    if (phase === "ready" && !inDevice) {
      const redirect = typeof route.query.redirect === "string" && route.query.redirect.startsWith("/device") ? route.query.redirect : null;
      router.push(redirect ?? { name: "overview" });
    }
    if (phase !== "ready" && phase !== "connecting" && inDevice) router.push({ name: "welcome" });
  }
);

// Titre de l'onglet traduit à la volée.
watch(locale, () => {
  const title = route.meta?.title ? t(route.meta.title) : null;
  document.title = title ? `${title} · SkiuMouse` : "SkiuMouse";
});

// Lien de partage `#/?profile=…` : le profil rejoint « Sur cet ordinateur ».
async function importSharedProfile() {
  await router.isReady();
  const code = route.query.profile;
  if (typeof code !== "string") return;
  const { profile, ...query } = route.query;
  router.replace({ query });
  try {
    const p = await importProfileCode(code);
    toast(t("profiles.linkImported", { name: p.name }), {
      type: "success",
      duration: 5000,
      action: { label: t("profiles.linkSee"), run: () => router.push(device.phase === "ready" ? { name: "profiles" } : { name: "welcome", query: { redirect: "/device/profiles" } }) },
    });
  } catch {
    toast(t("profiles.linkError"), { type: "error", duration: 4000 });
  }
}

onMounted(() => {
  announceUpdate();
  importSharedProfile();
  // `?demo` dans l'URL lance directement la souris virtuelle (pratique en développement).
  if (new URLSearchParams(location.search).has("demo")) startDemo();
  else autoReconnect();
});
</script>

<style>
.page-enter-active,
.page-leave-active {
  transition: opacity 0.3s var(--ease), transform 0.4s var(--ease);
}
.page-enter-from {
  opacity: 0;
  transform: scale(0.99);
}
.page-leave-to {
  opacity: 0;
}
</style>
