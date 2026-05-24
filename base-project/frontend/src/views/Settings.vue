<template>
  <div class="settings-page pb-8">
    <!-- Title bar: đồng bộ với Dashboard / Danh sách phòng ảo (header đơn giản, chỉ border-b), vẫn sticky khi cuộn -->
    <header
      class="settings-title-bar sticky top-0 z-10 -mt-6 pt-6 flex flex-wrap items-center justify-between gap-3 py-3 px-6 w-full bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-600"
      role="banner"
    >
      <div class="min-w-0">
        <h1 class="text-2xl font-semibold text-gray-900 dark:text-white">
          {{ $t('settings.pageTitle') }}
        </h1>
        <p class="mt-1 text-sm text-gray-500 dark:text-slate-400 max-w-2xl">
          {{ $t('settings.pageSubtitle') }}
        </p>
      </div>
      <div class="flex items-center gap-2 shrink-0">
        <template v-if="!isEditMode">
          <button type="button"
            class="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
            @click="enterEditMode">
            <i class="fas fa-pen w-4 h-4" aria-hidden="true"></i>
            {{ $t('admin.edit') }}
          </button>
        </template>
        <template v-else>
          <button type="button"
            class="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-600 text-sm font-medium transition-colors"
            @click="cancelEdit">
            {{ $t('admin.cancel') }}
          </button>
          <button type="submit" form="settings-form"
            class="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium shadow-sm disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            :disabled="saving">
            <i v-if="saving" class="fas fa-spinner fa-spin w-4 h-4" aria-hidden="true"></i>
            <i v-else class="fas fa-save w-4 h-4" aria-hidden="true"></i>
            {{ saving ? $t('admin.saving') : $t('admin.save') }}
          </button>
        </template>
        <p v-if="saveMessage" class="text-sm text-emerald-600 dark:text-emerald-400 ml-1">
          {{ $t('admin.saveSuccess') }}
        </p>
      </div>
    </header>

    <form id="settings-form" class="mt-6 space-y-8" @submit.prevent="handleSave">
      <!-- General Settings -->
      <section class="rounded-xl border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800 p-6 shadow-sm"
        aria-labelledby="settings-general-heading">
        <h2 id="settings-general-heading" class="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          {{ $t('settings.generalTitle') }}
        </h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div class="md:col-span-2">
            <label for="site-title" class="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">
              {{ $t('settings.siteTitle') }}
            </label>
            <input id="site-title" v-model="form.general.siteTitle" type="text" class="input-base"
              :placeholder="$t('settings.siteTitlePlaceholder')" :disabled="!isEditMode" />
          </div>
          <div class="md:col-span-2">
            <label for="site-description" class="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">
              {{ $t('settings.siteDescription') }}
            </label>
            <textarea id="site-description" v-model="form.general.siteDescription" rows="2" class="input-base"
              :placeholder="$t('settings.siteDescriptionPlaceholder')" :disabled="!isEditMode" />
          </div>
          <div>
            <label for="default-language" class="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">
              {{ $t('settings.defaultLanguage') }}
            </label>
            <select id="default-language" v-model="form.general.defaultLanguage" class="input-base"
              :disabled="!isEditMode">
              <option value="vi">{{ $t('common.vietnamese') }}</option>
              <option value="en">{{ $t('common.english') }}</option>
            </select>
          </div>
          <div class="flex items-end">
            <label class="flex items-center gap-2 cursor-pointer">
              <input v-model="form.general.publicAccessEnabled" type="checkbox"
                class="rounded border-gray-300 dark:border-slate-500 text-blue-600 focus:ring-blue-500"
                :disabled="!isEditMode" />
              <span class="text-sm font-medium text-gray-700 dark:text-slate-300">
                {{ $t('settings.publicAccessEnabled') }}
              </span>
            </label>
          </div>
        </div>
      </section>

      <!-- Branding / Display -->
      <section class="rounded-xl border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800 p-6 shadow-sm"
        aria-labelledby="settings-branding-heading">
        <h2 id="settings-branding-heading" class="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          {{ $t('settings.brandingTitle') }}
        </h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div class="md:col-span-2">
            <label for="logo-url" class="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">
              {{ $t('settings.logoUrl') }}
            </label>
            <input id="logo-url" v-model="form.branding.logoUrl" type="url" class="input-base"
              :placeholder="$t('settings.logoUrlPlaceholder')" :disabled="!isEditMode" />
          </div>
          <div>
            <label for="primary-color" class="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">
              {{ $t('settings.primaryColor') }}
            </label>
            <div class="flex items-center gap-2">
              <input id="primary-color" v-model="form.branding.primaryColor" type="color"
                class="h-10 w-14 rounded border border-gray-300 dark:border-slate-500 cursor-pointer bg-transparent disabled:cursor-not-allowed"
                :disabled="!isEditMode" />
              <input v-model="form.branding.primaryColor" type="text" class="input-base flex-1 font-mono text-sm"
                placeholder="#2563eb" :disabled="!isEditMode" />
            </div>
          </div>
          <div class="md:col-span-2">
            <label for="hero-title" class="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">
              {{ $t('settings.heroTitle') }}
            </label>
            <input id="hero-title" v-model="form.branding.heroTitle" type="text" class="input-base"
              :placeholder="$t('settings.heroTitlePlaceholder')" :disabled="!isEditMode" />
          </div>
          <div class="md:col-span-2">
            <label for="hero-subtitle" class="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">
              {{ $t('settings.heroSubtitle') }}
            </label>
            <input id="hero-subtitle" v-model="form.branding.heroSubtitle" type="text" class="input-base"
              :placeholder="$t('settings.heroSubtitlePlaceholder')" :disabled="!isEditMode" />
          </div>
        </div>
      </section>

      <!-- Content: Lịch sử hình thành và phát triển -->
      <section class="rounded-xl border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800 p-6 shadow-sm"
        aria-labelledby="settings-content-heading">
        <h2 id="settings-content-heading" class="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          {{ $t('settings.contentTitle') }}
        </h2>
        <div class="space-y-5">
          <div>
            <label for="history-full-text" class="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">
              {{ $t('settings.historyFullText') }}
            </label>
            <textarea id="history-full-text" v-model="form.content.historyFullText" rows="16" class="input-base font-mono text-sm"
              :placeholder="$t('settings.historyFullTextPlaceholder')" :disabled="!isEditMode" />
          </div>
        </div>
      </section>

      <!-- Contact / Institution -->
      <section class="rounded-xl border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800 p-6 shadow-sm"
        aria-labelledby="settings-contact-heading">
        <h2 id="settings-contact-heading" class="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          {{ $t('settings.contactTitle') }}
        </h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div class="md:col-span-2">
            <label for="website-url" class="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">
              {{ $t('settings.websiteUrl') }}
            </label>
            <input id="website-url" v-model="form.contact.websiteUrl" type="url" class="input-base"
              :placeholder="$t('settings.websiteUrlPlaceholder')" :disabled="!isEditMode" />
          </div>
          <div class="md:col-span-2">
            <label for="address" class="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">
              {{ $t('settings.address') }}
            </label>
            <input id="address" v-model="form.contact.address" type="text" class="input-base"
              :placeholder="$t('settings.addressPlaceholder')" :disabled="!isEditMode" />
          </div>
          <div class="md:col-span-2">
            <label for="map-embed-url" class="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">
              {{ $t('settings.mapEmbedUrl') }}
            </label>
            <input id="map-embed-url" v-model="form.contact.mapEmbedUrl" type="url" class="input-base"
              :placeholder="$t('settings.mapEmbedUrlPlaceholder')" :disabled="!isEditMode" />
          </div>
          <div>
            <label for="contact-email" class="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">
              {{ $t('settings.contactEmail') }}
            </label>
            <input id="contact-email" v-model="form.contact.email" type="email" class="input-base"
              :placeholder="$t('settings.contactEmailPlaceholder')" :disabled="!isEditMode" />
          </div>
          <div>
            <label for="contact-phone" class="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1.5">
              {{ $t('settings.contactPhone') }}
            </label>
            <input id="contact-phone" v-model="form.contact.phone" type="tel" class="input-base"
              :placeholder="$t('settings.contactPhonePlaceholder')" :disabled="!isEditMode" />
          </div>
        </div>
      </section>

      <!-- Upload Diagnostics -->
      <section
        class="rounded-xl border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800 p-6 shadow-sm"
        aria-labelledby="settings-upload-diagnostics-heading"
      >
        <div class="flex flex-wrap items-start justify-between gap-3 mb-4">
          <div>
            <h2 id="settings-upload-diagnostics-heading" class="text-lg font-semibold text-gray-900 dark:text-white">
              {{ $t('settings.uploadDiagnosticsTitle') }}
            </h2>
            <p class="mt-1 text-sm text-gray-500 dark:text-slate-400 max-w-2xl">
              {{ $t('settings.uploadDiagnosticsSubtitle') }}
            </p>
          </div>
          <button
            type="button"
            class="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-300 dark:border-slate-600 text-sm font-medium text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-700 disabled:opacity-50"
            :disabled="auditRunning"
            @click="runUploadDiagnostics"
          >
            <i class="fas" :class="auditRunning ? 'fa-spinner fa-spin' : 'fa-stethoscope'"></i>
            {{ auditRunning ? $t('settings.uploadDiagnosticsRunning') : $t('settings.uploadDiagnosticsRun') }}
          </button>
        </div>

        <div v-if="auditError" class="text-sm text-red-600 dark:text-red-400 mb-3">
          {{ auditError }}
        </div>

        <div v-if="auditResult" class="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
          <div class="rounded-lg border border-gray-200 dark:border-slate-600 p-3">
            <p class="text-xs text-gray-500 dark:text-slate-400">{{ $t('settings.uploadDiagnosticsRooms') }}</p>
            <p class="text-lg font-semibold text-gray-900 dark:text-white">{{ auditResult.totalRooms }}</p>
          </div>
          <div class="rounded-lg border border-gray-200 dark:border-slate-600 p-3">
            <p class="text-xs text-gray-500 dark:text-slate-400">{{ $t('settings.uploadDiagnosticsScenes') }}</p>
            <p class="text-lg font-semibold text-gray-900 dark:text-white">{{ auditResult.totalScenes }}</p>
          </div>
          <div class="rounded-lg border border-gray-200 dark:border-slate-600 p-3">
            <p class="text-xs text-gray-500 dark:text-slate-400">{{ $t('settings.uploadDiagnosticsUploads') }}</p>
            <p class="text-lg font-semibold text-gray-900 dark:text-white">{{ auditResult.uploadFiles }}</p>
          </div>
          <div class="rounded-lg border border-gray-200 dark:border-slate-600 p-3">
            <p class="text-xs text-gray-500 dark:text-slate-400">{{ $t('settings.uploadDiagnosticsBroken') }}</p>
            <p class="text-lg font-semibold" :class="auditResult.brokenCount ? 'text-red-600 dark:text-red-400' : 'text-emerald-600 dark:text-emerald-400'">
              {{ auditResult.brokenCount }}
            </p>
          </div>
        </div>

        <p v-if="auditResult && !auditResult.brokenCount" class="text-sm text-emerald-600 dark:text-emerald-400">
          {{ $t('settings.uploadDiagnosticsHealthy') }}
        </p>

        <div
          v-else-if="auditResult?.brokenCount"
          class="overflow-x-auto rounded-lg border border-red-200 dark:border-red-800/50"
        >
          <table class="min-w-full divide-y divide-red-200 dark:divide-red-800/50 text-sm">
            <thead class="bg-red-50 dark:bg-red-900/20">
              <tr>
                <th class="px-3 py-2 text-left text-xs font-semibold text-red-700 dark:text-red-300 uppercase tracking-wider">
                  {{ $t('settings.uploadDiagnosticsType') }}
                </th>
                <th class="px-3 py-2 text-left text-xs font-semibold text-red-700 dark:text-red-300 uppercase tracking-wider">
                  {{ $t('settings.uploadDiagnosticsRoom') }}
                </th>
                <th class="px-3 py-2 text-left text-xs font-semibold text-red-700 dark:text-red-300 uppercase tracking-wider">
                  {{ $t('settings.uploadDiagnosticsScene') }}
                </th>
                <th class="px-3 py-2 text-left text-xs font-semibold text-red-700 dark:text-red-300 uppercase tracking-wider">
                  {{ $t('settings.uploadDiagnosticsPath') }}
                </th>
                <th class="px-3 py-2 text-left text-xs font-semibold text-red-700 dark:text-red-300 uppercase tracking-wider w-24">
                  HTTP
                </th>
              </tr>
            </thead>
            <tbody class="divide-y divide-red-100 dark:divide-red-800/30">
              <tr v-for="(row, idx) in auditResult.brokenItems" :key="`${row.path}-${idx}`">
                <td class="px-3 py-2 text-red-800 dark:text-red-200">{{ row.kind }}</td>
                <td class="px-3 py-2 text-red-800 dark:text-red-200">{{ row.roomName || '—' }}</td>
                <td class="px-3 py-2 text-red-800 dark:text-red-200">{{ row.sceneName || '—' }}</td>
                <td class="px-3 py-2">
                  <code class="text-xs text-red-900 dark:text-red-100 break-all">{{ row.path }}</code>
                </td>
                <td class="px-3 py-2 text-red-800 dark:text-red-200">{{ row.statusCode }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </form>
  </div>
</template>

<script setup>
import { reactive, ref, onMounted } from 'vue';
import { useSettings } from '@/composables/useSettings';
import { virtualRoomApi } from '@/api/virtualRoomApi';
import { getAssetUrl } from '@/api/apiBase';

const { loadFromStorage, saveToStorage, defaultSettings } = useSettings();

const isEditMode = ref(false);
const saving = ref(false);
const saveMessage = ref(false);
const auditRunning = ref(false);
const auditError = ref('');
const auditResult = ref(null);

const form = reactive({
  general: {
    siteTitle: '',
    siteDescription: '',
    defaultLanguage: 'vi',
    publicAccessEnabled: true,
  },
  branding: {
    logoUrl: '',
    primaryColor: '#2563eb',
    heroTitle: '',
    heroSubtitle: '',
  },
  contact: {
    websiteUrl: '',
    address: '',
    mapEmbedUrl: '',
    email: '',
    phone: '',
  },
  content: {
    historyFullText: '',
  },
});

function assignForm(loaded) {
  const def = defaultSettings();
  if (!loaded || typeof loaded !== 'object') {
    form.general = { ...def.general };
    form.branding = { ...def.branding };
    form.contact = { ...def.contact };
    form.content = { ...def.content };
    return;
  }
  form.general = { ...def.general, ...(loaded.general && typeof loaded.general === 'object' ? loaded.general : {}) };
  form.branding = { ...def.branding, ...(loaded.branding && typeof loaded.branding === 'object' ? loaded.branding : {}) };
  form.contact = { ...def.contact, ...(loaded.contact && typeof loaded.contact === 'object' ? loaded.contact : {}) };
  form.content = { ...def.content, ...(loaded.content && typeof loaded.content === 'object' ? loaded.content : {}) };
}

function enterEditMode() {
  isEditMode.value = true;
}

function cancelEdit() {
  const loaded = loadFromStorage();
  assignForm(loaded);
  isEditMode.value = false;
}

async function handleSave() {
  if (saving.value || !isEditMode.value) return;
  saving.value = true;
  saveMessage.value = false;
  try {
    saveToStorage({
      general: { ...form.general },
      branding: { ...form.branding },
      contact: { ...form.contact },
      content: { ...form.content },
    });
    saveMessage.value = true;
    setTimeout(() => { saveMessage.value = false; }, 3000);
    isEditMode.value = false;
  } finally {
    saving.value = false;
  }
}

function normalizeUploadPath(urlPath) {
  if (!urlPath || typeof urlPath !== 'string') return '';
  if (urlPath.startsWith('/uploads/')) return urlPath;
  try {
    const url = new URL(urlPath, window.location.origin);
    return url.pathname.startsWith('/uploads/') ? url.pathname : '';
  } catch {
    return '';
  }
}

async function probePath(pathname) {
  const fullUrl = getAssetUrl(pathname);
  try {
    const res = await fetch(fullUrl, { method: 'HEAD', cache: 'no-cache' });
    return res.status;
  } catch {
    return 0;
  }
}

async function runUploadDiagnostics() {
  if (auditRunning.value) return;
  auditRunning.value = true;
  auditError.value = '';
  auditResult.value = null;
  try {
    const rooms = await virtualRoomApi.getRoomsForAdmin();
    const uploadResp = await virtualRoomApi.listUploadFiles();
    const brokenItems = [];
    let totalScenes = 0;
    for (const room of rooms) {
      const detail = await virtualRoomApi.getRoomById(room.id);
      const scenes = Array.isArray(detail?.scenes) ? detail.scenes : [];
      totalScenes += scenes.length;
      for (const scene of scenes) {
        const scenePath = normalizeUploadPath(scene?.imageUrl);
        if (scenePath) {
          const status = await probePath(scenePath);
          if (status !== 200) {
            brokenItems.push({
              kind: 'scene',
              roomName: detail?.name || room?.name || '',
              sceneName: scene?.name || '',
              path: scenePath,
              statusCode: status || 'NETWORK',
            });
          }
        }
        const hotspots = Array.isArray(scene?.hotspots) ? scene.hotspots : [];
        for (const hotspot of hotspots) {
          const targetPath = normalizeUploadPath(hotspot?.targetScene?.imageUrl);
          if (!targetPath) continue;
          const status = await probePath(targetPath);
          if (status !== 200) {
            brokenItems.push({
              kind: 'target-scene',
              roomName: detail?.name || room?.name || '',
              sceneName: scene?.name || '',
              path: targetPath,
              statusCode: status || 'NETWORK',
            });
          }
        }
      }
    }
    auditResult.value = {
      totalRooms: rooms.length,
      totalScenes,
      uploadFiles: Array.isArray(uploadResp?.items) ? uploadResp.items.length : 0,
      brokenCount: brokenItems.length,
      brokenItems,
    };
  } catch (e) {
    auditError.value = e?.message || 'Diagnostics failed.';
  } finally {
    auditRunning.value = false;
  }
}

onMounted(() => {
  const loaded = loadFromStorage();
  assignForm(loaded);
});
</script>

<style scoped>
@reference "../style.css";

.input-base {
  @apply block w-full rounded-lg border border-gray-300 dark:border-slate-500 bg-white dark:bg-slate-700 text-gray-900 dark:text-white px-3 py-2 text-sm placeholder-gray-400 dark:placeholder-slate-500 focus:border-blue-500 focus:ring-1 focus:ring-blue-500;
}

.input-base:disabled {
  @apply bg-gray-50 dark:bg-slate-800 cursor-default opacity-90;
}
</style>
