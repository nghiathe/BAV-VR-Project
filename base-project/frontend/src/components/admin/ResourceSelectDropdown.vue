<template>
  <div class="resource-select-dropdown relative" ref="rootRef">
    <button
      type="button"
      class="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-left text-sm text-gray-900 dark:text-white min-w-[140px] focus:ring-2 focus:ring-blue-500 focus:border-blue-500 flex items-center justify-between gap-2"
      :class="{ 'opacity-70': loading && !open }"
      @click="open = !open"
    >
      <span class="truncate">{{ selectedLabel || placeholder }}</span>
      <i class="fas fa-chevron-down text-xs shrink-0 transition-transform" :class="{ 'rotate-180': open }"></i>
    </button>
    <div
      v-if="open"
      class="absolute left-0 right-0 top-full mt-1 z-50 rounded-lg border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800 shadow-lg max-h-56 overflow-hidden flex flex-col"
    >
      <div
        ref="listRef"
        class="overflow-y-auto overscroll-contain flex-1 min-h-0 py-1"
        @scroll="onScroll"
      >
        <button
          v-for="r in options"
          :key="r.id"
          type="button"
          class="w-full px-3 py-2 text-left text-sm text-gray-800 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-700 truncate"
          :class="{ 'bg-blue-50 dark:bg-blue-900/30': modelValue === r.id }"
          @click="select(r)"
        >
          {{ getOptionLabel(r) }}
        </button>
        <div v-if="loading" class="px-3 py-2 text-sm text-gray-500 dark:text-slate-400">
          {{ loadingLabel }}
        </div>
        <div v-else-if="!loading && options.length === 0" class="px-3 py-2 text-sm text-gray-500 dark:text-slate-400">
          {{ emptyLabel }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from "vue";

const props = defineProps({
  modelValue: { type: String, default: "" },
  options: { type: Array, default: () => [] },
  hasMore: { type: Boolean, default: false },
  loading: { type: Boolean, default: false },
  placeholder: { type: String, default: "— Chọn tài nguyên —" },
  loadingLabel: { type: String, default: "Đang tải..." },
  emptyLabel: { type: String, default: "Chưa có tài nguyên." },
});

const emit = defineEmits(["update:modelValue", "loadMore", "open"]);

const rootRef = ref(null);
const listRef = ref(null);
const open = ref(false);

/** Label for a resource: title, url, or for GRID "Grid (n mục)", fallback id. */
function getOptionLabel(r) {
  if (!r || typeof r !== "object") return "—";
  const title = r.title?.trim?.() || r.title;
  const url = r.url?.trim?.() || r.url;
  if (title) return title;
  if (url) return url;
  if (r.type === "GRID" && r.metadata?.items?.length) {
    return `Grid (${r.metadata.items.length} mục)`;
  }
  if (r.type === "GRID") return "Grid";
  if (r.id) return String(r.id).slice(0, 8) + "…";
  return "—";
}

const selectedLabel = computed(() => {
  if (!props.modelValue) return "";
  const r = props.options.find((o) => o && String(o.id) === String(props.modelValue));
  return r ? getOptionLabel(r) : "";
});

function select(r) {
  emit("update:modelValue", r.id);
  open.value = false;
}

function onScroll() {
  const el = listRef.value;
  if (!el || !props.hasMore || props.loading) return;
  const { scrollTop, clientHeight, scrollHeight } = el;
  if (scrollTop + clientHeight >= scrollHeight - 30) {
    emit("loadMore");
  }
}

watch(open, (isOpen) => {
  if (isOpen) emit("open");
});

function onDocClick(e) {
  if (rootRef.value && !rootRef.value.contains(e.target)) open.value = false;
}

onMounted(() => {
  document.addEventListener("click", onDocClick, true);
});
onUnmounted(() => {
  document.removeEventListener("click", onDocClick, true);
});
</script>
