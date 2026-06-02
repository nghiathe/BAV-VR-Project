<template>
  <section ref="heroSectionRef"
    class="hero-section hero-lumea relative flex flex-col min-h-screen w-full overflow-hidden"
    :aria-label="$t('home.heroSectionAriaLabel')">
    <div class="hero-bg-image absolute inset-0 overflow-hidden">
      <div ref="heroBgParallaxRef" class="hero-bg-parallax absolute inset-0 w-full h-[120%] top-0 left-0">
        <img ref="heroBgImg" src="/banking1.jpg" alt="" class="hero-bg-img w-full h-full object-cover object-center"
          fetchpriority="high" />
      </div>
      <div class="hero-bg-overlay absolute inset-0 pointer-events-none" aria-hidden="true" />
    </div>
    <div class="hero-frame absolute inset-0 pointer-events-none border-[#3d3228] dark:border-[#2a241c]"
      aria-hidden="true" />

    <header
      class="hero-header absolute top-0 left-0 right-0 z-20 flex items-center justify-start px-4 sm:px-6 lg:px-8 py-4 sm:py-5">
      <div class="hero-header-logo flex">
        <img :src="heroLogoUrl" :alt="$t('home.logoAlt')"
          class="hero-header-logo-img h-12 sm:h-16 md:h-20 lg:h-24 w-auto object-contain" width="200" height="96" />
      </div>
    </header>

    <div
      class="hero-headline-block absolute bottom-0 left-0 right-0 z-10 flex flex-col items-center justify-end px-4 pb-16 sm:pb-20 pt-20">
      <!-- 1. Title + 360° cue -->
      <div class="hero-headline-wrap hero-headline-accent text-center max-w-4xl mx-auto relative mb-8">
        <span
          class="hero-360-badge inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium tracking-wide uppercase mb-4"
          style="font-family: 'Instrument Sans', sans-serif">
          <span aria-hidden="true">◉</span>
          {{ $t('home.hero360Badge') }}
        </span>
        <p class="hero-headline-ghost absolute inset-x-0 top-0 text-center text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-[52px] font-bold leading-tight tracking-tight uppercase text-[#f5f0e6]/50 select-none pointer-events-none m-0 hero-ghost-push"
          style="font-family: 'Instrument Sans', sans-serif; letter-spacing: -0.02em" aria-hidden="true">
          <span class="block hero-headline-line1">{{ headlineGhostLine1 }}</span>
          <span class="block mt-0.5 hero-headline-line2">{{ headlineGhostLine2 }}</span>
        </p>
        <h1
          class="hero-headline hero-headline-gold relative z-10 text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-[52px] font-bold leading-tight tracking-tight uppercase text-center"
          style="font-family: 'Instrument Sans', sans-serif; letter-spacing: -0.02em">
          <span class="flex justify-center hero-headline-line1">
            <span v-for="(char, i) in line1Chars" :key="'l1-' + i"
              :class="['hero-reveal-char', revealed1[i] && 'hero-reveal-char--visible']"
              :style="{ transitionDelay: (i * 48) + 'ms' }">
              <template v-if="char === ' '">&nbsp;</template>
              <template v-else>{{ char }}</template>
            </span>
          </span>
          <span class="flex justify-center mt-0.5 hero-headline-line2">
            <span v-for="(char, i) in line2Chars" :key="'l2-' + i"
              :class="['hero-reveal-char', revealed2[i] && 'hero-reveal-char--visible']"
              :style="{ transitionDelay: (line1Chars.length * 48 + 180 + i * 42) + 'ms' }">
              <template v-if="char === ' '">&nbsp;</template>
              <template v-else>{{ char }}</template>
            </span>
          </span>
        </h1>
      </div>
      <!-- 2. CTA -->
      <div class="hero-cta-bottom flex flex-wrap items-center justify-center gap-3 mt-7">
        <button type="button"
          class="hero-pill hero-pill-primary inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full text-sm font-medium transition-all focus:outline-none focus:ring-2 focus:ring-(--bav-gold) disabled:opacity-60"
          :disabled="!defaultRoomId || loading" @click="onEnterRoom">
          <span>{{ loading ? $t('home.loading') : $t('home.heroCta') }}</span>
          <span v-if="defaultRoomId && !loading" aria-hidden="true">→</span>
        </button>
        <a
          href="https://maphvnh.netlify.app/frontend/pages/ban-do/tim-duong.html"
          target="_blank"
          rel="noopener noreferrer"
          class="hero-pill hero-pill-outline inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full text-sm font-medium transition-all focus:outline-none focus:ring-2 focus:ring-[#c9a227]"
          style="font-family: 'Instrument Sans', sans-serif"
        >
          <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <line x1="2" y1="12" x2="22" y2="12" />
            <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
          </svg>
          <span>{{ $t('home.campusGuideBtn') }}</span>
        </a>
      </div>
      <!-- 3. Description (hierarchy 4) -->
      <p class="hero-description-lumea text-base sm:text-lg max-w-lg text-center mt-7 opacity-95"
        style="font-family: 'Instrument Sans', sans-serif">
        {{ $t('home.heroDescription') }}
      </p>
    </div>

    <!-- Scroll hint: center bottom, for section/footer below -->
    <a href="#home-branches"
      class="hero-scroll-hint absolute left-1/2 bottom-4 sm:bottom-6 -translate-x-1/2 z-20 flex flex-col items-center gap-1.5 text-[#f5f0e6]/90 hover:text-[#f5f0e6] focus:outline-none focus:ring-2 focus:ring-[#c9a227] focus:ring-offset-2 focus:ring-offset-transparent rounded transition-colors"
      style="font-family: 'Instrument Sans', sans-serif" :aria-label="$t('home.heroScrollHint')">
      <span class="text-xs font-medium tracking-wide uppercase">{{ $t('home.heroScrollHint') }}</span>
      <span class="hero-scroll-hint-chevron inline-block text-lg opacity-90" aria-hidden="true">↓</span>
    </a>
  </section>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue';
