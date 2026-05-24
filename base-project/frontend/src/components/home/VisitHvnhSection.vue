<template>
  <section
    class="visit-section py-12 sm:py-16 px-4 sm:px-6 bg-white dark:bg-slate-800/50 border-t border-gray-200 dark:border-slate-600"
    aria-label="Liên kết HVNH và bản đồ"
  >
    <div class="max-w-4xl mx-auto">
      <div class="flex flex-col sm:flex-row gap-6 sm:gap-8">
        <div class="flex flex-col gap-2 min-w-0">
          <a
            :href="portalUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-2 text-bav-navy dark:text-bav-gold-light font-medium hover:underline focus:outline-none focus:ring-2 focus:ring-(--bav-gold) rounded"
          >
            <i class="fas fa-link opacity-70" aria-hidden="true"></i>
            <span>{{ $t('home.portalLinkShort') }}</span>
          </a>
          <span class="inline-flex items-center gap-2 text-sm text-gray-600 dark:text-slate-400">
            <i class="fas fa-map-marker-alt text-bav-gold shrink-0" aria-hidden="true"></i>
            <span>{{ $t('home.heroAddress') }}</span>
          </span>
          <a
            :href="mapsSearchUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-2 text-sm text-bav-navy dark:text-bav-gold-light hover:underline mt-1"
          >
            {{ $t('home.openInMaps') }}
            <i class="fas fa-external-link-alt text-xs" aria-hidden="true"></i>
          </a>
        </div>
        <a
          ref="mapBlockRef"
          :href="mapsSearchUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="visit-map-block rounded-xl overflow-hidden border border-gray-200 dark:border-slate-600 w-full sm:max-w-md h-[140px] sm:h-[160px] focus:outline-none focus:ring-2 focus:ring-(--bav-gold) block shrink-0"
          :title="$t('home.openInMaps')"
        >
          <iframe
            v-if="mapVisible"
            :src="mapsEmbedUrl"
            class="w-full h-full pointer-events-none"
            style="border:0; filter: grayscale(20%);"
            loading="lazy"
            referrerpolicy="no-referrer-when-downgrade"
            :title="$t('home.openInMaps')"
          />
        </a>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useI18n } from 'vue-i18n';

defineProps({
  portalUrl: { type: String, default: 'https://www.hvnh.edu.vn/' },
  mapsEmbedUrl: { type: String, required: true },
  mapsSearchUrl: { type: String, required: true },
});

const { t: $t } = useI18n();
const mapBlockRef = ref(null);
const mapVisible = ref(false);

onMounted(() => {
  if (!mapBlockRef.value) return;
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries[0]?.isIntersecting) mapVisible.value = true;
    },
    { rootMargin: '100px' }
  );
  observer.observe(mapBlockRef.value);
});
</script>

<style scoped>
.visit-section {
  --bav-navy: #0c2340;
  --bav-gold: #c9a227;
  --bav-gold-light: #e5c65c;
}
</style>
