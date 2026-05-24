<template>
  <Teleport to="body">
    <Transition name="grid-fade">
      <div
        v-if="visible && items.length > 0"
        class="resource-grid-modal fixed inset-0 z-100 flex flex-col bg-black/40 backdrop-blur-md"
        role="dialog"
        aria-modal="true"
        aria-label="Grid tài nguyên"
        @click.self="close"
      >
        <!-- Main panel: glassmorphism, vị trí giống thiết kế -->
        <div
          class="grid-panel flex-1 min-h-0 mx-4 mt-6 mb-4 rounded-3xl overflow-hidden flex flex-col shadow-2xl border border-white/20"
          style="background: rgba(255,255,255,0.1); backdrop-filter: blur(24px); -webkit-backdrop-filter: blur(24px);"
        >
          <!-- Header: title + close -->
          <div class="shrink-0 flex items-center justify-between px-5 py-3 border-b border-white/10">
            <span class="text-sm font-medium text-white/95">{{ resource?.title || $t('virtualRoom.resourceGrid') || 'Grid' }}</span>
            <button
              type="button"
              class="p-2.5 rounded-xl text-white/80 hover:text-white hover:bg-white/15 transition-colors"
              aria-label="Đóng"
              @click="close"
            >
              <i class="fas fa-times"></i>
            </button>
          </div>

          <!-- Content: trái = ảnh gốc + title, phải = mô tả chi tiết (giống The Met) -->
          <div class="flex-1 min-h-0 flex">
            <template v-if="currentItem">
              <!-- Cột trái: ảnh gốc + title -->
              <div class="shrink-0 flex flex-col w-[min(42%,320px)] min-w-0 border-r border-white/10 p-4 md:p-5">
                <div class="relative flex justify-center items-center rounded-2xl overflow-hidden bg-black/20 flex-1 min-h-[200px]" style="max-height: 50vh;">
                  <img
                    v-if="currentItem.type === 'IMAGE'"
                    :src="getAssetUrl(currentItem.url)"
                    :alt="currentItem.title || 'Image'"
                    class="max-h-[50vh] w-auto object-contain"
                    @error="imageError = true"
                  />
                  <p v-else-if="currentItem.type === 'IMAGE' && imageError" class="text-red-400 text-sm p-4">
                    {{ $t('virtualRoom.failedToLoadImage') }}
                  </p>
                  <video
                    v-else-if="currentItem.type === 'VIDEO'"
                    :src="getAssetUrl(currentItem.url)"
                    controls
                    class="max-h-[50vh] w-auto"
                  />
                  <div v-else class="text-white/70 text-sm p-4">{{ currentItem.title || currentItem.url }}</div>
                  <button
                    type="button"
                    class="absolute top-2 right-2 w-10 h-10 rounded-xl flex items-center justify-center text-white/95 bg-black/40 hover:bg-black/55 backdrop-blur-md border border-white/10 transition-colors"
                    aria-label="Mở rộng"
                    @click="openFullscreen"
                  >
                    <i class="fas fa-expand"></i>
                  </button>
                </div>
                <h2 class="mt-3 text-lg font-semibold text-white/95 truncate text-center">
                  {{ currentItem.title || getItemCaption(currentItem) || '—' }}
                </h2>
              </div>

              <!-- Cột phải: mô tả chi tiết -->
              <div class="flex-1 min-h-0 overflow-y-auto p-4 md:p-6 flex flex-col">
                <h3 class="text-xl md:text-2xl font-bold text-white/95 mb-1">
                  {{ currentItem.title || getItemCaption(currentItem) || '—' }}
                </h3>
                <div class="text-sm text-white/80 leading-relaxed whitespace-pre-wrap mt-2">
                  <p v-if="currentItem.description && String(currentItem.description).trim()">
                    {{ currentItem.description }}
                  </p>
                  <p v-else class="text-white/50 italic">
                    {{ $t('virtualRoom.noDescription') || 'Chưa có mô tả chi tiết.' }}
                  </p>
                </div>
              </div>
            </template>
          </div>

          <!-- Carousel: thu nhỏ trực tiếp trên wrapper, không thêm div lồng, chiếm ~50% chiều rộng và căn giữa -->
          <div
            class="shrink-0 flex items-center gap-2 justify-center px-4 py-3 border-t border-white/10 mx-auto rounded-[1.25rem]"
            style="background: rgba(0,0,0,0.25); backdrop-filter: blur(16px); width: 50%; max-width: 20rem;"
          >
            <button
              type="button"
              class="shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-white shadow border border-white/25 transition-all hover:scale-105 disabled:opacity-40 disabled:hover:scale-100 focus:outline-none focus:ring-2 focus:ring-white/40"
              style="background: rgba(255,255,255,0.2); backdrop-filter: blur(12px);"
              aria-label="Trước"
              :disabled="items.length <= 1"
              @click="prev"
            >
              <i class="fas fa-chevron-left text-sm"></i>
            </button>
            <div
              ref="carouselRef"
              class="flex gap-2 overflow-x-auto scroll-smooth scrollbar-thin min-w-0 flex-1 justify-center"
              style="width: 0; max-width: 13rem;"
            >
              <button
                v-for="(item, idx) in items"
                :key="item.id || idx"
                type="button"
                :data-index="idx"
                class="resource-grid-thumb shrink-0 flex flex-col items-center rounded-xl overflow-hidden border-2 transition-all focus:outline-none focus:ring-2 focus:ring-amber-400/60"
                :class="currentIndex === idx ? 'border-amber-400 ring-2 ring-amber-400/40 shadow-lg' : 'border-white/25 hover:border-white/45'"
                @click="goToIndex(idx)"
              >
                <div class="w-16 h-12 rounded-t-lg overflow-hidden bg-slate-700/50">
                  <img
                    v-if="item.type === 'IMAGE' && item.url"
                    :src="getAssetUrl(item.url)"
                    :alt="getItemCaption(item)"
                    class="w-full h-full object-cover"
                  />
                  <div v-else class="w-full h-full flex items-center justify-center text-white/80 text-sm">
                    <i class="fas fa-video"></i>
                  </div>
                </div>
                <span class="w-16 px-1 py-0.5 text-[10px] font-medium text-white/95 text-center line-clamp-2 leading-tight bg-white/5 rounded-b-lg">
                  {{ getItemCaption(item) }}
                </span>
              </button>
            </div>
            <button
              type="button"
              class="shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-white shadow border border-white/25 transition-all hover:scale-105 disabled:opacity-40 disabled:hover:scale-100 focus:outline-none focus:ring-2 focus:ring-white/40"
              style="background: rgba(255,255,255,0.2); backdrop-filter: blur(12px);"
              aria-label="Sau"
              :disabled="items.length <= 1"
              @click="next"
            >
              <i class="fas fa-chevron-right text-sm"></i>
            </button>
          </div>
          <!-- Pagination dots -->
          <div v-if="items.length > 1" class="shrink-0 flex justify-center gap-1.5 pb-2">
            <span
              v-for="(_, idx) in items"
              :key="idx"
              class="block h-1.5 rounded-full transition-all duration-200"
              :class="currentIndex === idx ? 'bg-amber-400 w-4' : 'bg-white/45 w-1.5 hover:bg-white/60'"
            />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { getAssetUrl } from '@/api/apiBase.js';

