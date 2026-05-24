<template>
  <div class="max-w-md mx-auto py-6">
    <h1 class="text-2xl font-semibold mb-5 text-gray-900 dark:text-white">
      {{ $t("auth.signIn") || "Đăng nhập" }}
    </h1>
    <LoginForm @success="onSuccess" />
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router';
import LoginForm from '@/components/auth/LoginForm.vue';

const router = useRouter();

const onSuccess = () => {
  router.push('/');
};
</script>
