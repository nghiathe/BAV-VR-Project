<template>
  <!-- Backdrop (mobile) -->
  <Transition name="fade">
    <div
      v-if="visible"
      class="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm md:hidden"
      @click="$emit('close')"
    />
  </Transition>

  <!-- Panel -->
  <Transition name="slide-panel">
    <aside
      v-if="visible"
      class="hotspot-panel fixed top-0 right-0 z-50 flex flex-col h-full w-80 max-w-[90vw]
             bg-[#0c1e36] border-l border-[#c9a227]/30 shadow-2xl"
      role="dialog"
      :aria-label="$t('virtualRoom.hotspotMenuTitle')"
    >
      <!-- Header -->
      <div class="shrink-0 flex items-center justify-between px-4 py-4 border-b border-[#c9a227]/20">
        <div class="flex items-center gap-2">
          <span class="w-7 h-7 rounded-full bg-[#c9a227]/15 flex items-center justify-center">
            <i class="fas fa-map-marker-alt text-[#c9a227] text-xs" />
          </span>
          <h2 class="text-sm font-semibold text-[#e5c65c] tracking-wide uppercase">
            {{ $t('virtualRoom.hotspotMenuTitle') }}
          </h2>
        </div>
        <button
          type="button"
          class="w-8 h-8 rounded-full flex items-center justify-center text-slate-400
                 hover:text-white hover:bg-white/10 transition-colors"
          @click="$emit('close')"
        >
          <i class="fas fa-times text-sm" />
        </button>
      </div>

      <!-- Search -->
      <div class="shrink-0 px-4 py-3 border-b border-[#c9a227]/10">
        <div class="relative">
          <i class="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs pointer-events-none" />
          <input
            v-model="searchQuery"
            type="text"
            :placeholder="$t('virtualRoom.hotspotSearchPlaceholder')"
            class="w-full pl-8 pr-8 py-2 rounded-lg border border-[#c9a227]/20
                   text-slate-200 placeholder-slate-500 text-sm outline-none
                   focus:border-[#c9a227]/60 transition-colors"
            style="background:rgba(255,255,255,0.07)"
          />
          <button
            v-if="searchQuery"
            type="button"
            class="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
            @click="searchQuery = ''"
          >
            <i class="fas fa-times-circle text-xs" />
          </button>
        </div>
      </div>

      <!-- List -->
      <div class="flex-1 overflow-y-auto py-2 scrollbar-thin">

        <!-- No room data -->
        <div v-if="!room?.scenes?.length"
          class="flex flex-col items-center justify-center py-12 px-4 text-center">
          <i class="fas fa-map-marker-alt text-3xl text-[#c9a227]/30 mb-3" />
          <p class="text-slate-500 text-sm">{{ $t('virtualRoom.hotspotEmpty') }}</p>
        </div>

        <!-- No search results -->
        <div v-else-if="searchQuery && visibleSceneGroups.length === 0"
          class="flex flex-col items-center justify-center py-12 px-4 text-center">
          <i class="fas fa-search text-3xl text-slate-600 mb-3" />
          <p class="text-slate-500 text-sm">
            {{ $t('virtualRoom.hotspotNoResults', { query: searchQuery }) }}
          </p>
        </div>

        <!-- Scene groups (ALL scenes, with or without hotspots) -->
        <template v-else>
          <div
            v-for="group in visibleSceneGroups"
            :key="group.sceneId"
            class="mb-1"
          >
            <!-- Scene header — clickable to navigate to scene -->
            <button
              type="button"
              class="scene-header w-full flex items-center gap-2 px-4 py-2 sticky top-0
                     transition-colors text-left"
              :class="group.sceneIndex === currentSceneIndex
                ? 'bg-[#0c1e36]/95 backdrop-blur-sm'
                : 'bg-[#0c1e36]/95 backdrop-blur-sm hover:bg-[#c9a227]/8'"
              @click="onSceneClick(group.sceneIndex)"
            >
              <span
                class="flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold transition-colors"
                :class="group.sceneIndex === currentSceneIndex
                  ? 'bg-[#c9a227] text-[#0c1e36]'
                  : 'bg-white/10 text-slate-400'"
              >
                {{ group.sceneIndex + 1 }}
              </span>
              <span
                class="flex-1 text-xs font-semibold truncate transition-colors"
                :class="group.sceneIndex === currentSceneIndex ? 'text-[#e5c65c]' : 'text-slate-400 group-hover:text-slate-200'"
              >
                {{ group.sceneName }}
              </span>
              <!-- Badges -->
              <span
                v-if="group.sceneIndex === currentSceneIndex"
                class="flex-shrink-0 text-[10px] text-[#c9a227] font-medium"
              >
                {{ $t('virtualRoom.hotspotCurrentScene') }}
              </span>
              <span
                v-else
                class="flex-shrink-0 text-[10px] text-slate-600"
              >
                <i class="fas fa-arrow-right" />
              </span>
            </button>

            <!-- Hotspot items for this scene -->
            <template v-if="group.hotspots.length > 0">
              <button
                v-for="hotspot in group.hotspots"
                :key="hotspot.id"
                type="button"
                class="hotspot-item w-full flex items-center gap-3 px-4 py-2.5 text-left
                       transition-colors group"
                :class="hotspot.id === highlightedHotspotId ? 'bg-[#c9a227]/10' : 'hover:bg-white/6'"
                @click="onHotspotClick(hotspot, group.sceneIndex)"
              >
                <!-- Icon -->
                <span
                  class="shrink-0 w-8 h-8 rounded-full flex items-center justify-center border transition-colors"
                  :class="hotspot.actionType === 'SCENE'
                    ? 'bg-[#0c2340]/80 border-[#c9a227]/40 group-hover:border-[#c9a227]/80'
                    : 'bg-[#1a3a5c]/80 border-sky-400/30 group-hover:border-sky-400/60'"
                >
                  <i
                    :class="[
                      'text-xs',
                      hotspot.actionType === 'SCENE'
                        ? `fas ${getArrowIcon(hotspot.arrowDirection)} text-[#e5c65c]`
                        : 'fas fa-info-circle text-sky-400'
                    ]"
                  />
                </span>

                <!-- Label & type -->
                <div class="flex-1 min-w-0">
                  <p class="text-sm text-slate-200 truncate font-medium leading-tight group-hover:text-white">
                    {{ hotspot.label || hotspot.title || $t('virtualRoom.hotspot') }}
                  </p>
                  <p class="text-xs text-slate-500 mt-0.5">
                    {{
                      hotspot.actionType === 'SCENE'
                        ? $t('virtualRoom.hotspotTypeScene')
                        : $t('virtualRoom.hotspotTypeResource')
                    }}
                  </p>
                </div>

                <!-- Arrow -->
                <i class="fas fa-crosshairs text-xs text-slate-600 group-hover:text-[#c9a227] transition-colors shrink-0" />
              </button>
            </template>

            <!-- Scene has no hotspots (only show when not searching) -->
            <div
              v-else-if="!searchQuery"
              class="px-4 py-2 pl-11"
            >
              <p class="text-xs text-slate-600 italic">{{ $t('virtualRoom.sceneNoHotspots') }}</p>
            </div>
          </div>
        </template>
      </div>

      <!-- Footer -->
      <div class="shrink-0 px-4 py-2.5 border-t border-[#c9a227]/10 flex items-center justify-between text-xs text-slate-500">
        <span>
          {{ room?.scenes?.length || 0 }} {{ $t('virtualRoom.scene') }}(s)
        </span>
        <span v-if="allHotspots.length > 0">
          {{ searchQuery ? filteredHotspots.length + ' / ' : '' }}{{ allHotspots.length }} {{ $t('virtualRoom.hotspot') }}(s)
        </span>
      </div>
    </aside>
  </Transition>
</template>

<script setup>
import { ref, computed } from 'vue';

const props = defineProps({
  visible: { type: Boolean, default: false },
  room: { type: Object, default: null },
  currentSceneIndex: { type: Number, default: 0 },
  highlightedHotspotId: { type: String, default: null },
});

const emit = defineEmits(['close', 'navigate']);

const searchQuery = ref('');

function getArrowIcon(direction) {
  const d = (direction || 'up').toLowerCase();
  if (['down', 'left', 'right'].includes(d)) return `fa-arrow-${d}`;
  return 'fa-arrow-up';
}

/** Tất cả hotspot từ tất cả scene, kèm thông tin scene */
const allHotspots = computed(() => {
  if (!props.room?.scenes?.length) return [];
  return props.room.scenes.flatMap((scene, sceneIndex) =>
    (scene.hotspots || []).map((h) => ({ ...h, _sceneIndex: sceneIndex, _sceneName: scene.name }))
  );
});

/** Hotspot sau khi lọc theo search query */
const filteredHotspots = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  if (!q) return allHotspots.value;
  return allHotspots.value.filter((h) => {
    const label = (h.label || h.title || '').toLowerCase();
    const sceneName = (h._sceneName || '').toLowerCase();
    return label.includes(q) || sceneName.includes(q);
  });
});

