<template>
  <Transition name="tooltip">
    <div v-if="tooltipVisible" class="tooltip-wrap" :style="tooltipStyle">
      <div class="tooltip-box">
        <span class="tooltip-text">{{ tooltipText }}</span>
      </div>
      <!-- Mũi tên chỉ xuống hotspot -->
      <div class="tooltip-arrow" aria-hidden="true"></div>
      <!-- Chỉ dấu bước chân / mũi tên động chạy xuống -->
      <div class="tooltip-guide" aria-hidden="true">
        <span class="tooltip-guide-inner">
          <i class="fas fa-chevron-down guide-chevron" v-for="i in 3" :key="i"></i>
        </span>
      </div>
    </div>
  </Transition>
</template>

<script setup>
import { computed } from "vue";
import { useTooltipStore } from "@/store/tooltipStore.js";

const store = useTooltipStore();

const tooltipVisible = store.tooltipVisible;
const tooltipText = store.tooltipText;
const tooltipX = store.tooltipX;
const tooltipY = store.tooltipY;

const tooltipStyle = computed(() => ({
  top: `${tooltipY.value}px`,
  left: `${tooltipX.value}px`,
}));
</script>

<style scoped>
.tooltip-wrap {
  position: fixed;
  left: 0;
  top: 0;
  transform: translate(-50%, -100%);
  pointer-events: none;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-bottom: 4px;
}

.tooltip-box {
  --bav-gold: #c9a227;
  --bav-gold-light: #e5c65c;
  --bav-navy: #0c2340;
  background: linear-gradient(145deg, rgba(12, 35, 64, 0.96) 0%, rgba(8, 24, 48, 0.98) 100%);
  color: #f5f0e6;
  padding: 10px 16px;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 500;
  white-space: nowrap;
  border: 1px solid rgba(201, 162, 39, 0.35);
  box-shadow:
    0 4px 20px rgba(0, 0, 0, 0.4),
    0 0 0 1px rgba(255, 255, 255, 0.06),
    0 0 24px rgba(201, 162, 39, 0.15),
    inset 0 1px 0 rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(12px);
}

.dark .tooltip-box {
  border-color: rgba(201, 162, 39, 0.4);
  box-shadow:
    0 4px 24px rgba(0, 0, 0, 0.5),
    0 0 0 1px rgba(255, 255, 255, 0.05),
    0 0 28px rgba(201, 162, 39, 0.2),
    inset 0 1px 0 rgba(255, 255, 255, 0.05);
}

.tooltip-text {
  letter-spacing: 0.01em;
}

/* Mũi tên tam giác chỉ xuống */
.tooltip-arrow {
  width: 0;
  height: 0;
  border-left: 8px solid transparent;
  border-right: 8px solid transparent;
  border-top: 8px solid rgba(12, 35, 64, 0.98);
  margin-top: -1px;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.25)) drop-shadow(0 0 8px rgba(201, 162, 39, 0.2));
}

.dark .tooltip-arrow {
  border-top-color: rgba(12, 35, 64, 0.99);
}

/* Dải mũi tên >>> chạy xuống */
.tooltip-guide {
  margin-top: 6px;
  height: 24px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.tooltip-guide-inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  animation: guide-flow 1.2s ease-in-out infinite;
}

.guide-chevron {
  font-size: 10px;
  color: rgba(229, 198, 92, 0.95);
  opacity: 0;
  filter: drop-shadow(0 0 4px rgba(201, 162, 39, 0.4));
}

.guide-chevron:nth-child(1) {
  animation: guide-dot 1.2s ease-in-out infinite 0s;
}

.guide-chevron:nth-child(2) {
  animation: guide-dot 1.2s ease-in-out infinite 0.2s;
}

.guide-chevron:nth-child(3) {
  animation: guide-dot 1.2s ease-in-out infinite 0.4s;
}

@keyframes guide-flow {

  0%,
  100% {
    transform: translateY(-8px);
  }

  50% {
    transform: translateY(4px);
  }
}

@keyframes guide-dot {
  0% {
    opacity: 0;
    transform: translateY(-4px);
  }

  40% {
    opacity: 1;
    transform: translateY(0);
  }

  60% {
    opacity: 1;
    transform: translateY(0);
  }

  100% {
    opacity: 0;
    transform: translateY(6px);
  }
}

/* Enter/leave transition */
.tooltip-enter-active {
  transition:
    opacity 0.2s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.25s cubic-bezier(0.22, 1, 0.36, 1);
}

.tooltip-leave-active {
  transition:
    opacity 0.15s ease-out,
    transform 0.15s ease-out;
}

.tooltip-enter-from {
  opacity: 0;
  transform: translate(-50%, calc(-100% - 8px)) scale(0.92);
}

.tooltip-enter-to {
  opacity: 1;
  transform: translate(-50%, -100%) scale(1);
}

.tooltip-leave-from {
  opacity: 1;
  transform: translate(-50%, -100%) scale(1);
}

.tooltip-leave-to {
  opacity: 0;
  transform: translate(-50%, calc(-100% - 4px)) scale(0.96);
}
</style>