const props = defineProps({
  visible: { type: Boolean, default: false },
  /** Resource with type GRID and gridItems[] */
  resource: { type: Object, default: null },
});

const emit = defineEmits(['close']);

const carouselRef = ref(null);
const imageError = ref(false);

const items = computed(() => {
  const r = props.resource;
  if (!r) return [];
  const list = r.gridItems || r.metadata?.items || [];
  return Array.isArray(list) ? list : [];
});

const currentIndex = ref(0);
const currentItem = computed(() => items.value[currentIndex.value] ?? null);

function getItemCaption(item) {
  if (!item) return '—';
  if (item.title && String(item.title).trim()) return item.title.trim();
  if (item.description && String(item.description).trim()) return item.description.trim();
  if (item.url) return item.url.replace(/^.*\//, '').replace(/\.[^.]+$/, '') || '—';
  return '—';
}

function next() {
  if (items.value.length <= 1) return;
  currentIndex.value = (currentIndex.value + 1) % items.value.length;
  scrollThumbIntoView();
}

function prev() {
  if (items.value.length <= 1) return;
  currentIndex.value = currentIndex.value <= 0 ? items.value.length - 1 : currentIndex.value - 1;
  scrollThumbIntoView();
}

function goToIndex(idx) {
  currentIndex.value = idx;
  scrollThumbIntoView();
}

function carouselNext() {
  const el = carouselRef.value;
  if (el) el.scrollBy({ left: 140, behavior: 'smooth' });
}

function carouselPrev() {
  const el = carouselRef.value;
  if (el) el.scrollBy({ left: -140, behavior: 'smooth' });
}

function scrollThumbIntoView() {
  const el = carouselRef.value;
  if (!el) return;
  const thumb = el.querySelector(`[data-index="${currentIndex.value}"]`);
  if (thumb) thumb.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
}

function openFullscreen() {
  const item = currentItem.value;
  if (!item?.url || item.type !== 'IMAGE') return;
  window.open(getAssetUrl(item.url), '_blank');
}

function close() {
  emit('close');
}

watch(
  () => props.visible,
  (v) => {
    if (v) {
      currentIndex.value = 0;
      imageError.value = false;
    }
  }
);

watch(
  () => items.value.length,
  () => {
    currentIndex.value = Math.min(currentIndex.value, Math.max(0, items.value.length - 1));
  }
);
</script>

<style scoped>
.grid-fade-enter-active,
.grid-fade-leave-active {
  transition: opacity 0.25s ease;
}
.grid-fade-enter-from,
.grid-fade-leave-to {
  opacity: 0;
}

.scrollbar-thin {
  scrollbar-width: thin;
}
.scrollbar-thin::-webkit-scrollbar {
  height: 6px;
}
.scrollbar-thin::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.06);
  border-radius: 3px;
}
.scrollbar-thin::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.25);
  border-radius: 3px;
}
</style>