import { useI18n } from 'vue-i18n';
import { useSettings } from '@/composables/useSettings';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const emit = defineEmits(['enter-room']);
const props = defineProps({
  isDark: { type: Boolean, default: false },
  defaultRoomId: { type: [String, Number], default: null },
  loading: { type: Boolean, default: false },
  portalUrl: { type: String, default: 'https://www.hvnh.edu.vn/' },
});
const { t: $t, locale } = useI18n();
const { settings, loadFromStorage } = useSettings();

// Settings heroTitle/heroSubtitle chỉ áp dụng khi locale là 'vi' (bản tiếng Việt tuỳ chỉnh).
// Các locale khác luôn dùng $t() để đảm bảo song ngữ hoạt động đúng.
const line1 = computed(() => {
  const custom = settings.value?.branding?.heroTitle?.trim();
  if (custom && locale.value === 'vi') return custom;
  return $t('home.heroHeadline1');
});
const line2 = computed(() => {
  const custom = settings.value?.branding?.heroSubtitle?.trim();
  if (custom && locale.value === 'vi') return custom;
  return $t('home.heroHeadline2');
});
const heroLogoUrl = computed(() => {
  const url = settings.value?.branding?.logoUrl?.trim();
  if (url) return url;
  return props.isDark ? '/Logo_bav_darktheme.png' : '/Logo_bav_lighttheme.png';
});
const line1Chars = computed(() => line1.value.split(''));
const line2Chars = computed(() => line2.value.split(''));
const headlineGhostLine1 = computed(() => line1.value.toUpperCase());
const headlineGhostLine2 = computed(() => line2.value.toUpperCase());

const revealed1 = ref([]);
const revealed2 = ref([]);
const heroSectionRef = ref(null);
const heroBgParallaxRef = ref(null);
const heroBgImg = ref(null);

function runReveal() {
  revealed1.value = [];
  revealed2.value = [];
  const chars1 = line1Chars.value.length;
  const chars2 = line2Chars.value.length;
  let i = 0;
  const step1 = () => {
    if (i < chars1) {
      revealed1.value = [...revealed1.value, true];
      i++;
      setTimeout(step1, 48);
    } else {
      setTimeout(step2, 180);
    }
  };
  let j = 0;
  const step2 = () => {
    if (j < chars2) {
      revealed2.value = [...revealed2.value, true];
      j++;
      setTimeout(step2, 42);
    }
  };
  setTimeout(step1, 350);
}

onMounted(() => {
  loadFromStorage();
  runReveal();
  nextTick(() => setupHeroBgParallaxFade());
});

