<template>
  <div
    class="stat-card rounded-xl border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800 p-4 sm:p-5 shadow-sm"
  >
    <div class="flex items-start justify-between gap-2">
      <div class="min-w-0">
        <p class="text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-slate-400 truncate">
          {{ label }}
        </p>
        <p class="mt-1 text-2xl font-semibold text-gray-900 dark:text-white tabular-nums">
          {{ value }}
        </p>
        <p v-if="subtext" class="mt-0.5 text-sm text-gray-500 dark:text-slate-400">
          {{ subtext }}
        </p>
      </div>
      <div
        v-if="icon"
        class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-gray-400 dark:text-slate-500"
        :class="iconBgClass"
        aria-hidden="true"
      >
        <i :class="icon" class="text-lg"></i>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  label: { type: String, required: true },
  value: { type: [String, Number], required: true },
  subtext: { type: String, default: '' },
  icon: { type: String, default: '' },
  iconBgClass: { type: String, default: 'bg-gray-100 dark:bg-slate-700' },
});
</script>
