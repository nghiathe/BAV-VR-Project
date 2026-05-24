<template>
  <Transition name="loading-fade">
    <div v-if="show" class="flex items-center justify-center z-30" :class="[
      fullPage ? 'fixed inset-0' : 'absolute inset-0',
      transparent
        ? 'bg-white/60 dark:bg-slate-900/70'
        : 'bg-white/90 dark:bg-slate-900/95'
    ]" role="status" aria-live="polite" :aria-label="message || 'Loading'">
      <div class="flex flex-col items-center gap-3">
        <div
          class="w-10 h-10 rounded-full border-3 border-gray-200 dark:border-slate-600 border-t-blue-600 dark:border-t-blue-400 animate-spin"
          aria-hidden="true"></div>
        <p v-if="message" class="m-0 text-sm font-medium text-gray-600 dark:text-slate-400">{{ message }}</p>
      </div>
    </div>
  </Transition>
</template>

<script setup>
defineProps({
  show: { type: Boolean, default: false },
  message: { type: String, default: '' },
  fullPage: { type: Boolean, default: false },
  transparent: { type: Boolean, default: false },
});
</script>

<style scoped>
/* Tailwind v4 may not have border-3; use border-[3px] if needed */
.border-3 {
  border-width: 3px;
}

.loading-fade-enter-active,
.loading-fade-leave-active {
  transition: opacity 0.2s ease;
}

.loading-fade-enter-from,
.loading-fade-leave-to {
  opacity: 0;
}
</style>
