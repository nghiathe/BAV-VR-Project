<template>
  <form @submit.prevent="handleSubmit" class="flex flex-col gap-4">
    <div class="flex flex-col gap-1.5">
      <label for="displayName" class="text-sm font-medium text-gray-700 dark:text-slate-300">Display name</label>
      <input id="displayName" v-model="displayName" type="text" placeholder="Your name" :disabled="loading"
        class="px-3 py-2.5 border border-gray-300 dark:border-slate-600 rounded-lg text-base bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-60" />
    </div>
    <div class="flex flex-col gap-1.5">
      <label for="email" class="text-sm font-medium text-gray-700 dark:text-slate-300">Email</label>
      <input id="email" v-model="email" type="email" required placeholder="your@email.com" :disabled="loading"
        class="px-3 py-2.5 border border-gray-300 dark:border-slate-600 rounded-lg text-base bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-60" />
    </div>
    <div class="flex flex-col gap-1.5">
      <label for="password" class="text-sm font-medium text-gray-700 dark:text-slate-300">Password (min 8)</label>
      <div class="relative">
        <input id="password" v-model="password" :type="showPassword ? 'text' : 'password'" required minlength="8"
          placeholder="••••••••" :disabled="loading"
          class="w-full px-3 py-2.5 pr-14 border border-gray-300 dark:border-slate-600 rounded-lg text-base bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-60" />
        <button type="button"
          class="absolute right-2 top-1/2 -translate-y-1/2 bg-transparent border-none text-gray-500 dark:text-slate-400 cursor-pointer text-xs hover:text-gray-700 dark:hover:text-slate-200"
          @click="showPassword = !showPassword">
          {{ showPassword ? 'Hide' : 'Show' }}
        </button>
      </div>
    </div>
    <div class="flex flex-col gap-1.5">
      <label for="confirmPassword" class="text-sm font-medium text-gray-700 dark:text-slate-300">Confirm
        password</label>
      <input id="confirmPassword" v-model="confirmPassword" :type="showConfirm ? 'text' : 'password'" required
        placeholder="••••••••" :disabled="loading"
        class="px-3 py-2.5 border border-gray-300 dark:border-slate-600 rounded-lg text-base bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-60" />
    </div>
    <div v-if="passwordMismatch"
      class="px-3 py-2.5 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-600 dark:text-red-400 text-sm">
      Passwords do not match.
    </div>
    <div v-if="error"
      class="px-3 py-2.5 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-600 dark:text-red-400 text-sm">
      {{ error }}
    </div>
    <button type="submit"
      class="px-5 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed text-white text-base font-medium rounded-lg transition-colors"
      :disabled="loading || passwordMismatch">
      {{ loading ? 'Signing up...' : 'Sign up' }}
    </button>
  </form>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useAuth } from '@/composables/useAuth';

const emit = defineEmits(['success']);
const { signUp, loading, error } = useAuth();
const displayName = ref('');
const email = ref('');
const password = ref('');
const confirmPassword = ref('');
const showPassword = ref(false);
const showConfirm = ref(false);

const passwordMismatch = computed(
  () => password.value && confirmPassword.value && password.value !== confirmPassword.value
);

const handleSubmit = async () => {
  if (passwordMismatch.value) return;
  const result = await signUp(email.value, password.value, displayName.value || null);
  if (result.user && !result.error) emit('success');
  if (result.message) emit('success');
};
</script>
