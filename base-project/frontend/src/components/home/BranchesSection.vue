<template>
  <section id="home-branches"
    class="branches-section relative h-screen min-h-screen flex flex-col justify-center py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8 bg-[#f5f0e6] dark:bg-[#1a2332] overflow-hidden border-t border-[#3d3228]/15 dark:border-[#2a241c]/20"
    aria-labelledby="branches-heading">
    <!-- Gradient borders (left/right) – tông vàng/navy đồng bộ với site -->
    <div class="branches-border branches-border-left absolute left-0 top-0 bottom-0 w-px pointer-events-none"
      aria-hidden="true" />
    <div class="branches-border branches-border-right absolute right-0 top-0 bottom-0 w-px pointer-events-none"
      aria-hidden="true" />

    <div class="max-w-[90rem] mx-auto flex flex-col lg:flex-row lg:items-center lg:gap-12 xl:gap-16 w-full flex-1">
      <!-- Left: text + CTA -->
      <div class="branches-content shrink-0 lg:max-w-[40%] xl:max-w-[40%]">
        <h2 id="branches-heading"
          class="text-2xl sm:text-3xl md:text-4xl lg:text-[2.5rem] font-bold text-[#0c2340] dark:text-[#f5f0e6] leading-tight tracking-tight mb-4"
          style="font-family: 'Instrument Sans', sans-serif">
          {{ $t('home.branchesTitle') }}
        </h2>
        <p class="text-base sm:text-lg text-[#4a5f7f] dark:text-[#94a3b8] max-w-xl mb-8"
          style="font-family: 'Instrument Sans', sans-serif">
          {{ $t('home.branchesDescription') }}
        </p>
        <a :href="portalUrl" target="_blank" rel="noopener noreferrer"
          class="branches-cta inline-flex items-center justify-center gap-2 px-6 py-3 rounded border-2 border-[#c9a227] bg-[#c9a227] text-[#0c2340] font-semibold text-sm tracking-wide uppercase transition-all focus:outline-none focus:ring-2 focus:ring-[#c9a227] focus:ring-offset-2 focus:ring-offset-[#f5f0e6] dark:focus:ring-offset-[#1a2332] hover:bg-[#d4af37] hover:border-[#d4af37] dark:text-[#0c2340]"
          style="font-family: 'Instrument Sans', sans-serif">
          <span>{{ $t('home.portalLinkShort') }}</span>
          <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
            stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
            <polyline points="15 3 21 3 21 9" />
            <line x1="10" y1="14" x2="21" y2="3" />
          </svg>
        </a>
        <!-- Lịch sử hình thành và phát triển (6 dòng + Xem thêm → dialog) -->
        <div class="branches-history mt-8 max-w-xl">
          <p class="text-sm font-semibold text-[#0c2340] dark:text-[#e5c65c] mb-2"
            style="font-family: 'Instrument Sans', sans-serif">
            {{ $t('home.historyTitle') }}
          </p>
          <p
            class="history-intro text-sm text-[#4a5f7f] dark:text-[#94a3b8] leading-relaxed line-clamp-6 whitespace-pre-line">
            {{ historyIntroText }}
          </p>
          <button type="button"
            class="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded border border-[#c9a227] bg-transparent text-[#0c2340] dark:text-[#e5c65c] font-medium text-sm hover:bg-[#c9a227]/10 focus:outline-none focus:ring-2 focus:ring-[#c9a227] focus:ring-offset-2 dark:focus:ring-offset-[#1a2332] transition-colors"
            style="font-family: 'Instrument Sans', sans-serif" @click="showHistoryDialog = true">
            {{ $t('home.readMore') }}
            <i class="fas fa-external-link-alt w-3 h-3 shrink-0" aria-hidden="true"></i>
          </button>
        </div>
      </div>

      <!-- Right: 3 vertical image panels (horizontal scroll on mobile, fit on desktop) -->
      <div class="branches-gallery-wrap relative mt-10 lg:mt-0 flex-1 min-w-0 max-w-full">
        <!-- Mũi tên trái/phải – chỉ hiện trên mobile -->
        <button type="button"
          class="branches-arrow branches-arrow-prev absolute left-0 top-1/2 -translate-y-1/2 z-10 w-10 h-10 lg:hidden flex items-center justify-center rounded-full bg-[#0c2340]/90 dark:bg-[#1a2332]/95 text-[#e5c65c] border-2 border-[#c9a227]/60 shadow-lg hover:bg-[#0c2340] dark:hover:bg-[#162238] focus:outline-none focus:ring-2 focus:ring-[#c9a227] focus:ring-offset-2 focus:ring-offset-[#f5f0e6] dark:focus:ring-offset-[#1a2332] transition-colors"
          :aria-label="$t('home.galleryPrev')" @click="scrollGallery(-1)">
          <i class="fas fa-chevron-left w-5 h-5" aria-hidden="true"></i>
        </button>
        <button type="button"
          class="branches-arrow branches-arrow-next absolute right-0 top-1/2 -translate-y-1/2 z-10 w-10 h-10 lg:hidden flex items-center justify-center rounded-full bg-[#0c2340]/90 dark:bg-[#1a2332]/95 text-[#e5c65c] border-2 border-[#c9a227]/60 shadow-lg hover:bg-[#0c2340] dark:hover:bg-[#162238] focus:outline-none focus:ring-2 focus:ring-[#c9a227] focus:ring-offset-2 focus:ring-offset-[#f5f0e6] dark:focus:ring-offset-[#1a2332] transition-colors"
          :aria-label="$t('home.galleryNext')" @click="scrollGallery(1)">
          <i class="fas fa-chevron-right w-5 h-5" aria-hidden="true"></i>
        </button>

        <div ref="galleryEl"
          class="branches-gallery mt-0 flex justify-center lg:justify-end min-w-0 max-w-full overflow-x-auto overflow-y-visible lg:overflow-visible scroll-smooth snap-x snap-mandatory"
          @scroll="onGalleryScroll">
          <div
            class="branches-gallery-inner flex flex-nowrap gap-2 sm:gap-3 md:gap-4 rounded-2xl p-2 sm:p-3 pr-6 lg:pr-3 bg-[#e8e2d8] dark:bg-[#162238] border border-[#3d3228]/15 dark:border-[#2a241c]/25 w-max max-w-none lg:w-full lg:max-w-none">
            <component :is="branch.link ? 'a' : 'div'" v-for="branch in branches" :key="branch.id"
              :href="branch.link || undefined"
              class="branches-panel group flex flex-col rounded-xl overflow-hidden border border-[#3d3228]/25 dark:border-[#2a241c]/40 hover:border-[#c9a227]/60 transition-colors focus:outline-none focus:ring-2 focus:ring-[#c9a227] focus:ring-offset-2 focus:ring-offset-[#f5f0e6] dark:focus:ring-offset-[#1a2332] snap-center snap-always shrink-0"
              :class="branch.panelClass">
              <div class="branches-panel-image relative aspect-3/4 min-h-[200px] overflow-hidden">
                <img :src="branch.image" :alt="branch.name"
                  class="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                  loading="lazy" @error="(e) => (e.target.src = '/banking.jpg')" />
                <div
                  class="absolute inset-0 bg-linear-to-t from-[#0c2340]/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity dark:from-black/70"
                  aria-hidden="true" />
              </div>
              <div
                class="branches-panel-caption absolute bottom-0 left-0 right-0 px-3 py-3 text-white text-sm font-semibold pointer-events-none"
                style="font-family: 'Instrument Sans', sans-serif">
                {{ branch.name }}
              </div>
            </component>
          </div>
        </div>
      </div>
    </div>

    <!-- Dialog: toàn bộ nội dung Lịch sử hình thành và phát triển -->
    <Teleport to="body">
      <Transition name="dialog">
        <div v-if="showHistoryDialog" class="fixed inset-0 z-[100] flex items-center justify-center p-4" role="dialog"
          aria-modal="true" aria-labelledby="history-dialog-title">
          <div class="absolute inset-0 bg-black/60 dark:bg-black/70" @click="showHistoryDialog = false"
            aria-hidden="true" />
          <div
            class="relative w-full max-w-2xl max-h-[85vh] flex flex-col rounded-xl bg-[#f5f0e6] dark:bg-[#1a2332] border border-[#3d3228]/20 dark:border-[#2a241c]/40 shadow-2xl">
            <div
              class="flex items-center justify-between shrink-0 px-4 py-3 border-b border-[#3d3228]/15 dark:border-[#2a241c]/25">
              <h2 id="history-dialog-title" class="text-lg font-bold text-[#0c2340] dark:text-[#f5f0e6]"
                style="font-family: 'Instrument Sans', sans-serif">
                {{ $t('home.historyTitle') }}
              </h2>
              <button type="button"
                class="w-10 h-10 flex items-center justify-center rounded-lg text-[#4a5f7f] dark:text-[#94a3b8] hover:bg-[#3d3228]/10 dark:hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-[#c9a227]"
                @click="showHistoryDialog = false" :aria-label="$t('common.close')">
                <i class="fas fa-times w-5 h-5" aria-hidden="true"></i>
              </button>
            </div>
            <div
              class="flex-1 overflow-y-auto px-4 py-4 text-sm text-[#4a5f7f] dark:text-[#94a3b8] leading-relaxed whitespace-pre-line">
              {{ historyFullText }}
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </section>
</template>

