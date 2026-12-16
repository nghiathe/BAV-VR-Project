<template>
  <Teleport to="body">
    <div class="tour-intro" :class="{ 'tour-intro--leaving': leaving }" role="dialog" aria-modal="true"
      :aria-label="$t('home.introAriaLabel')">
      <video ref="videoRef" class="tour-intro-video" :src="videoSrc" :poster="POSTER" autoplay muted loop playsinline
        preload="auto" disablepictureinpicture aria-hidden="true" tabindex="-1" @playing="started = true"
        @canplay="playVideo" @timeupdate="onTimeUpdate" @error="reveal" />
      <div class="tour-intro-shade" aria-hidden="true" />

      <button v-if="!hotspotVisible" type="button" class="tour-intro-skip" :disabled="!roomId" @click="enter">
        {{ $t('home.introSkip') }} <span aria-hidden="true">→</span>
      </button>

      <Transition name="tour-hotspot">
        <button v-if="hotspotVisible" ref="hotspotRef" type="button" class="tour-hotspot" :disabled="!roomId"
          @click="enter">
          <span class="tour-hotspot-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2.75"
              stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 20V4M5 11l7-7 7 7" />
            </svg>
          </span>
          <span class="tour-hotspot-label">
            <span class="tour-hotspot-title">{{ $t('home.introGoFirst') }}</span>
            <span v-if="firstSceneName" class="tour-hotspot-scene">{{ firstSceneName }}</span>
          </span>
        </button>
      </Transition>
    </div>
  </Teleport>
</template>

<script setup>
/**
 * Màn intro sau khi bấm "Bắt đầu tham quan": video loop toàn màn hình,
 * khi máy quay tới gần cửa chính thì hiện hotspot dẫn vào scene đầu tiên.
 * Video vẫn lặp cho đến khi người dùng bấm hotspot.
 */
import { ref, watch, nextTick, onMounted, onBeforeUnmount } from 'vue';
import { virtualRoomApi } from '@/api/virtualRoomApi.js';

const props = defineProps({
  roomId: { type: [String, Number], default: null },
});
const emit = defineEmits(['enter', 'close']);

const POSTER = '/intro-loop-poster.jpg';
/** Giây trong video mà hotspot xuất hiện (nhóm sinh viên đi tới gần vòm cửa). */
const REVEAL_AT_S = 8.5;
/** Video chưa chạy được sau chừng này (mạng chậm) thì hiện hotspot luôn. */
const START_TIMEOUT_MS = 5000;
/** Giới hạn cuối: dù video có khựng, hotspot vẫn phải hiện. */
const MAX_WAIT_MS = 15000;
const LEAVE_MS = 600;

const isSmallScreen = window.matchMedia('(max-width: 768px)').matches;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const videoSrc = isSmallScreen || navigator.connection?.saveData ? '/intro-loop-720p.mp4' : '/intro-loop-1080p.mp4';

const videoRef = ref(null);
const hotspotRef = ref(null);
const started = ref(false);
const hotspotVisible = ref(false);
const leaving = ref(false);
const firstSceneName = ref('');
const timers = [];

async function reveal() {
  if (hotspotVisible.value) return;
  hotspotVisible.value = true;
  await nextTick();
  hotspotRef.value?.focus({ preventScroll: true });
}

function onTimeUpdate() {
  if (videoRef.value?.currentTime >= REVEAL_AT_S) reveal();
}

/** Luôn tự phát: người dùng đã chủ động bấm "Bắt đầu tham quan", kể cả khi máy tắt hiệu ứng chuyển động. */
function playVideo() {
  const video = videoRef.value;
  if (!video || !video.paused || leaving.value) return;
  video.muted = true;
  // Trình duyệt chặn autoplay (vd iOS tiết kiệm pin): giữ ảnh poster và hiện hotspot
  video.play()?.catch((e) => {
    if (e?.name === 'NotAllowedError') reveal();
  });
}

function enter() {
  if (!props.roomId || leaving.value) return;
  leaving.value = true;
  timers.push(setTimeout(() => emit('enter'), reducedMotion ? 0 : LEAVE_MS));
}

function onKeydown(e) {
  if (e.key === 'Escape' && !leaving.value) emit('close');
}

watch(
  () => props.roomId,
  async (id) => {
    if (!id) return;
    try {
      const room = await virtualRoomApi.getRoomById(id);
      firstSceneName.value = room?.scenes?.[0]?.name?.trim() || '';
    } catch {
      // Tên scene chỉ để hiển thị thêm; thiếu thì hotspot vẫn dùng được
    }
  },
  { immediate: true }
);

onMounted(() => {
  // Khoá trang chủ phía sau: không bấm/tab vào được khi intro đang mở
  document.getElementById('app')?.setAttribute('inert', '');
  window.addEventListener('keydown', onKeydown);

  playVideo();
  timers.push(setTimeout(() => { if (!started.value) reveal(); }, START_TIMEOUT_MS));
  timers.push(setTimeout(reveal, MAX_WAIT_MS));
});