/**
 * Danh sách scene hiển thị:
 * - Khi không search: TOÀN BỘ scene (kể cả scene 0 hotspot)
 * - Khi search: chỉ scene có hotspot khớp query
 */
const visibleSceneGroups = computed(() => {
  if (!props.room?.scenes?.length) return [];
  const q = searchQuery.value.trim();

  return props.room.scenes
    .map((scene, sceneIndex) => {
      const hotspots = q
        ? filteredHotspots.value.filter((h) => h._sceneIndex === sceneIndex)
        : (scene.hotspots || []);
      return { sceneId: scene.id, sceneIndex, sceneName: scene.name, hotspots };
    })
    .filter((g) => !q || g.hotspots.length > 0); // khi search, ẩn scene không khớp
});

function onHotspotClick(hotspot, sceneIndex) {
  emit('navigate', { hotspot, sceneIndex });
  emit('close');
}

function onSceneClick(sceneIndex) {
  emit('navigate', { hotspot: null, sceneIndex });
  emit('close');
}
</script>

<style scoped>
.hotspot-panel {
  will-change: transform;
}

/* Slide-in from right */
.slide-panel-enter-active,
.slide-panel-leave-active {
  transition: transform 0.28s cubic-bezier(0.4, 0, 0.2, 1);
}
.slide-panel-enter-from,
.slide-panel-leave-to {
  transform: translateX(100%);
}

/* Backdrop fade */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.25s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* Custom thin scrollbar */
.scrollbar-thin {
  scrollbar-width: thin;
  scrollbar-color: rgba(201, 162, 39, 0.25) transparent;
}
.scrollbar-thin::-webkit-scrollbar { width: 4px; }
.scrollbar-thin::-webkit-scrollbar-track { background: transparent; }
.scrollbar-thin::-webkit-scrollbar-thumb {
  background: rgba(201, 162, 39, 0.25);
  border-radius: 9999px;
}
.scrollbar-thin::-webkit-scrollbar-thumb:hover {
  background: rgba(201, 162, 39, 0.45);
}

.scene-header { cursor: pointer; }
.hover\:bg-white\/6:hover { background-color: rgba(255,255,255,0.06); }
.hover\:bg-\[#c9a227\]\/8:hover { background-color: rgba(201,162,39,0.08); }
</style>