<script setup>
import { useI18n } from 'vue-i18n';
import { computed, ref, watch, onMounted, onUnmounted } from 'vue';
import { useSettings, DEFAULT_HISTORY_FULL_TEXT_EN } from '@/composables/useSettings';

const props = defineProps({
  portalUrl: { type: String, default: 'https://www.hvnh.edu.vn/' },
});

const { t: $t, locale } = useI18n();
const { settings, ensureLoaded, defaultSettings } = useSettings();

ensureLoaded();

const showHistoryDialog = ref(false);
const defaultHistoryTextVi = () => defaultSettings().content?.historyFullText || '';

/** Chọn nội dung lịch sử theo locale: VI dùng settings/default VI, EN dùng bản dịch tiếng Anh */
const historyFullText = computed(() => {
  if (locale.value !== 'vi') return DEFAULT_HISTORY_FULL_TEXT_EN;
  return settings.value?.content?.historyFullText?.trim() || defaultHistoryTextVi();
});
const historyIntroText = computed(() => historyFullText.value);

const galleryEl = ref(null);
const AUTO_PLAY_INTERVAL_MS = 4000;
let autoPlayTimer = null;

function scrollGallery(direction) {
  const el = galleryEl.value;
  if (!el) return;
  const step = Math.max(el.clientWidth * 0.85, 280);
  el.scrollBy({ left: direction * step, behavior: 'smooth' });
  resetAutoPlay();
}

