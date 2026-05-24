<template>
  <div class="virtual-room-view flex flex-col bg-gray-900 w-full max-w-full overflow-hidden"
    :class="embed ? 'min-h-0 h-full' : 'min-h-0 flex-1 h-full'">
    <header
      class="shrink-0 flex items-center justify-between px-4 py-3 bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-600">
      <h1 class="text-lg font-semibold text-gray-900 dark:text-white">
        {{ room?.name || $t("virtualRoom.title") }}
      </h1>
      <div class="flex items-center gap-2">
        <select v-if="room?.scenes?.length > 1" :value="currentSceneIndex"
          class="px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white text-sm"
          @change="switchToScene(Number($event.target.value))">
          <option v-for="(s, i) in room.scenes" :key="s.id" :value="i">
            {{ s.name }}
          </option>
        </select>
        <!-- Có scene trước (đi bằng hotspot): Quay lại = về scene trước -->
        <button v-if="!hideBackLink && sceneStack.length > 0" type="button"
          class="px-3 py-2 text-sm text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white"
          @click="goBack">
          <i class="fas fa-arrow-left mr-1"></i> {{ $t("virtualRoom.backToPrevious") }}
        </button>
        <!-- Không có scene trước: Quay lại = về trang chủ -->
        <router-link v-else-if="!hideBackLink" to="/"
          class="px-3 py-2 text-sm text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white">
          <i class="fas fa-arrow-left mr-1"></i> {{ $t("virtualRoom.back") }}
        </router-link>
      </div>
    </header>

    <div v-if="loadError" class="flex-1 flex items-center justify-center p-8">
      <p class="text-red-500 dark:text-red-400">{{ loadError }}</p>
    </div>
    <div v-else-if="!effectiveRoomId && !initialRoom" class="flex-1 flex items-center justify-center p-8">
      <p class="text-gray-500 dark:text-slate-400">{{ $t("virtualRoom.roomNotFound") }}</p>
    </div>
    <div v-else-if="!room && !loading" class="flex-1 flex items-center justify-center p-8">
      <p class="text-gray-500 dark:text-slate-400">{{ $t("virtualRoom.roomNotFound") }}</p>
    </div>
    <div v-else-if="room && !room.scenes?.length" class="flex-1 flex items-center justify-center p-8">
      <p class="text-gray-500 dark:text-slate-400">{{ $t("virtualRoom.noScenes") }}</p>
    </div>
    <div v-else class="flex-1 relative w-full min-h-0 overflow-hidden max-w-full viewer-area"
      :style="embed ? 'min-height: 200px;' : ''">
      <div ref="viewerContainerRef"
        class="marzipano-viewer-wrap absolute inset-0 w-full h-full min-w-0 min-h-0 overflow-visible" />
      <div v-if="panoramaLoadingHint"
        class="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 px-4 py-2 rounded-lg bg-black/70 text-white text-sm pointer-events-none">
        {{ $t("virtualRoom.loadingPanorama") || "Đang tải ảnh 360°. File lớn có thể mất vài phút." }}
      </div>
      <ToolTip />
      <!-- Nút Quay lại neo góc trái trên scene khi đang ở scene thứ 2 (chuyển từ scene trước) -->
      <div v-if="!loading && room?.scenes?.length && sceneStack.length > 0"
        class="absolute top-4 left-4 z-10 pointer-events-none">
        <button type="button"
          class="viewer-back-btn pointer-events-auto px-4 py-2.5 rounded-lg bg-white/95 dark:bg-slate-800/95 text-gray-800 dark:text-slate-200 text-sm font-medium shadow-lg border-2 border-blue-500 dark:border-blue-400 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors animate-pulse-attract"
          @click="goBack">
          <i class="fas fa-arrow-left mr-1.5"></i> {{ $t("virtualRoom.backToPrevious") || "Quay lại" }}
        </button>
      </div>
      <!-- Go to hall khi không ở scene đầu -->
      <div v-if="!loading && room?.scenes?.length && currentSceneIndex > 0 && sceneStack.length === 0"
        class="absolute bottom-4 left-4 right-4 flex flex-wrap gap-2 justify-center pointer-events-none z-10">
        <div class="pointer-events-auto">
          <button type="button"
            class="px-3 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium shadow-lg hover:bg-blue-700 transition-colors"
            @click="goToHall">
            <i class="fas fa-home mr-1"></i> {{ $t("virtualRoom.goToHall") || "Về sảnh chính" }}
          </button>
        </div>
      </div>
      <LoadingOverlay v-if="loading" :show="true" :transparent="false" message="Loading..." />
    </div>

    <ResourceModal :visible="resourceModalVisible" :resource="selectedResource" @close="resourceModalVisible = false" />
    <ResourceGridModal
      :visible="resourceGridModalVisible"
      :resource="selectedGridResource"
      @close="resourceGridModalVisible = false"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, watch, computed, toRef } from "vue";
import { useRoute, useRouter } from "vue-router";
import { getAssetUrl } from "@/api/apiBase.js";
import { dashboardApi } from "@/api/dashboardApi.js";
import { useMarzipano } from "@/composables/useMarzipano.js";
import LoadingOverlay from "@/components/common/LoadingOverlay.vue";
import ToolTip from "@/components/common/ToolTip.vue";
import ResourceModal from "@/components/virtual-room/ResourceModal.vue";
import ResourceGridModal from "@/components/virtual-room/ResourceGridModal.vue";

