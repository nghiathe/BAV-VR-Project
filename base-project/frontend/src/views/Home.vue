<template>
  <div class="home-page relative flex flex-col flex-1 w-full min-h-screen">
    <HeroSection
      :is-dark="isDark"
      :default-room-id="defaultRoomId"
      :loading="loading"
      :portal-url="portalUrl"
      @enter-room="enterVirtualRoom"
    />
    <div ref="branchesWrap" class="section-fade-wrap">
      <BranchesSection :portal-url="portalUrl" />
    </div>

    <footer class="footer-section mt-0">
      <AppFooter />
    </footer>

    <!-- Sticky CTA: neo top center khi scroll đến section branches -->
    <Transition name="sticky-cta">
      <div
        v-show="showStickyCta"
        class="fixed top-4 left-1/2 -translate-x-1/2 z-50 flex justify-center pointer-events-none"
        aria-hidden="true"
      >
        <button
          type="button"
          class="sticky-cta-btn pointer-events-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full text-sm font-semibold shadow-lg transition-all focus:outline-none focus:ring-2 focus:ring-[#c9a227] focus:ring-offset-2 focus:ring-offset-[#f5f0e6] dark:focus:ring-offset-[#1a2332] disabled:opacity-60"
          :disabled="!defaultRoomId || loading"
          @click="enterVirtualRoom"
        >
          <span>{{ loading ? $t('home.loading') : $t('home.heroCta') }}</span>
          <span v-if="defaultRoomId && !loading" aria-hidden="true">→</span>
        </button>
      </div>
    </Transition>

    <!-- Light/Dark/Language: float top right -->
    <div
      class="fixed top-4 right-4 z-60 flex items-center gap-1.5 p-1.5 rounded-full bg-white/90 dark:bg-[#1a2332]/90 border border-[#3d3228]/15 dark:border-[#2a241c]/30 shadow-lg backdrop-blur-sm"
      role="group"
      aria-label="Theme and language"
    >
      <button
        type="button"
        class="flex items-center justify-center w-9 h-9 rounded-full text-[#0c2340] dark:text-[#94a3b8] hover:bg-[#e8e2d8] dark:hover:bg-[#162238] hover:text-[#0c2340] dark:hover:text-[#f5f0e6] focus:outline-none focus:ring-2 focus:ring-[#c9a227] focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-[#1a2332] transition-colors"
        :class="{ 'bg-[#e5c65c]/30 text-[#0c2340] dark:text-[#f5f0e6]': !isDark }"
        :aria-label="$t('common.lightMode')"
        :title="$t('common.lightMode')"
        @click="setTheme(false)"
      >
        <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </svg>
      </button>
      <button
        type="button"
        class="flex items-center justify-center w-9 h-9 rounded-full text-[#0c2340] dark:text-[#94a3b8] hover:bg-[#e8e2d8] dark:hover:bg-[#162238] hover:text-[#0c2340] dark:hover:text-[#f5f0e6] focus:outline-none focus:ring-2 focus:ring-[#c9a227] focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-[#1a2332] transition-colors"
        :class="{ 'bg-[#1a3a5c]/50 text-[#f5f0e6]': isDark }"
        :aria-label="$t('common.darkMode')"
        :title="$t('common.darkMode')"
        @click="setTheme(true)"
      >
        <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      </button>
      <div class="w-px h-5 bg-[#3d3228]/25 dark:bg-[#2a241c]/40" aria-hidden="true" />
      <button
        type="button"
        class="flex items-center justify-center min-w-9 h-9 px-2 rounded-full text-xs font-semibold text-[#0c2340] dark:text-[#94a3b8] hover:bg-[#e8e2d8] dark:hover:bg-[#162238] hover:text-[#0c2340] dark:hover:text-[#f5f0e6] focus:outline-none focus:ring-2 focus:ring-[#c9a227] focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-[#1a2332] transition-colors"
        :class="{ 'bg-[#c9a227]/20 text-[#0c2340] dark:text-[#f5f0e6]': currentLocale === 'vi' }"
        :aria-label="$t('common.changeLanguage')"
        :title="$t('common.changeLanguage')"
        @click="cycleLocale"
      >
        {{ currentLocale === 'vi' ? 'VI' : 'EN' }}
      </button>
    </div>

    <!-- Back to top: bottom right, khi đang xem section branches -->
    <Transition name="back-to-top">
      <button
        v-show="showBackToTop"
        type="button"
        class="fixed bottom-6 right-6 z-50 flex items-center justify-center w-12 h-12 rounded-full bg-[#0c2340] dark:bg-[#1a2332] text-[#f5f0e6] border-2 border-[#c9a227]/50 shadow-lg hover:bg-[#1a3a5c] hover:border-[#c9a227] focus:outline-none focus:ring-2 focus:ring-[#c9a227] focus:ring-offset-2 focus:ring-offset-[#f5f0e6] dark:focus:ring-offset-[#1a2332] transition-colors"
        :aria-label="$t('home.backToTop')"
        @click="scrollToTop"
      >
        <span class="text-lg leading-none" aria-hidden="true">↑</span>
      </button>
    </Transition>

    <!-- Video intro sau khi bấm "Bắt đầu tham quan"; hotspot trong video dẫn vào scene đầu tiên -->
    <TourIntro v-if="showIntro" :room-id="defaultRoomId" @enter="goToFirstScene" @close="closeIntro" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useI18n } from 'vue-i18n';