watch(locale, () => {
  runReveal();
});

function setupHeroBgParallaxFade() {
  const section = heroSectionRef.value;
  const parallaxEl = heroBgParallaxRef.value;
  const imgEl = heroBgImg.value;
  const scroller = document.getElementById('main-scroll');
  if (!section || !parallaxEl || !imgEl || !scroller) return;

  // Fade-in ảnh nền khi load
  gsap.fromTo(
    imgEl,
    { opacity: 0 },
    { opacity: 1, duration: 1.4, ease: 'power2.out' }
  );

  // Parallax: ảnh nền di chuyển chậm hơn khi scroll (tạo chiều sâu)
  const parallaxAmount = Math.min(window.innerHeight * 0.2, 180);
  gsap.to(parallaxEl, {
    y: -parallaxAmount,
    ease: 'none',
    scrollTrigger: {
      id: 'hero-parallax',
      trigger: section,
      scroller,
      start: 'top top',
      end: 'bottom top',
      scrub: 1.2,
    },
  });
}

onBeforeUnmount(() => {
  ScrollTrigger.getById('hero-parallax')?.kill();
});

function onEnterRoom() {
  emit('enter-room');
}
</script>

<style scoped>
.hero-section {
  --bav-navy: #0c2340;
  --bav-navy-light: #1a3a5c;
  --bav-gold: #c9a227;
  --bav-gold-light: #e5c65c;
  --bav-muted: #4a5f7f;
  --bav-muted-dark: #94a3b8;
}

/* Layout LumeaArt: full-bleed ảnh + overlay tối */
.hero-lumea .hero-bg-image {
  z-index: 0;
}

.hero-lumea .hero-bg-overlay {
  background: linear-gradient(180deg,
      transparent 0%,
      rgba(0, 0, 0, 0.15) 30%,
      rgba(0, 0, 0, 0.35) 55%,
      rgba(0, 0, 0, 0.45) 75%,
      rgba(0, 0, 0, 0.55) 100%);
  z-index: 1;
}

.hero-lumea .hero-frame {
  z-index: 2;
}

/* Header: logo | title | pills */
.hero-header {
  z-index: 20;
}

.hero-header-logo-img {
  filter: brightness(1.12) contrast(1.05);
  opacity: 0.98;
}

.dark .hero-header-logo-img {
  filter: brightness(1.2) contrast(1.05);
}

.hero-pill {
  background: rgba(61, 50, 40, 0.85);
  color: #f5f0e6;
  border: 1px solid rgba(201, 162, 39, 0.35);
  text-decoration: none;
  cursor: pointer;
}

.hero-pill:hover,
.hero-pill:focus {
  background: rgba(61, 50, 40, 0.95);
  color: #fff;
  border-color: rgba(201, 162, 39, 0.6);
}

.hero-pill-outline {
  background: transparent;
  color: #f5f0e6;
  border: 1.5px solid rgba(201, 162, 39, 0.55);
  backdrop-filter: blur(4px);
  transition: background 0.2s ease, border-color 0.2s ease, transform 0.2s ease;
}

.hero-pill-outline:hover {
  background: rgba(201, 162, 39, 0.15);
  border-color: rgba(201, 162, 39, 0.85);
  color: #f5d76e;
  transform: translateY(-1px);
}

.hero-pill-primary {
  position: relative;
  overflow: hidden;
  background: linear-gradient(135deg, #d4af37 0%, #e8c547 50%, #f0d054 100%);
  color: #0c2340;
  border: 1px solid rgba(255, 255, 255, 0.5);
  font-weight: 600;
  box-shadow:
    0 2px 8px rgba(0, 0, 0, 0.25),
    0 0 20px rgba(201, 162, 39, 0.35),
    inset 0 1px 0 rgba(255, 255, 255, 0.4);
  transition: transform 0.2s ease, box-shadow 0.25s ease, filter 0.25s ease;
}

.hero-pill-primary::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: linear-gradient(105deg,
      transparent 0%,
      transparent 30%,
      rgba(255, 255, 255, 0.65) 50%,
      transparent 70%,
      transparent 100%);
  animation: hero-cta-shine 2.6s ease-in-out infinite;
  pointer-events: none;
}

