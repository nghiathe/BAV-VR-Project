<template>
  <!-- Toast: hình chữ nhật nhỏ, góc phải, 10s tự đóng, có nút đóng -->
  <Transition name="toast" v-if="isVisible && toast">
    <div
      class="fixed bottom-6 right-6 z-50 flex max-w-sm rounded-lg border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800 shadow-lg"
      role="status"
      aria-live="polite"
    >
      <div class="flex items-center gap-3 px-4 py-3 pr-10">
        <div v-if="type === 'success'" class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
          <i class="fas fa-check text-sm text-green-600 dark:text-green-400"></i>
        </div>
        <div v-else-if="type === 'error'" class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
          <i class="fas fa-times text-sm text-red-600 dark:text-red-400"></i>
        </div>
        <p class="text-sm text-gray-700 dark:text-slate-200">{{ message }}</p>
      </div>
      <div class="absolute top-2 right-2">
        <button
          type="button"
          class="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-white rounded"
          aria-label="Close"
          @click="handleClose"
        >
          <i class="fas fa-times w-4 h-4"></i>
        </button>
      </div>
    </div>
  </Transition>

  <!-- Modal: popup lớn như cũ -->
  <div v-else-if="isVisible" class="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
    <div
      class="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl max-w-md w-full transform transition-all duration-300">
      <div class="flex items-center justify-between px-6 pt-6 pb-4 border-b border-gray-200 dark:border-slate-600">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-white">{{ title }}</h3>
        <button @click="handleClose"
          class="transition-colors p-1 text-gray-400 hover:text-gray-600 dark:hover:text-white" aria-label="Close">
          <i class="fas fa-times w-5 h-5 shrink-0 text-current"></i>
        </button>
      </div>
      <div class="px-6 pb-6 pt-2">
        <div class="flex items-start gap-4">
          <div class="flex-shrink-0">
            <div v-if="type === 'success'"
              class="w-10 h-10 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center">
              <i class="fas fa-check w-5 h-5 shrink-0 text-green-600 dark:text-green-400"></i>
            </div>
            <div v-else-if="type === 'error'"
              class="w-10 h-10 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center">
              <i class="fas fa-times w-5 h-5 shrink-0 text-red-600 dark:text-red-400"></i>
            </div>
            <div v-else-if="type === 'warning'"
              class="w-10 h-10 bg-yellow-100 dark:bg-yellow-900/20 rounded-full flex items-center justify-center">
              <i class="fas fa-exclamation-triangle w-5 h-5 shrink-0 text-yellow-600 dark:text-yellow-400"></i>
            </div>
            <div v-else class="w-10 h-10 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center">
              <i class="fas fa-info w-5 h-5 shrink-0 text-blue-600 dark:text-blue-400"></i>
            </div>
          </div>
          <div class="flex-1">
            <p class="text-slate-600 dark:text-slate-300 leading-relaxed">{{ message }}</p>
          </div>
        </div>
        <div class="flex justify-end mt-6">
          <button @click="handleClose"
            class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            {{ buttonText }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { watch, onUnmounted } from 'vue'

interface Props {
  isVisible: boolean
  type: 'success' | 'error' | 'warning' | 'info'
  title: string
  message: string
  buttonText?: string
  /** Khi true: hiển thị dạng toast nhỏ, 10s tự đóng, có nút x và "..." góc phải */
  toast?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  buttonText: 'OK',
  toast: false
})

const emit = defineEmits<{
  (e: 'close'): void
}>()

let toastTimer: ReturnType<typeof setTimeout> | null = null

const handleClose = () => {
  if (toastTimer) {
    clearTimeout(toastTimer)
    toastTimer = null
  }
  emit('close')
}

watch(
  () => props.isVisible && props.toast,
  (show) => {
    if (toastTimer) {
      clearTimeout(toastTimer)
      toastTimer = null
    }
    if (show) {
      toastTimer = setTimeout(() => {
        toastTimer = null
        emit('close')
      }, 10000)
    }
  },
  { immediate: true }
)

onUnmounted(() => {
  if (toastTimer) clearTimeout(toastTimer)
})
</script>

<style scoped>
.toast-enter-active,
.toast-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateX(1rem);
}
</style>