import i18n from '@/i18n';
import { useTheme } from '@/composables/useTheme';
import { virtualRoomApi } from '@/api/virtualRoomApi.js';
import { dashboardApi } from '@/api/dashboardApi.js';
import { scheduleWhenIdle, preloadSceneImagesForRoom } from '@/composables/usePreloadSceneImages.js';
import HeroSection from '@/components/home/HeroSection.vue';
import BranchesSection from '@/components/home/BranchesSection.vue';
import TourIntro from '@/components/home/TourIntro.vue';
import AppFooter from '@/components/common/AppFooter.vue';

const route = useRoute();
const router = useRouter();
const { t: $t, locale } = useI18n();
const { isDark, setTheme } = useTheme();

const currentLocale = computed(() =>
  typeof locale === 'object' && 'value' in locale ? locale.value : locale
);

function setLocale(lang) {
  if (typeof i18n.global.locale === 'object' && 'value' in i18n.global.locale) {
    i18n.global.locale.value = lang;
  } else {
    i18n.global.locale = lang;
  }
  localStorage.setItem('language', lang);
}

function cycleLocale() {
  const next = currentLocale.value === 'vi' ? 'en' : 'vi';
  setLocale(next);
}

gsap.registerPlugin(ScrollTrigger);

const defaultRoomId = ref(null);
const loading = ref(true);
const loadError = ref(null);
const branchesWrap = ref(null);
const showStickyCta = ref(false);
const showBackToTop = ref(false);

const portalUrl = 'https://www.hvnh.edu.vn/';

// Intro gắn với ?intro=1 để nút Back của trình duyệt đóng intro thay vì rời trang
const showIntro = computed(
  () => route.name === 'Home' && route.query.intro === '1' && (loading.value || !!defaultRoomId.value)
);

function enterVirtualRoom() {
  if (!defaultRoomId.value || loading.value) return;
  router.push({ name: 'Home', query: { intro: '1' } });
}

// replace: Back từ phòng 360° về thẳng trang chủ, không chiếu lại intro
function goToFirstScene() {
  if (!defaultRoomId.value) return;
  router.replace({ name: 'VirtualRoom', params: { id: String(defaultRoomId.value) } });
}

function closeIntro() {
  router.replace({ name: 'Home' });
}

function scrollToTop() {
  const scroller = document.getElementById('main-scroll');
  if (scroller) scroller.scrollTo({ top: 0, behavior: 'smooth' });
}

