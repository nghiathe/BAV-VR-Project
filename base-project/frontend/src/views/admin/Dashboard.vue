<template>
  <div class="admin-dashboard pt-2 pb-8">
    <div v-if="loading" class="flex items-center justify-center py-12 text-gray-500 dark:text-slate-400">
      <i class="fas fa-spinner fa-spin text-2xl mr-2" aria-hidden="true"></i>
      <span>{{ $t('home.loading') }}</span>
    </div>
    <template v-else>
    <header class="mb-6">
      <h1 class="text-2xl font-semibold text-gray-900 dark:text-white">
        {{ $t('admin.dashboardTitle') }}
      </h1>
      <p class="mt-1 text-sm text-gray-500 dark:text-slate-400 max-w-2xl">
        {{ $t('admin.dashboardSubtitle') }}
      </p>
    </header>

    <!-- Summary cards -->
    <section class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8" aria-label="Traffic overview">
      <StatCard :label="$t('admin.statTotalVisits')" :value="stats.totalVisits" :subtext="$t('admin.statAllTime')"
        icon="fas fa-eye" />
      <StatCard :label="$t('admin.statVisitsToday')" :value="stats.visitsToday" icon="fas fa-calendar-day"
        icon-bg-class="bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400" />
      <StatCard :label="$t('admin.statVisitsThisWeek')" :value="stats.visitsThisWeek" icon="fas fa-calendar-week"
        icon-bg-class="bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400" />
      <StatCard :label="$t('admin.statMostViewedRoom')" :value="stats.mostViewedRoomName"
        :subtext="stats.mostViewedRoomVisits ? $t('admin.statViewsCount', { n: stats.mostViewedRoomVisits }) : ''"
        icon="fas fa-door-open" icon-bg-class="bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400" />
    </section>

    <!-- Chart placeholder -->
    <section class="mb-8">
      <div
        class="rounded-xl border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800 p-6 shadow-sm min-h-[240px] flex flex-col items-center justify-center text-center">
        <i class="fas fa-chart-line text-4xl text-gray-300 dark:text-slate-600 mb-3" aria-hidden="true"></i>
        <p class="text-sm font-medium text-gray-600 dark:text-slate-400">
          {{ $t('admin.chartPlaceholder') }}
        </p>
        <p class="text-xs text-gray-400 dark:text-slate-500 mt-1">
          {{ $t('admin.chartPlaceholderHint') }}
        </p>
      </div>
    </section>

    <!-- Recent activity / recent visits -->
    <section>
      <h2 class="text-lg font-semibold text-gray-900 dark:text-white mb-3">
        {{ $t('admin.recentActivity') }}
      </h2>
      <div
        class="rounded-xl border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800 overflow-hidden shadow-sm">
        <ul class="divide-y divide-gray-200 dark:divide-slate-600" role="list">
          <li v-for="(item, idx) in recentActivity" :key="idx"
            class="flex items-center gap-4 px-4 py-3 sm:px-5 sm:py-3.5 text-sm">
            <span
              class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-100 dark:bg-slate-700 text-gray-500 dark:text-slate-400"
              aria-hidden="true">
              <i class="fas fa-user text-sm"></i>
            </span>
            <div class="min-w-0 flex-1">
              <p class="font-medium text-gray-900 dark:text-white truncate">
                {{ item.roomName }}
              </p>
              <p class="text-xs text-gray-500 dark:text-slate-400 mt-0.5">
                {{ item.time }}
              </p>
            </div>
          </li>
        </ul>
        <p v-if="recentActivity.length === 0" class="px-5 py-8 text-center text-sm text-gray-500 dark:text-slate-400">
          {{ $t('admin.noRecentActivity') }}
        </p>
      </div>
    </section>
    </template>
    <p v-if="loadError" class="mt-4 text-sm text-red-600 dark:text-red-400">{{ loadError }}</p>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useI18n } from 'vue-i18n';
import StatCard from '@/components/admin/StatCard.vue';
import { dashboardApi } from '@/api/dashboardApi.js';

const { locale } = useI18n();

const loading = ref(true);
const loadError = ref('');

const stats = ref({
  totalVisits: 0,
  visitsToday: 0,
  visitsThisWeek: 0,
  mostViewedRoomName: '—',
  mostViewedRoomVisits: 0,
});

const recentActivity = ref([]);

function formatRelativeTime(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  const now = new Date();
  const sec = Math.floor((now - date) / 1000);
  const min = Math.floor(sec / 60);
  const hour = Math.floor(min / 60);
  const day = Math.floor(hour / 24);
  if (sec < 60) return locale.value === 'vi' ? 'Vừa xong' : 'Just now';
  if (min < 60) return locale.value === 'vi' ? `${min} phút trước` : `${min} min ago`;
  if (hour < 24) return locale.value === 'vi' ? `${hour} giờ trước` : `${hour} hour${hour > 1 ? 's' : ''} ago`;
  if (day === 1) return locale.value === 'vi' ? 'Hôm qua' : 'Yesterday';
  if (day < 7) return locale.value === 'vi' ? `${day} ngày trước` : `${day} days ago`;
  return date.toLocaleDateString(locale.value === 'vi' ? 'vi-VN' : 'en-US', {
    day: 'numeric',
    month: 'short',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
  });
}

async function loadStats() {
  loading.value = true;
  loadError.value = '';
  try {
    const data = await dashboardApi.getStats();
    if (data) {
      stats.value = {
        totalVisits: data.totalVisits,
        visitsToday: data.visitsToday,
        visitsThisWeek: data.visitsThisWeek,
        mostViewedRoomName: data.mostViewedRoomName || '—',
        mostViewedRoomVisits: data.mostViewedRoomVisits || 0,
      };
      recentActivity.value = (data.recentActivity || []).map((item) => ({
        roomName: item.roomName || '—',
        time: formatRelativeTime(item.time),
      }));
    }
  } catch (e) {
    loadError.value = e?.message || 'Failed to load stats.';
    stats.value = {
      totalVisits: 0,
      visitsToday: 0,
      visitsThisWeek: 0,
      mostViewedRoomName: '—',
      mostViewedRoomVisits: 0,
    };
    recentActivity.value = [];
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  loadStats();
});
</script>
