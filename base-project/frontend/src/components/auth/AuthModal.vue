<template>
  <div v-if="isOpen" class="fixed inset-0 z-[1000] flex items-center justify-center bg-black/50" @click.self="close">
    <div
      class="bg-white dark:bg-slate-800 rounded-xl w-[90%] max-w-[420px] max-h-[90vh] overflow-y-auto shadow-2xl relative pt-10">
      <button type="button"
        class="absolute top-3 right-3 w-8 h-8 flex items-center justify-center bg-transparent border-none text-gray-500 dark:text-slate-400 cursor-pointer text-2xl leading-none hover:text-gray-700 dark:hover:text-slate-200 rounded-lg"
        aria-label="Close" @click="close">
        ×
      </button>
      <div class="flex border-b border-gray-200 dark:border-slate-600 px-5">
        <button type="button"
          class="flex-1 py-3.5 text-[15px] font-medium text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-200 bg-transparent border-none cursor-pointer border-b-2 border-transparent transition-colors"
          :class="{ '!text-blue-600 dark:!text-blue-400 !border-blue-600 dark:!border-blue-400': activeTab === 'login' }"
          @click="activeTab = 'login'">
          Sign in
        </button>
        <button type="button"
          class="flex-1 py-3.5 text-[15px] font-medium text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-200 bg-transparent border-none cursor-pointer border-b-2 border-transparent transition-colors"
          :class="{ '!text-blue-600 dark:!text-blue-400 !border-blue-600 dark:!border-blue-400': activeTab === 'register' }"
          @click="activeTab = 'register'">
          Sign up
        </button>
      </div>
      <div class="p-5">
        <LoginForm v-if="activeTab === 'login'" @success="onLoginSuccess" />
        <RegisterForm v-if="activeTab === 'register'" @success="onRegisterSuccess" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import LoginForm from './LoginForm.vue';
import RegisterForm from './RegisterForm.vue';

defineProps({
  isOpen: { type: Boolean, default: false },
});

const emit = defineEmits(['close', 'success']);
const activeTab = ref('login');

const close = () => emit('close');

const onLoginSuccess = () => {
  emit('success');
  close();
};

const onRegisterSuccess = () => {
  activeTab.value = 'login';
  emit('success');
};
</script>