@keyframes hero-cta-shine {
  0% {
    transform: translateX(-100%);
  }

  100% {
    transform: translateX(100%);
  }
}

.hero-pill-primary:hover:not(:disabled) {
  animation: none;
  transform: translateY(-2px) scale(1.02);
  filter: brightness(1.08);
  box-shadow:
    0 6px 20px rgba(0, 0, 0, 0.3),
    0 0 28px rgba(201, 162, 39, 0.5),
    inset 0 1px 0 rgba(255, 255, 255, 0.5);
}

.hero-pill-primary:active:not(:disabled) {
  transform: translateY(0) scale(0.98);
}

.hero-pill-primary:not(:disabled) {
  animation: hero-cta-pulse 2.5s ease-in-out infinite;
}

@keyframes hero-cta-pulse {

  0%,
  100% {
    filter: brightness(1);
  }

  50% {
    filter: brightness(1.06);
  }
}

/* Headline vàng giữa (LumeaArt) – nổi, rõ nét */
.hero-headline-gold .hero-reveal-char--visible {
  color: #f5d76e;
}

.hero-headline-gold {
  color: #f5d76e;
  text-shadow:
    0 1px 3px rgba(0, 0, 0, 0.75),
    0 2px 6px rgba(0, 0, 0, 0.6),
    0 0 20px rgba(201, 162, 39, 0.4),
    0 0 40px rgba(201, 162, 39, 0.2);
  filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.6));
}

.hero-360-badge {
  background: rgba(0, 0, 0, 0.4);
  color: rgba(245, 240, 230, 0.95);
  border: 1px solid rgba(201, 162, 39, 0.4);
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
}

.hero-scroll-hint {
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.5);
}

.hero-scroll-hint-chevron {
  animation: hero-scroll-bounce 2s ease-in-out infinite;
}

@keyframes hero-scroll-bounce {

  0%,
  100% {
    transform: translateY(0);
  }

  50% {
    transform: translateY(4px);
  }
}

.hero-lumea .hero-headline-line2 {
  text-align: center;
}

.hero-headline-accent::after {
  margin-left: auto;
  margin-right: auto;
}

/* Cột nội dung dùng chung nền section, không đặt background riêng */

.hero-headline-wrap {
  overflow: visible;
}

/* Accent vàng dưới title (brand) – rõ, dài hơn */
.hero-headline-accent::after {
  content: '';
  display: block;
  width: 88px;
  height: 5px;
  margin-top: 14px;
  background: linear-gradient(90deg, var(--bav-gold) 0%, var(--bav-gold-light) 100%);
  border-radius: 3px;
  box-shadow: 0 1px 3px rgba(201, 162, 39, 0.3);
}

.dark .hero-headline-accent::after {
  background: linear-gradient(90deg, var(--bav-gold) 0%, var(--bav-gold-light) 100%);
  box-shadow: 0 1px 4px rgba(201, 162, 39, 0.4);
}

/* Dòng 1 = PHÒNG TRUYỀN THỐNG ẢO luôn 1 dòng, không cắt chữ O */
.hero-headline-line1 {
  white-space: nowrap;
  overflow: visible;
}

.hero-headline-line2 {
  text-align: center;
}

.hero-lumea .hero-headline-line1 {
  text-align: center;
}

.hero-reveal-char {
  display: block;
  opacity: 0;
  transform: translateY(0.4em);
  transition: opacity 0.4s cubic-bezier(0.22, 1, 0.36, 1), transform 0.4s cubic-bezier(0.22, 1, 0.36, 1);
}

.hero-reveal-char--visible {
  opacity: 1;
  transform: translateY(0);
}

/* CTA: HVNH blue đậm, chữ trắng, nổi bật */
.hero-cta {
  border: none;
  font-weight: 600;
  background-color: #0d3b66;
  color: #fff;
  box-shadow: 0 4px 14px rgba(13, 59, 102, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.15);
}

.hero-cta:hover:not(:disabled) {
  transform: translateY(-3px);
  box-shadow: 0 10px 28px rgba(13, 59, 102, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.2);
}

.dark .hero-cta {
  background: linear-gradient(135deg, var(--bav-gold) 0%, var(--bav-gold-light) 100%);
  color: var(--bav-navy);
  box-shadow: 0 4px 14px rgba(201, 162, 39, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.25);
}

