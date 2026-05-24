<template>
  <div class="py-6">
    <LoadingOverlay :show="loading" :full-page="true" message="Loading..." />
    <h1 class="text-2xl font-semibold mb-4">Posts</h1>
    <div v-if="auth.isAuthenticated.value" class="flex flex-wrap gap-2 mb-5">
      <input v-model="newTitle" placeholder="Title"
        class="px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg text-sm min-w-[120px] bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500" />
      <input v-model="newContent" placeholder="Content (optional)"
        class="px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg text-sm min-w-[120px] bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500" />
      <button type="button"
        class="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition-colors"
        :disabled="creating || !newTitle.trim()" @click="createPost">
        {{ creating ? 'Creating...' : 'Create' }}
      </button>
    </div>
    <div v-if="loadError" class="text-red-600 dark:text-red-400 mb-4">{{ loadError }}</div>
    <ul v-else class="list-none space-y-3">
      <li v-for="post in items" :key="post.id"
        class="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-600 rounded-lg p-4">
        <router-link :to="`/posts/${post.id}`"
          class="block font-semibold text-gray-900 dark:text-slate-100 hover:underline">
          {{ post.title }}
        </router-link>
        <p v-if="post.content" class="mt-2 text-sm text-gray-600 dark:text-slate-400">{{ post.content }}</p>
        <span class="text-xs text-gray-500 dark:text-slate-500 mt-2 block">
          by {{ post.author?.displayName || post.author?.email || '—' }}
        </span>
      </li>
    </ul>
    <p v-if="!loading && items.length === 0 && !loadError" class="text-gray-500 dark:text-slate-400">No posts yet.</p>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useBackendAuth } from '@/composables/useBackendAuth';
import { postsApi } from '@/api/postsApi.js';
import LoadingOverlay from '@/components/common/LoadingOverlay.vue';

const auth = useBackendAuth();
const items = ref([]);
const loading = ref(true);
const loadError = ref(null);
const creating = ref(false);
const newTitle = ref('');
const newContent = ref('');

async function load() {
  loading.value = true;
  loadError.value = null;
  try {
    const res = await postsApi.getList({ take: 50 });
    items.value = Array.isArray(res) ? res : res?.items ?? [];
  } catch (e) {
    loadError.value = e?.message || 'Failed to load posts';
  } finally {
    loading.value = false;
  }
}

async function createPost() {
  if (!newTitle.value.trim()) return;
  creating.value = true;
  try {
    await postsApi.create({ title: newTitle.value.trim(), content: newContent.value.trim() || undefined });
    newTitle.value = '';
    newContent.value = '';
    await load();
  } catch (e) {
    console.error(e);
  } finally {
    creating.value = false;
  }
}

onMounted(load);
</script>
