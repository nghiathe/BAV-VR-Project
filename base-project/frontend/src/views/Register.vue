<template>
  <div class="max-w-md mx-auto py-6">
    <h1 class="text-2xl font-semibold mb-5">Sign up</h1>
    <RegisterForm @success="onSuccess" />
    <p class="mt-5 text-sm text-gray-500 dark:text-slate-400">
      Already have an account? <router-link to="/login" class="text-blue-600 dark:text-blue-400 hover:underline">Sign in</router-link>
    </p>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router';
import RegisterForm from '@/components/auth/RegisterForm.vue';

const router = useRouter();

const onSuccess = () => {
  router.push('/');
};
</script>
