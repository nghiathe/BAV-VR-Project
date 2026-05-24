<template>
  <div class="pt-2 pb-6">
    <div class="flex items-center justify-between mb-4">
      <h1 class="text-2xl font-semibold text-gray-900 dark:text-white">
        {{ $t("admin.virtualRooms") }}
      </h1>
      <router-link
        to="/admin/virtual-rooms/new"
        class="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
      >
        <i class="fas fa-plus w-4 h-4 shrink-0"></i>
        {{ $t("admin.addRoom") }}
      </router-link>
    </div>

    <LoadingOverlay :show="loading" :transparent="true" message="Loading..." />
    <div v-if="loadError" class="text-red-600 dark:text-red-400 mb-4">
      {{ loadError }}
    </div>

    <div v-else class="overflow-hidden">
      <table class="min-w-full divide-y divide-gray-200/80 dark:divide-slate-600/80">
        <thead>
          <tr>
            <th
              class="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-300 uppercase tracking-wider"
            >
              {{ $t("admin.name") }}
            </th>
            <th
              class="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-300 uppercase tracking-wider"
            >
              {{ $t("admin.slug") }}
            </th>
            <th
              class="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-300 uppercase tracking-wider"
            >
              {{ $t("admin.published") }}
            </th>
            <th
              class="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-300 uppercase tracking-wider"
            >
              {{ $t("admin.mainScene") }}
            </th>
            <th class="px-4 py-3 w-32 text-right">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-200 dark:divide-slate-600">
          <tr
            v-for="room in rooms"
            :key="room.id"
            class="hover:bg-gray-50 dark:hover:bg-slate-700/50"
          >
            <td class="px-4 py-3 text-sm text-gray-900 dark:text-white">
              {{ room.name }}
            </td>
            <td class="px-4 py-3 text-sm text-gray-600 dark:text-slate-300">
              {{ room.slug }}
            </td>
            <td class="px-4 py-3">
              <span
                v-if="room.isPublished"
                class="inline-flex items-center gap-1 text-xs text-green-600 dark:text-green-400"
              >
                <i class="fas fa-check"></i> {{ $t("admin.yes") }}
              </span>
              <span v-else class="text-xs text-gray-500 dark:text-slate-400">
                {{ $t("admin.no") }}
              </span>
            </td>
            <td class="px-4 py-3">
              <span
                v-if="room.isMain"
                class="inline-flex items-center gap-1 text-xs font-medium text-amber-600 dark:text-amber-400"
              >
                <i class="fas fa-star"></i> {{ $t("admin.mainSceneActive") }}
              </span>
              <button
                v-else
                type="button"
                class="inline-flex items-center gap-1 text-xs text-gray-600 dark:text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                :title="$t('admin.setMainScene')"
                :disabled="settingMainId !== null"
                @click="setMainRoom(room)"
              >
                <i v-if="settingMainId === room.id" class="fas fa-spinner fa-spin"></i>
                <i v-else class="fas fa-star"></i>
                {{ settingMainId === room.id ? $t("admin.saving") : $t("admin.setMainScene") }}
              </button>
            </td>
            <td class="px-4 py-3 text-right whitespace-nowrap">
              <div class="inline-flex items-center gap-2 flex-nowrap">
                <router-link
                  :to="`/admin/virtual-rooms/${room.id}`"
                  class="inline-flex items-center gap-1 px-2 py-1 text-sm text-blue-600 dark:text-blue-400 hover:underline shrink-0"
                >
                  <i class="fas fa-edit"></i> {{ $t("admin.edit") }}
                </router-link>
                <button
                  type="button"
                  class="inline-flex items-center gap-1 px-2 py-1 text-sm text-red-600 dark:text-red-400 hover:underline shrink-0"
                  @click="confirmDelete(room)"
                >
                  <i class="fas fa-trash"></i> {{ $t("admin.delete") }}
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
      <p
        v-if="!loading && rooms.length === 0 && !loadError"
        class="px-4 py-8 text-center text-gray-500 dark:text-slate-400"
      >
        {{ $t("admin.noRoomsYet") }}
      </p>
    </div>

    <ConfirmationPopup
      v-if="roomToDelete"
      :title="$t('admin.delete') + ' ' + $t('admin.room')"
      :message="deleteConfirmMessage"
      :confirmText="$t('admin.delete')"
      :cancelText="$t('admin.cancel')"
      variant="danger"
      :onConfirm="doDelete"
      :onCancel="() => (roomToDelete = null)"
    />

    <MessagePopup
      v-if="messageVisible"
      :isVisible="messageVisible"
      :type="messageType"
      :title="messageTitle"
      :message="messageText"
      @close="messageVisible = false"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useI18n } from "vue-i18n";
import { virtualRoomApi } from "@/api/virtualRoomApi.js";
import LoadingOverlay from "@/components/common/LoadingOverlay.vue";
import ConfirmationPopup from "@/components/common/ConfirmationPopup.vue";
import MessagePopup from "@/components/common/MessagePopup.vue";

const { t } = useI18n();
const rooms = ref([]);
const loading = ref(true);
const loadError = ref(null);
const roomToDelete = ref(null);
const messageVisible = ref(false);
const messageType = ref("info");
const messageTitle = ref("");
const messageText = ref("");
const settingMainId = ref(null);

const deleteConfirmMessage = computed(() =>
  roomToDelete.value
    ? t("admin.deleteRoomConfirm", { name: roomToDelete.value.name })
    : ""
);

async function load() {
  loading.value = true;
  loadError.value = null;
  try {
    const res = await virtualRoomApi.getRoomsForAdmin();
    rooms.value = Array.isArray(res) ? res : res?.items ?? [];
  } catch (e) {
    loadError.value = e?.message || "Failed to load rooms";
  } finally {
    loading.value = false;
  }
}

function confirmDelete(room) {
  roomToDelete.value = room;
}

async function doDelete() {
  if (!roomToDelete.value) return;
  const id = roomToDelete.value.id;
  roomToDelete.value = null;
  try {
    await virtualRoomApi.deleteRoom(id);
    messageType.value = "success";
    messageTitle.value = t("admin.deleted");
    messageText.value = t("admin.deleted") + ".";
    messageVisible.value = true;
    await load();
  } catch (e) {
    messageType.value = "error";
    messageTitle.value = t("admin.error");
    messageText.value = e?.message || t("admin.error") + ".";
    messageVisible.value = true;
  }
}

async function setMainRoom(room) {
  if (!room?.id || settingMainId.value) return;
  settingMainId.value = room.id;
  try {
    await virtualRoomApi.updateRoom(room.id, { isMain: true });
    messageType.value = "success";
    messageTitle.value = t("admin.saved");
    messageText.value = t("admin.mainSceneSet", { name: room.name }) || t("admin.saved");
    messageVisible.value = true;
    await load();
  } catch (e) {
    messageType.value = "error";
    messageTitle.value = t("admin.error");
    messageText.value = e?.message || t("admin.error") + ".";
    messageVisible.value = true;
  } finally {
    settingMainId.value = null;
  }
}

onMounted(load);
</script>