onMounted(async () => {
  dashboardApi.recordView('/');
  loading.value = true;
  loadError.value = null;
  try {
    const rooms = await virtualRoomApi.getRooms();
    const list = Array.isArray(rooms) ? rooms : [];
    const mainRoom = list.find((r) => r.isMain);
    const fallback = list.length > 0 ? list[0] : null;
    defaultRoomId.value = mainRoom?.id ?? fallback?.id ?? null;
    // Preload có chọn lọc (scene đầu full + preview các scene còn lại) khi browser rảnh
    if (defaultRoomId.value) {
      scheduleWhenIdle(() => {
        preloadSceneImagesForRoom(defaultRoomId.value, {
          firstSceneFull: true,
          otherScenesPreviewOnly: true,
        });
      });
    }
  } catch (e) {
    loadError.value = e?.message || 'Failed to load.';
  } finally {
    loading.value = false;
  }
  await nextTick();
  // Scroll trong app nằm ở #main-scroll (BaseLayout). Đợi layout xong rồi mới tạo ScrollTrigger (GSAP docs).
  setTimeout(() => {
    setupSectionFadeIn();
    // Refresh lại vị trí sau khi content/layout ổn định (docs: "Loading new content but not refreshing")
    setTimeout(() => ScrollTrigger.refresh(), 100);
  }, 50);
});

function setupSectionFadeIn() {
  const el = branchesWrap.value;
  if (!el) return;

  // Theo GSAP: dùng fromTo() để rõ from/to, scroller là selector hoặc element, once: true = chỉ chạy 1 lần
  // start: "top bottom" = khi top của trigger chạm bottom của vùng nhìn scroller (vừa vào viewport)
  const scroller = document.getElementById('main-scroll');
  if (!scroller) return;

  gsap.fromTo(
    el,
    { opacity: 0, y: 72, scale: 0.98 },
    {
      opacity: 1,
      y: 0,
      scale: 1,
      duration: 1.15,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: el,
        scroller,
        start: 'top bottom',
        end: 'top 75%',
        once: true,
        // markers: true, // bật để debug vị trí start/end
      },
    }
  );

  // Hiện sticky CTA (neo top center) + back to top ngay khi BranchesSection bắt đầu vào viewport
  ScrollTrigger.create({
    trigger: el,
    scroller,
    start: 'top bottom',
    end: 'bottom top',
    onEnter: () => {
      showStickyCta.value = true;
      showBackToTop.value = true;
    },
    onLeaveBack: () => {
      showStickyCta.value = false;
      showBackToTop.value = false;
    },
  });

  window.addEventListener('resize', onResizeRefresh);
}

function onResizeRefresh() {
  ScrollTrigger.refresh();
}

onBeforeUnmount(() => {
  window.removeEventListener('resize', onResizeRefresh);
  ScrollTrigger.getAll().forEach((t) => t.kill());
});
</script>

<style scoped>
.home-page {
  --bav-navy: #0c2340;
  --bav-gold: #c9a227;
}

.sticky-cta-btn {
  position: relative;
  overflow: hidden;
  background: linear-gradient(135deg, #d4af37 0%, #e8c547 50%, #f0d054 100%);
  color: #0c2340;
  border: 1px solid rgba(255, 255, 255, 0.5);
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.2), 0 0 20px rgba(201, 162, 39, 0.3);
}
.sticky-cta-btn::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: linear-gradient(105deg,
    transparent 0%,
    transparent 30%,
    rgba(255, 255, 255, 0.6) 50%,
    transparent 70%,
    transparent 100%);
  animation: sticky-cta-shine 2.6s ease-in-out infinite;
  pointer-events: none;
}
.sticky-cta-btn:hover:not(:disabled) {
  filter: brightness(1.08);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.25), 0 0 28px rgba(201, 162, 39, 0.4);
}
@keyframes sticky-cta-shine {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(100%); }
}

.sticky-cta-enter-active,
.sticky-cta-leave-active,
.back-to-top-enter-active,
.back-to-top-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}
.sticky-cta-enter-from,
.sticky-cta-leave-to,
.back-to-top-enter-from,
.back-to-top-leave-to {
  opacity: 0;
}
.sticky-cta-enter-from { transform: translate(-50%, -8px); }
.sticky-cta-leave-to { transform: translate(-50%, -8px); }
.back-to-top-enter-from { transform: translateY(8px); }
.back-to-top-leave-to { transform: translateY(8px); }
</style>