.dark .hero-cta:hover:not(:disabled) {
  transform: translateY(-3px);
  box-shadow: 0 10px 28px rgba(201, 162, 39, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.3);
}

.hero-cta-arrow {
  display: inline-block;
  transition: transform 0.2s ease;
}

.hero-cta:hover:not(:disabled) .hero-cta-arrow {
  transform: translateX(4px);
}

.text-bav-navy {
  color: var(--bav-navy);
}

.text-bav-muted {
  color: var(--bav-muted);
}

.dark .text-bav-muted-dark {
  color: var(--bav-muted-dark);
}

.hero-description {
  color: #475569;
}

.dark .hero-description {
  color: var(--bav-muted-dark);
}

/* Mô tả hero – sáng, nổi rõ trên nền */
.hero-description-lumea {
  color: #f2ede6;
  text-shadow:
    0 1px 2px rgba(0, 0, 0, 0.7),
    0 2px 4px rgba(0, 0, 0, 0.5);
}

.dark .hero-description-lumea {
  color: #f5f0e8;
  text-shadow:
    0 1px 3px rgba(0, 0, 0, 0.8),
    0 2px 6px rgba(0, 0, 0, 0.5);
}

.text-bav-gold-light {
  color: var(--bav-gold-light);
}

/* Đẩy ghost xuống 30% (0.3em) để trùng với dòng chính */
.hero-ghost-push {
  transform: translateY(0.3em);
}

.hero-headline-ghost {
  margin: 0;
  padding: 0;
  text-align: center;
  line-height: inherit;
  opacity: 0.48;
  text-shadow:
    0 0 24px rgba(255, 255, 255, 0.4),
    0 0 44px rgba(201, 162, 39, 0.18);
  animation: hero-ghost-shimmer 3.5s ease-in-out infinite;
}

.hero-lumea .hero-headline-ghost {
  opacity: 0.35;
}

.dark .hero-headline-ghost {
  opacity: 0.4;
  text-shadow:
    0 0 28px rgba(255, 255, 255, 0.3),
    0 0 52px rgba(201, 162, 39, 0.2);
}

@keyframes hero-ghost-shimmer {

  0%,
  100% {
    filter: brightness(1);
  }

  50% {
    filter: brightness(1.18);
  }
}

/* Lớp glass nhẹ trên card (viền sáng) */
.hero-preview-glass {
  background: linear-gradient(145deg, rgba(255, 255, 255, 0.4) 0%, transparent 50%);
  border: 1px solid rgba(255, 255, 255, 0.5);
}

.dark .hero-preview-glass {
  background: linear-gradient(145deg, rgba(255, 255, 255, 0.06) 0%, transparent 50%);
  border: 1px solid rgba(255, 255, 255, 0.08);
}

/* Hero image: shadow rất lớn (depth) + hover */
.hero-preview-box {
  box-shadow:
    0 4px 6px -1px rgba(12, 35, 64, 0.1),
    0 20px 40px -8px rgba(12, 35, 64, 0.15),
    0 32px 64px -16px rgba(0, 0, 0, 0.18);
  transition: transform 0.35s ease, box-shadow 0.35s ease;
  background: #e8ecf2;
}

.hero-preview-box:hover {
  transform: translateY(-6px);
  box-shadow:
    0 16px 32px -8px rgba(12, 35, 64, 0.2),
    0 32px 64px -12px rgba(0, 0, 0, 0.22),
    0 0 0 1px rgba(201, 162, 39, 0.12);
}

.dark .hero-preview-box {
  background: #1a2332;
  box-shadow:
    0 4px 6px -1px rgba(0, 0, 0, 0.25),
    0 20px 40px -8px rgba(0, 0, 0, 0.35),
    0 32px 64px -16px rgba(0, 0, 0, 0.4);
}

.dark .hero-preview-box:hover {
  transform: translateY(-6px);
  box-shadow:
    0 16px 32px -8px rgba(0, 0, 0, 0.4),
    0 32px 64px -12px rgba(0, 0, 0, 0.5),
    0 0 0 1px rgba(229, 198, 92, 0.15);
}

.hero-preview-img {
  transition: transform 0.5s ease;
}

.hero-preview-box:hover .hero-preview-img {
  transform: scale(1.03);
}
</style>
