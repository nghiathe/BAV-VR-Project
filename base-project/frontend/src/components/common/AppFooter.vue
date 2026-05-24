<template>
  <footer
    class="bg-gray-50/80 dark:bg-slate-900/80 backdrop-blur-sm border-t border-slate-200/50 dark:border-slate-700/50 relative z-10 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] dark:shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.2)]">
    <!-- Main Footer Content -->
    <div class="w-full max-w-container mx-auto px-4 sm:px-6 lg:px-8 py-4 lg:py-8">
      <!-- Mobile: Simple layout with logo, text, and copyright -->
      <div class="md:hidden space-y-6">
        <div class="flex items-center gap-3">
          <img :src="isDark ? bavDark : bavLight" alt="BAV" class="h-8 w-auto" />
          <span class="text-lg font-bold text-slate-900 dark:text-slate-100">{{ $t('footer.title') }}</span>
        </div>
        <p class="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{{ $t('footer.description') }}</p>
        <div class="flex items-center gap-4 pt-2">
          <a :href="socialLinks.facebook" target="_blank" rel="noopener noreferrer" aria-label="Facebook"
            class="w-10 h-10 flex items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-blue-600 hover:text-white transition-all duration-200">
            <i class="fab fa-facebook-f w-4 h-4 shrink-0 text-current"></i>
          </a>
          <a :href="socialLinks.linkedin" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"
            class="w-10 h-10 flex items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-blue-700 hover:text-white transition-all duration-200">
            <i class="fab fa-linkedin-in w-4 h-4 shrink-0 text-current"></i>
          </a>
        </div>
      </div>

      <!-- Desktop: Full layout with all columns -->
      <div class="hidden md:grid md:grid-cols-12 gap-8 lg:gap-12">
        <!-- Brand Column -->
        <div class="md:col-span-4 lg:col-span-5 space-y-4">
          <div class="flex items-center gap-3">
            <img :src="isDark ? bavDark : bavLight" alt="BAV" class="h-10 w-auto" />
            <span class="text-xl font-bold text-slate-900 dark:text-slate-100">{{ $t('footer.title') }}</span>
          </div>
          <p class="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-md">
            {{ $t('footer.description') }}
          </p>
          <div class="flex items-center gap-3 pt-2">
            <a :href="socialLinks.facebook" target="_blank" rel="noopener noreferrer" aria-label="Facebook"
              class="w-10 h-10 flex items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-blue-600 hover:text-white transition-all duration-200">
              <i class="fab fa-facebook-f w-4 h-4 shrink-0 text-current"></i>
            </a>
            <a :href="socialLinks.linkedin" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"
              class="w-10 h-10 flex items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-blue-700 hover:text-white transition-all duration-200">
              <i class="fab fa-linkedin-in w-4 h-4 shrink-0 text-current"></i>
            </a>
          </div>
        </div>

        <!-- Navigation Columns -->
        <div class="md:col-span-8 lg:col-span-7 grid grid-cols-2 gap-8 lg:gap-12">
          <!-- Platform Links: Trang chủ, Cổng thông tin -->
          <div>
            <h3 class="text-sm font-bold text-slate-900 dark:text-slate-100 mb-4 uppercase tracking-wide">
              {{ $t('footer.platform') }}
            </h3>
            <ul class="space-y-3">
              <li>
                <RouterLink to="/"
                  class="text-sm text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors duration-200 inline-flex items-center gap-2">
                  <i class="fas fa-chevron-right w-3 h-3 shrink-0 text-current"></i>
                  {{ $t('footer.dashboard') }}
                </RouterLink>
              </li>
              <li>
                <a :href="portalUrl" target="_blank" rel="noopener noreferrer"
                  class="text-sm text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors duration-200 inline-flex items-center gap-2">
                  <i class="fas fa-chevron-right w-3 h-3 shrink-0 text-current"></i>
                  {{ $t('footer.portal') }}
                </a>
              </li>
            </ul>
          </div>

          <!-- Location & Map -->
          <div>
            <h3 class="text-sm font-bold text-slate-900 dark:text-slate-100 mb-4 uppercase tracking-wide">
              {{ $t('footer.locationTitle') }}
            </h3>
            <div class="space-y-3">
              <p class="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {{ $t('footer.address') }}
              </p>
              <a :href="mapLink" target="_blank" rel="noopener noreferrer"
                class="text-sm text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-2">
                {{ $t('home.openInMaps') }}
                <i class="fas fa-external-link-alt w-3 h-3 shrink-0"></i>
              </a>
              <div class="rounded-lg overflow-hidden border border-slate-200 dark:border-slate-600 h-36 w-full max-w-xs">
                <iframe
                  :src="mapEmbedSrc"
                  width="100%"
                  height="100%"
                  style="border:0"
                  allowfullscreen
                  loading="lazy"
                  referrerpolicy="no-referrer-when-downgrade"
                  title="Bản đồ Học viện Ngân hàng"
                  class="block"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Copyright Section -->
    <div class="border-t border-slate-200/50 dark:border-slate-700/50 bg-slate-50/50 dark:bg-slate-800/30">
      <div class="w-full max-w-container mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div class="flex flex-col md:flex-row items-center justify-between gap-4">
          <p class="text-xs text-slate-500 dark:text-slate-400 text-center md:text-left">
            {{ $t('footer.copyright') }}
          </p>
          <div class="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span class="hidden md:inline">Powered by</span>
            <span class="font-semibold text-blue-600 dark:text-blue-400">Chiltecko</span>
          </div>
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import { useTheme } from '@/composables/useTheme'
import { RouterLink } from 'vue-router'

// Logo paths (public folder) – switch by theme
const bavLight = '/Logo_bav_lighttheme.png'
const bavDark = '/Logo_bav_darktheme.png'

const portalUrl = 'https://www.hvnh.edu.vn/'

const socialLinks = {
  facebook: 'https://www.facebook.com/hocviennganhang1961',
  linkedin: 'https://www.linkedin.com/school/banking-academy-vietnam'
}

// Map: same as BranchesSection – Học viện Ngân hàng trụ sở chính, 12 Chùa Bộc, Hà Nội
const mapsQuery = 'Học viện Ngân hàng trụ sở chính, 12 Chùa Bộc, Hà Nội'
const mapLink = `https://www.google.com/maps/search/${encodeURIComponent(mapsQuery)}`
const mapEmbedSrc = `https://www.google.com/maps?q=${encodeURIComponent(mapsQuery)}&output=embed`

const { t } = useI18n()
const { isDark } = useTheme()
</script>

<style scoped></style>
