<!--
  PageLayout – content wrapper with slots (title, grid-content, page-content, footer).
  Use inside route views when you need structured page layout.
-->
<template>
  <div
    class="w-full max-w-full grid overflow-hidden transition-colors h-[calc(100vh-var(--header-height,56px))] bg-gray-50 dark:bg-slate-900"
    :style="layoutStyle">
    <header v-if="$slots.title"
      class="flex-shrink-0 bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-600" role="banner">
      <div class="px-4 py-3 md:px-6 md:py-4 max-w-full">
        <slot name="title"></slot>
      </div>
    </header>

    <section v-if="$slots['grid-content']" class="flex flex-col min-h-0 overflow-hidden" role="region"
      aria-label="Data grid content">
      <div class="flex-1 flex flex-col min-h-0 p-3 md:p-4">
        <slot name="grid-content"></slot>
      </div>
    </section>

    <section v-if="$slots['canvas-content']" class="flex flex-col min-h-0 overflow-hidden" role="region"
      aria-label="Canvas content">
      <div class="flex-1 flex flex-col min-h-0">
        <slot name="canvas-content"></slot>
      </div>
    </section>

    <section v-if="$slots['add-details']" class="flex flex-col min-h-0 overflow-hidden" role="region"
      aria-label="Detail form content">
      <div class="flex-1 flex flex-col min-h-0">
        <slot name="add-details"></slot>
      </div>
    </section>

    <main v-if="shouldShowPageContent"
      class="overflow-y-auto overflow-x-hidden min-h-0 scroll-smooth overscroll-contain" role="main">
      <div class="py-6 px-4 md:py-8 md:px-6 max-w-full">
        <slot name="page-content"></slot>
      </div>
    </main>

    <footer v-if="$slots.footer"
      class="flex-shrink-0 bg-white dark:bg-slate-800 border-t border-gray-200 dark:border-slate-600 max-h-20"
      role="contentinfo">
      <div class="h-full flex items-center px-4">
        <slot name="footer"></slot>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { computed, useSlots } from 'vue';

const slots = useSlots();

const hasGridContent = computed(() => !!slots['grid-content']);
const hasCanvasContent = computed(() => !!slots['canvas-content']);
const hasAddDetails = computed(() => !!slots['add-details']);
const hasFooter = computed(() => !!slots.footer);
const hasTitle = computed(() => !!slots.title);

const shouldShowPageContent = computed(() => {
  return !!slots['page-content'] && !hasGridContent.value && !hasCanvasContent.value && !hasAddDetails.value;
});

const layoutStyle = computed(() => {
  const rows = [];
  if (hasTitle.value) rows.push('auto');
  if (hasGridContent.value || hasCanvasContent.value || hasAddDetails.value || shouldShowPageContent.value) {
    rows.push('1fr');
  }
  if (hasFooter.value) rows.push('auto');
  return { gridTemplateRows: rows.length > 0 ? rows.join(' ') : '1fr' };
});
</script>
