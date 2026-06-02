<template>
  <div class="pt-2 pb-8">
    <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
      <div>
        <h1 class="text-2xl font-semibold text-gray-900 dark:text-white">
          {{ $t("admin.uploadsLibraryTitle") }}
        </h1>
        <p class="mt-1 text-sm text-gray-500 dark:text-slate-400 max-w-2xl">
          {{ $t("admin.uploadsLibrarySubtitle") }}
        </p>
      </div>
      <button
        type="button"
        class="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-300 dark:border-slate-600 text-sm font-medium text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-700"
        :disabled="loading"
        @click="load"
      >
        <i class="fas fa-sync-alt" :class="{ 'fa-spin': loading }"></i>
        {{ $t("admin.refresh") }}
      </button>
    </div>

    <LoadingOverlay :show="loading && !items.length" :transparent="true" message="Loading..." />
    <div v-if="loadError" class="text-red-600 dark:text-red-400 mb-4 text-sm">
      {{ loadError }}
    </div>

    <div
      v-else-if="!items.length"
      class="rounded-xl border border-dashed border-gray-200 dark:border-slate-600 bg-gray-50/50 dark:bg-slate-800/30 px-6 py-12 text-center text-sm text-gray-500 dark:text-slate-400"
    >
      {{ $t("admin.uploadsEmpty") }}
    </div>

    <div v-else class="overflow-x-auto rounded-xl border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800 shadow-sm">
      <table class="min-w-full divide-y divide-gray-200 dark:divide-slate-600">
        <thead class="bg-gray-50 dark:bg-slate-700/50">
          <tr>
            <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-300 uppercase tracking-wider w-20">
              {{ $t("admin.uploadsPreviewBadge") }}
            </th>
            <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-300 uppercase tracking-wider">
              {{ $t("admin.uploadsPath") }}
            </th>
            <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-300 uppercase tracking-wider w-28">
              {{ $t("admin.size") }}
            </th>
            <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-300 uppercase tracking-wider w-44">
              {{ $t("admin.updated") }}
            </th>
            <th class="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-300 uppercase tracking-wider w-32">
              {{ $t("admin.open") }}
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-200 dark:divide-slate-600">
          <tr v-for="row in items" :key="row.name" class="hover:bg-gray-50/80 dark:hover:bg-slate-700/30">
            <td class="px-4 py-2 align-middle">
              <a
                v-if="isImageName(row.name)"
                :href="assetUrl(row.urlPath)"
                target="_blank"
                rel="noopener noreferrer"
                class="block w-14 h-14 rounded-lg overflow-hidden bg-gray-100 dark:bg-slate-700 ring-1 ring-black/5"
              >
                <img :src="assetUrl(row.urlPath)" :alt="row.name" class="w-full h-full object-cover" loading="lazy" />
              </a>
              <span
                v-else
                class="flex w-14 h-14 items-center justify-center rounded-lg bg-gray-100 dark:bg-slate-700 text-gray-400 text-lg"
              >
                <i class="fas fa-file"></i>
              </span>
            </td>
            <td class="px-4 py-2 align-middle">
              <code class="text-xs text-gray-800 dark:text-slate-200 break-all">{{ row.urlPath }}</code>
              <span
                v-if="row.isPreview"
                class="ml-2 inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-slate-200 dark:bg-slate-600 text-slate-700 dark:text-slate-200"
              >
                {{ $t("admin.uploadsPreviewBadge") }}
              </span>
            </td>
            <td class="px-4 py-2 align-middle text-sm text-gray-600 dark:text-slate-300 whitespace-nowrap">
              {{ formatSize(row.size) }}
            </td>
            <td class="px-4 py-2 align-middle text-sm text-gray-600 dark:text-slate-300 whitespace-nowrap">
              {{ formatDate(row.mtimeMs) }}
            </td>
            <td class="px-4 py-2 align-middle text-right">
              <a
                :href="assetUrl(row.urlPath)"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-1 text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline"
              >
                <i class="fas fa-external-link-alt text-xs"></i>
                {{ $t("admin.openNewTab") }}
              </a>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useI18n } from "vue-i18n";
import { virtualRoomApi } from "@/api/virtualRoomApi.js";
import { getAssetUrl } from "@/api/apiBase.js";
import LoadingOverlay from "@/components/common/LoadingOverlay.vue";

const { t, locale } = useI18n();
const items = ref([]);
const loading = ref(true);
const loadError = ref(null);

function assetUrl(p) {
  return getAssetUrl(p);
}

function isImageName(name) {
  if (!name || typeof name !== "string") return false;
  return /\.(webp|jpe?g|png|gif)$/i.test(name);
}

function formatSize(bytes) {
  const n = Number(bytes);
  if (!Number.isFinite(n) || n < 0) return "—";
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDate(mtimeMs) {
  const d = new Date(Number(mtimeMs));
  if (Number.isNaN(d.getTime())) return "—";
  try {
    return new Intl.DateTimeFormat(locale.value === "vi" ? "vi-VN" : "en-GB", {
      dateStyle: "short",
      timeStyle: "short",
    }).format(d);
  } catch {
    return d.toLocaleString();
  }
}

async function load() {
  loading.value = true;
  loadError.value = null;
  try {
    const { items: list } = await virtualRoomApi.listUploadFiles();
    items.value = list;
  } catch (e) {
    loadError.value = e?.message || t("admin.error");
    items.value = [];
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  load();
});
</script>