const props = defineProps({
  /** When set, load this room instead of route.params.id (e.g. for homepage embed). */
  roomId: { type: String, default: "" },
  /** When true, hide the "Back" link (e.g. when embedded on homepage). */
  hideBackLink: { type: Boolean, default: false },
  /** When set, use this room data instead of fetching (e.g. admin preview with current hotspots). */
  initialRoom: { type: Object, default: null },
  /** When true, use compact height (fit in container) instead of full screen. */
  embed: { type: Boolean, default: false },
  /** When embed, callback when user clicks hotspot to go to another room (e.g. admin preview switches room in-place). */
  embedNavigateToRoom: { type: Function, default: null },
});

const route = useRoute();
const router = useRouter();
const effectiveRoomId = computed(() => props.roomId || route.params.id);
const viewerContainerRef = ref(null);
const resourceModalVisible = ref(false);
const selectedResource = ref(null);
const resourceGridModalVisible = ref(false);
const selectedGridResource = ref(null);

function openResource(resource) {
  if (!resource) return;
  if (resource.type === "LINK") {
    window.open(getAssetUrl(resource.url), "_blank", "noopener,noreferrer");
    return;
  }
  if (resource.type === "GRID" && (resource.gridItems?.length || resource.metadata?.items?.length)) {
    selectedGridResource.value = resource;
    resourceGridModalVisible.value = true;
    return;
  }
  selectedResource.value = resource;
  resourceModalVisible.value = true;
}

const {
  room,
  loading,
  loadError,
  panoramaLoadingHint,
  currentSceneIndex,
  sceneStack,
  switchToScene,
  goBack,
  goToHall,
  initializeMarzipano,
  setRoomAndReinit,
} = useMarzipano(viewerContainerRef, {
  roomId: effectiveRoomId,
  initialRoom: toRef(props, "initialRoom"),
  onResourceOpen: openResource,
  onNavigateToRoom: (roomId) => {
    if (props.embed) {
      if (typeof props.embedNavigateToRoom === "function") props.embedNavigateToRoom(roomId);
      return;
    }
    router.push({ name: "VirtualRoom", params: { id: roomId } });
  },
});

onMounted(() => {
  if (effectiveRoomId.value) {
    dashboardApi.recordView(`/virtual-room/${effectiveRoomId.value}`, effectiveRoomId.value);
  }
  initializeMarzipano();
});

watch(
  () => props.initialRoom,
  (newRoom) => {
    if (newRoom?.scenes?.length) setRoomAndReinit(newRoom);
  },
  { deep: true }
);
</script>

<style scoped>
/* Viewer container: stacking context so Marzipano layers order correctly (preview modal vs homepage) */
.marzipano-viewer-wrap {
  position: relative;
  z-index: 0;
}

/* Hotspot layer phải nổi trên panorama; trong preview modal thứ tự layer có thể bị đảo nên set rõ */
.marzipano-viewer-wrap :deep(div:has(> .marzipano-hotspot)) {
  z-index: 10;
  position: relative;
  pointer-events: none;
}

.marzipano-viewer-wrap :deep(.marzipano-hotspot) {
  pointer-events: auto;
  position: relative;
  z-index: 20;
}
</style>

<style>
/* Global: hotspot trong Marzipano – BAV theme (navy + vàng), hiệu ứng pulse */
.marzipano-hotspot {
  pointer-events: auto !important;
  position: relative;
  z-index: 20;
}

.marzipano-hotspot--bav {
  background: linear-gradient(145deg, rgba(12, 35, 64, 0.95) 0%, rgba(8, 24, 48, 0.98) 100%) !important;
  color: #e5c65c !important;
  border: 2px solid rgba(201, 162, 39, 0.6) !important;
  box-shadow:
    0 2px 12px rgba(0, 0, 0, 0.35),
    0 0 0 0 rgba(201, 162, 39, 0.4) !important;
  transition: transform 0.2s ease, box-shadow 0.25s ease, border-color 0.2s ease, color 0.2s ease;
}

.marzipano-hotspot--bav::before {
  content: "";
  position: absolute;
  inset: -6px;
  border-radius: 50%;
  border: 2px solid rgba(201, 162, 39, 0.45);
  animation: hotspot-ring 2s ease-out infinite;
  pointer-events: none;
}

.marzipano-hotspot--bav:hover {
  transform: scale(1.12);
  border-color: rgba(229, 198, 92, 0.9) !important;
  color: #f0d76e !important;
  box-shadow:
    0 4px 20px rgba(0, 0, 0, 0.4),
    0 0 24px rgba(201, 162, 39, 0.5) !important;
}

@keyframes hotspot-ring {
  0% {
    transform: scale(0.9);
    opacity: 0.75;
  }
  100% {
    transform: scale(1.35);
    opacity: 0;
  }
}

/* Hiệu ứng nháy thu hút cho nút Quay lại trên scene */
@keyframes pulse-attract {

  0%,
  100% {
    box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.5);
    opacity: 1;
  }

  50% {
    box-shadow: 0 0 0 12px rgba(59, 130, 246, 0);
    opacity: 0.95;
  }
}

.animate-pulse-attract {
  animation: pulse-attract 1.5s ease-in-out infinite;
}
</style>