onBeforeUnmount(() => {
  document.getElementById('app')?.removeAttribute('inert');
  window.removeEventListener('keydown', onKeydown);
  timers.forEach(clearTimeout);
});
</script>

<style scoped>
.tour-intro {
  position: fixed;
  inset: 0;
  z-index: 1000;
  overflow: hidden;
  background: #0c2340;
  font-family: 'Instrument Sans', sans-serif;
  animation: tour-intro-in 0.5s ease-out;
}

@keyframes tour-intro-in {
  from { opacity: 0; }
}

.tour-intro-video {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transform-origin: 50% 54%;
  transition: transform 0.6s ease-in, opacity 0.6s ease-in;
}

/* Khi bấm hotspot: lao vào cửa rồi chìm về nền navy */
.tour-intro--leaving .tour-intro-video {
  transform: scale(1.25);
  opacity: 0;
}

.tour-intro--leaving .tour-hotspot,
.tour-intro--leaving .tour-intro-skip,
.tour-intro--leaving .tour-intro-shade {
  opacity: 0;
  transition: opacity 0.3s ease;
}

.tour-intro-shade {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: linear-gradient(180deg, rgba(0, 0, 0, 0.1) 0%, transparent 30%, transparent 60%, rgba(0, 0, 0, 0.35) 100%);
}

.tour-intro-skip {
  position: absolute;
  right: max(1.25rem, env(safe-area-inset-right));
  bottom: max(1.25rem, env(safe-area-inset-bottom));
  min-height: 44px;
  padding: 0.625rem 1.125rem;
  border: 1px solid rgba(201, 162, 39, 0.55);
  border-radius: 9999px;
  background: rgba(12, 35, 64, 0.75);
  color: #f5f0e6;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.2s ease, border-color 0.2s ease;
}

.tour-intro-skip:hover {
  background: rgba(12, 35, 64, 0.95);
  border-color: rgba(229, 198, 92, 0.9);
}

/* Hotspot cùng kiểu với hotspot trong phòng 360° (navy + vàng). Tâm vòng tròn nằm đúng điểm 50% / 54%. */
.tour-hotspot {
  --size: 72px;
  position: absolute;
  left: 50%;
  top: calc(54% - var(--size) / 2);
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  max-width: calc(100vw - 2rem);
  border: none;
  background: none;
  cursor: pointer;
}

.tour-hotspot:focus,
.tour-intro-skip:focus {
  outline: none;
}

.tour-hotspot:focus-visible .tour-hotspot-icon,
.tour-intro-skip:focus-visible {
  outline: 3px solid #f0d76e;
  outline-offset: 4px;
}

.tour-hotspot:disabled,
.tour-intro-skip:disabled {
  cursor: wait;
}

.tour-hotspot-icon {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: var(--size);
  height: var(--size);
  border: 2px solid rgba(229, 198, 92, 0.85);
  border-radius: 50%;
  background: linear-gradient(145deg, rgba(12, 35, 64, 0.95) 0%, rgba(8, 24, 48, 0.98) 100%);
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.45), 0 0 28px rgba(201, 162, 39, 0.45);
  color: #e5c65c;
  transition: transform 0.2s ease, color 0.2s ease;
}

.tour-hotspot-icon::before,
.tour-hotspot-icon::after {
  content: '';
  position: absolute;
  inset: -6px;
  border: 2px solid rgba(229, 198, 92, 0.8);
  border-radius: 50%;
  animation: tour-hotspot-ring 2.4s ease-out infinite;
  pointer-events: none;
}

.tour-hotspot-icon::after {
  animation-delay: 1.2s;
}

@keyframes tour-hotspot-ring {
  from { transform: scale(0.9); opacity: 0.9; }
  to { transform: scale(1.7); opacity: 0; }
}

.tour-hotspot:hover .tour-hotspot-icon {
  transform: scale(1.1);
  color: #f0d76e;
}

.tour-hotspot-label {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0.5rem 1.125rem;
  border: 1px solid rgba(201, 162, 39, 0.5);
  border-radius: 1rem;
  background: rgba(12, 35, 64, 0.88);
  color: #f5f0e6;
  line-height: 1.35;
  text-align: center;
}

.tour-hotspot-title {
  font-size: 1rem;
  font-weight: 600;
}

.tour-hotspot-scene {
  font-size: 0.875rem;
  color: #e5c65c;
}

.tour-hotspot-enter-active {
  transition: opacity 0.6s ease-out, transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);
}

.tour-hotspot-enter-from {
  opacity: 0;
  transform: translateX(-50%) scale(0.7);
}

@media (prefers-reduced-motion: reduce) {
  .tour-intro,
  .tour-hotspot-icon::before,
  .tour-hotspot-icon::after {
    animation: none;
  }
  .tour-intro-video,
  .tour-hotspot-enter-active {
    transition: none;
  }
}
</style>
