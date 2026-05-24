<template>
  <div v-if="visible" class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" role="dialog"
    aria-modal="true" @click.self="close">
    <div
      class="bg-white dark:bg-slate-800 rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden"
      @click.stop>
      <div class="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-slate-600">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-white">
          {{ resource?.title || $t("virtualRoom.resource") }}
        </h3>
        <button type="button" class="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-slate-300 rounded-lg"
          aria-label="Close" @click="close">
          <i class="fas fa-times w-5 h-5"></i>
        </button>
      </div>
      <div class="p-4 overflow-auto flex-1">
        <p v-if="resource?.description" class="text-sm text-gray-600 dark:text-slate-400 mb-3">
          {{ resource.description }}
        </p>
        <!-- LINK: show link to open in new tab -->
        <template v-if="resource?.type === 'LINK'">
          <a :href="resourceUrl" target="_blank" rel="noopener noreferrer"
            class="text-blue-600 dark:text-blue-400 hover:underline break-all">
            {{ resource.url }}
          </a>
          <p class="text-sm text-gray-500 dark:text-slate-500 mt-2">
            {{ $t("virtualRoom.opensInNewTab") }}
          </p>
        </template>
        <!-- IMAGE -->
        <img v-else-if="resource?.type === 'IMAGE'" :src="resourceUrl" :alt="resource.title || 'Image'"
          class="max-w-full h-auto rounded-lg" @error="imageError = true" />
        <p v-else-if="resource?.type === 'IMAGE' && imageError" class="text-red-500 text-sm">
          {{ $t("virtualRoom.failedToLoadImage") }}
        </p>
        <!-- VIDEO: iframe or video tag -->
        <template v-else-if="resource?.type === 'VIDEO'">
          <iframe v-if="isEmbedUrl(resource.url)" :src="resourceUrl" class="w-full aspect-video rounded-lg border-0"
            allowfullscreen title="Video" sandbox="allow-scripts allow-same-origin allow-presentation" />
          <template v-else>
            <video v-if="!videoError" :src="resourceUrl" controls class="w-full rounded-lg" @error="videoError = true">
              Your browser does not support the video tag.
            </video>
            <p v-if="videoError" class="text-red-500 text-sm">
              {{ $t("virtualRoom.failedToLoadVideo") }}
            </p>
          </template>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, computed } from "vue";
import { getAssetUrl } from "@/api/apiBase.js";

const props = defineProps({
  visible: { type: Boolean, default: false },
  resource: { type: Object, default: null },
});

const emit = defineEmits(["close"]);

const imageError = ref(false);
const videoError = ref(false);

const resourceUrl = computed(() =>
  props.resource?.url ? getAssetUrl(props.resource.url) : ""
);

function close() {
  emit("close");
}

function isEmbedUrl(url) {
  if (!url || typeof url !== "string") return false;
  return (
    url.includes("youtube.com/embed") ||
    url.includes("player.vimeo.com") ||
    url.includes("vimeo.com/video")
  );
}

watch(
  () => props.visible,
  (v) => {
    if (v) {
      imageError.value = false;
      videoError.value = false;
    }
  }
);
</script>