function onGalleryScroll() {
  resetAutoPlay();
}

function startAutoPlay() {
  stopAutoPlay();
  autoPlayTimer = setInterval(() => {
    const el = galleryEl.value;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    if (scrollWidth <= clientWidth) return; // desktop: không cuộn, bỏ qua
    const nearEnd = scrollLeft + clientWidth >= scrollWidth - 20;
    if (nearEnd) {
      el.scrollTo({ left: 0, behavior: 'smooth' });
    } else {
      el.scrollBy({ left: Math.max(el.clientWidth * 0.85, 280), behavior: 'smooth' });
    }
  }, AUTO_PLAY_INTERVAL_MS);
}

function stopAutoPlay() {
  if (autoPlayTimer) {
    clearInterval(autoPlayTimer);
    autoPlayTimer = null;
  }
}

function resetAutoPlay() {
  startAutoPlay();
}

watch(showHistoryDialog, (open) => {
  if (typeof document === 'undefined') return;
  document.body.style.overflow = open ? 'hidden' : '';
});

onMounted(() => {
  startAutoPlay();
});

onUnmounted(() => {
  stopAutoPlay();
});

const branches = computed(() => [
  {
    id: 'phu-yen',
    name: $t('home.branchPhuYen'),
    image: '/branch-phu-yen.jpg',
    link: null,
    panelClass: 'w-[78vw] sm:w-[72vw] md:w-[220px] lg:w-[28%] min-w-0 lg:min-w-[80px]',
  },
  {
    id: 'bac-ninh',
    name: $t('home.branchBacNinh'),
    image: '/branch-bac-ninh.jpg',
    link: null,
    panelClass: 'w-[78vw] sm:w-[72vw] md:w-[260px] lg:w-[36%] min-w-0 lg:min-w-[100px]',
  },
  {
    id: 'son-tay',
    name: $t('home.branchSonTay'),
    image: '/branch-son-tay.jpg',
    link: null,
    panelClass: 'w-[78vw] sm:w-[72vw] md:w-[220px] lg:w-[28%] min-w-0 lg:min-w-[80px]',
  },
]);
</script>

<style scoped>
.branches-border-left {
  background: linear-gradient(180deg, transparent, rgba(201, 162, 39, 0.35), rgba(12, 35, 64, 0.4), transparent);
}

.branches-border-right {
  background: linear-gradient(180deg, transparent, rgba(12, 35, 64, 0.4), rgba(201, 162, 39, 0.35), transparent);
}

.branches-gallery {
  -webkit-overflow-scrolling: touch;
}

.branches-panel {
  position: relative;
}

.branches-panel-caption {
  background: linear-gradient(to top, rgba(12, 35, 64, 0.9), transparent);
}

.dark .branches-panel-caption {
  background: linear-gradient(to top, rgba(0, 0, 0, 0.85), transparent);
}

/* Dialog transition */
.dialog-enter-active,
.dialog-leave-active {
  transition: opacity 0.2s ease;
}

.dialog-enter-active .relative,
.dialog-leave-active .relative {
  transition: transform 0.2s ease;
}

.dialog-enter-from,
.dialog-leave-to {
  opacity: 0;
}

.dialog-enter-from .relative,
.dialog-leave-to .relative {
  transform: scale(0.98);
}
</style>
