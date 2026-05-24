<template>
  <div class="py-6">
    <LoadingOverlay :show="loading" :full-page="true" message="Loading..." />
    <p class="mb-4">
      <router-link to="/posts" class="text-blue-600 dark:text-blue-400 hover:underline">← Back to list</router-link>
    </p>
    <div v-if="error" class="text-red-600 dark:text-red-400 mb-4">{{ error }}</div>
    <template v-else-if="post">
      <h1 class="text-2xl font-semibold mb-3">{{ post.title }}</h1>
      <p v-if="post.content" class="mb-3 whitespace-pre-wrap text-gray-700 dark:text-slate-300">{{ post.content }}</p>
      <span class="text-sm text-gray-500 dark:text-slate-400">by {{ post.author?.displayName || post.author?.email || '—' }}</span>
    </template>
    <p v-else-if="!loading" class="text-gray-500 dark:text-slate-400">Not found.</p>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { postsApi } from '@/api/postsApi.js';
import LoadingOverlay from '@/components/common/LoadingOverlay.vue';

const route = useRoute();
const post = ref(null);
const loading = ref(true);
const error = ref(null);

async function fetchPost(id) {
  if (!id) return;
  loading.value = true;
  error.value = null;
  try {
    post.value = await postsApi.getById(id);
  } catch (e) {
    error.value = e?.message || 'Failed to load post';
  } finally {
    loading.value = false;
  }
}

onMounted(() => fetchPost(route.params.id));
watch(() => route.params.id, (id) => fetchPost(id));
</script>
