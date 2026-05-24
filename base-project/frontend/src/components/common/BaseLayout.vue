<template>
  <a href="#main-content" class="skip-link">Skip to main content</a>

  <!-- h-screen + overflow-hidden: khóa chiều cao = viewport, chỉ #main-scroll cuộn → TOC cố định -->
  <div class="flex h-screen min-h-0 overflow-hidden w-full bg-gray-50 dark:bg-slate-900">
    <Transition name="fade">
      <div v-if="isAdmin && isSidebarOpen && isMobileOrTablet" class="fixed inset-0 z-[45] bg-black/50 backdrop-blur-sm"
        @click="closeSidebar" aria-hidden="true" />
    </Transition>

    <aside v-if="isAdmin" class="sidebar-base" :class="sidebarClasses" :style="sidebarStyle" role="navigation"
      aria-label="Main navigation">
      <!-- Logo học viện (giữa) + nút collapse/expand (sát viền phải, dọc giữa) -->
      <div
        class="sidebar-header relative flex items-center justify-center p-3 border-b border-gray-200 dark:border-slate-600 min-h-12">
        <RouterLink to="/" class="flex items-center justify-center min-w-0 no-underline"
          :aria-label="t('common.goToHomepage')" @click="handleNavClick">
          <img :src="headerLogoUrl" alt="Logo" class="h-9 w-auto object-contain shrink-0 max-w-[140px]" />
        </RouterLink>
        <button v-if="!isMobileOrTablet" type="button"
          class="sidebar-toggle-btn absolute right-0 top-1/2 -translate-y-1/2 flex items-center justify-center w-9 h-9 rounded-l-lg bg-gray-100 dark:bg-slate-600 text-gray-500 dark:text-slate-400 hover:bg-gray-200 dark:hover:bg-slate-500 hover:text-gray-700 dark:hover:text-white transition-colors shrink-0"
          @click.stop="toggleSidebarCollapse"
          :aria-label="isSidebarExpanded ? t('common.collapseSidebar') : t('common.expandSidebar')"
          :title="isSidebarExpanded ? t('common.collapseSidebar') : t('common.expandSidebar')">
          <i :class="isSidebarExpanded ? 'fas fa-angle-double-left' : 'fas fa-angle-double-right'"
            class="w-4 h-4 shrink-0 text-current"></i>
        </button>
        <button v-if="isMobileOrTablet" type="button"
          class="sidebar-toggle-btn absolute right-0 top-1/2 -translate-y-1/2 flex items-center justify-center w-9 h-9 rounded-l-lg bg-gray-100 dark:bg-slate-600 text-gray-500 dark:text-slate-400 hover:bg-gray-200 dark:hover:bg-slate-500 transition-colors shrink-0"
          @click="closeSidebar" :aria-label="t('common.closeMenu')">
          <i class="fas fa-times w-4 h-4 shrink-0 text-current"></i>
        </button>
      </div>

      <nav class="flex-1 py-4 px-3 overflow-y-auto overflow-x-hidden sidebar-nav-padding">
        <RouterLink to="/admin/dashboard" class="sidebar-link-base"
          :class="{ 'sidebar-link-active': $route.path === '/admin/dashboard' }"
          :aria-current="$route.path === '/admin/dashboard' ? 'page' : undefined"
          :title="!isSidebarExpanded ? t('sidebar.dashboard') : undefined" @click="handleNavClick">
          <i class="fas fa-chart-line w-5 h-5 shrink-0 text-center text-current"></i>
          <span v-if="isSidebarExpanded" class="text-sm font-medium whitespace-nowrap">{{ t('sidebar.dashboard')
            }}</span>
        </RouterLink>
        <RouterLink to="/" class="sidebar-link-base" :class="{ 'sidebar-link-active': $route.path === '/' }"
          :aria-current="$route.path === '/' ? 'page' : undefined"
          :title="!isSidebarExpanded ? t('sidebar.previewHome') : undefined" @click="handlePreviewHomeClick">
          <i class="fas fa-home w-5 h-5 shrink-0 text-center text-current"></i>
          <span v-if="isSidebarExpanded" class="text-sm font-medium whitespace-nowrap">{{ t('sidebar.previewHome')
            }}</span>
        </RouterLink>
        <!-- Admin submenu: when collapsed single link, when expanded parent + child -->
        <template v-if="isAdmin">
          <RouterLink v-if="!isSidebarExpanded" to="/admin/virtual-rooms" class="sidebar-link-base"
            :class="{ 'sidebar-link-active': $route.path.startsWith('/admin') }"
            :aria-current="$route.path.startsWith('/admin') ? 'page' : undefined" :title="t('admin.title')"
            @click="handleNavClick">
            <i class="fas fa-door-open w-5 h-5 shrink-0 text-center text-current"></i>
          </RouterLink>
          <template v-else>
            <button type="button" class="sidebar-link-base w-full text-left"
              :class="{ 'sidebar-link-active': $route.path.startsWith('/admin') }" :aria-expanded="adminSubmenuOpen"
              :aria-controls="'admin-submenu'" @click="adminSubmenuOpen = !adminSubmenuOpen">
              <i class="fas fa-building w-5 h-5 shrink-0 text-center text-current"></i>
              <span class="text-sm font-medium whitespace-nowrap">{{ t('admin.title') }}</span>
              <i class="fas fa-chevron-down w-4 h-4 shrink-0 ml-auto transition-transform"
                :class="{ 'rotate-180': adminSubmenuOpen }"></i>
            </button>
            <div v-show="adminSubmenuOpen" id="admin-submenu" class="admin-submenu pl-4 mt-1 space-y-0">
              <RouterLink to="/admin/virtual-rooms" class="sidebar-link-base sidebar-sublink"
                :class="{ 'sidebar-link-active': $route.path.startsWith('/admin/virtual-rooms') }"
                :aria-current="$route.path.startsWith('/admin/virtual-rooms') ? 'page' : undefined"
                @click="handleNavClick">
                <i class="fas fa-door-open w-5 h-5 shrink-0 text-center text-current"></i>
                <span class="text-sm font-medium whitespace-nowrap">{{ t('admin.virtualRooms') }}</span>
              </RouterLink>
              <RouterLink to="/admin/uploads" class="sidebar-link-base sidebar-sublink"
                :class="{ 'sidebar-link-active': $route.path.startsWith('/admin/uploads') }"
                :aria-current="$route.path.startsWith('/admin/uploads') ? 'page' : undefined"
                @click="handleNavClick">
                <i class="fas fa-folder-open w-5 h-5 shrink-0 text-center text-current"></i>
                <span class="text-sm font-medium whitespace-nowrap">{{ t('admin.uploadsLibrary') }}</span>
              </RouterLink>
            </div>
          </template>
        </template>
        <RouterLink v-if="isAdmin" to="/settings" class="sidebar-link-base"
          :class="{ 'sidebar-link-active': $route.path.startsWith('/settings') }"
          :aria-current="$route.path.startsWith('/settings') ? 'page' : undefined"
          :title="!isSidebarExpanded ? t('common.settings') : undefined" @click="handleNavClick">
          <i class="fas fa-cog w-5 h-5 shrink-0 text-center text-current"></i>
          <span v-if="isSidebarExpanded" class="text-sm font-medium whitespace-nowrap">{{ t('common.settings') }}</span>
        </RouterLink>
      </nav>

      <div class="p-3 border-t border-gray-200 dark:border-slate-600 sidebar-footer-padding space-y-1">
        <button type="button" class="sidebar-footer-btn-base" @click="toggleTheme"
          :aria-label="isDark ? t('common.switchToLight') : t('common.switchToDark')"
          :title="isDark ? t('common.lightMode') : t('common.darkMode')">
          <i :class="isDark ? 'fas fa-sun' : 'fas fa-moon'" class="w-5 h-5 shrink-0 text-center text-current"></i>
          <span v-if="isSidebarExpanded" class="text-sm font-medium whitespace-nowrap">{{
            isDark ? t('common.lightMode') : t('common.darkMode')
          }}</span>
        </button>
        <!-- Lang toggle button below theme toggle -->
        <div class="relative sidebar-language-dropdown w-full">
          <button type="button" class="sidebar-footer-btn-base w-full" @click="showLanguageMenu = !showLanguageMenu"
            :aria-expanded="showLanguageMenu" :aria-label="t('common.language')" :title="t('common.language')">
            <i class="fas fa-globe w-5 h-5 shrink-0 text-center text-current"></i>
            <span v-if="isSidebarExpanded" class="text-sm font-medium whitespace-nowrap">
              {{ currentLocale === 'vi' ? 'Tiếng Việt' : 'English' }}
            </span>
            <i v-if="isSidebarExpanded"
              class="fas fa-chevron-down w-3 h-3 shrink-0 text-gray-400 dark:text-slate-500 ml-auto"></i>
          </button>
          <Transition name="dropdown">
            <div v-if="showLanguageMenu"
              class="absolute left-0 bottom-[calc(100%+8px)] min-w-[180px] bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-600 rounded-xl shadow-lg py-2 z-[var(--z-dropdown)]"
              style="margin-left: 0.25rem" @click.stop role="menu">
            <button type="button"
              class="w-full flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
              :class="{ 'bg-blue-50 dark:bg-slate-700': currentLocale === 'vi' }" @click="setLocale('vi')">
              🇻🇳 <span>Tiếng Việt</span>
              <i v-if="currentLocale === 'vi'" class="fas fa-check ml-auto text-blue-600 dark:text-blue-400"></i>
            </button>
            <button type="button"
              class="w-full flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
              :class="{ 'bg-blue-50 dark:bg-slate-700': currentLocale === 'en' }" @click="setLocale('en')">
              🇺🇸 <span>English</span>
              <i v-if="currentLocale === 'en'" class="fas fa-check ml-auto text-blue-600 dark:text-blue-400"></i>
            </button>
          </div>
          </Transition>
        </div>
        <template v-if="auth.isAuthenticated.value">
          <div class="relative sidebar-user-dropdown w-full">
          <button type="button" class="sidebar-footer-btn-base w-full"
            :aria-expanded="showSidebarUserMenu" aria-haspopup="true" :aria-label="t('common.userMenu')"
            @click="showSidebarUserMenu = !showSidebarUserMenu">
            <div
              class="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-semibold shrink-0">
              {{ (auth.user.value?.displayName || auth.user.value?.email || 'U').charAt(0).toUpperCase() }}
            </div>
            <span v-if="isSidebarExpanded" class="text-sm font-medium whitespace-nowrap truncate min-w-0">
              {{ auth.user.value?.displayName || auth.user.value?.email || t('common.user') }}
            </span>
            <i v-if="isSidebarExpanded"
              class="fas fa-chevron-down w-3 h-3 shrink-0 text-gray-400 dark:text-slate-500 ml-auto"></i>
          </button>
          <Transition name="dropdown">
            <div v-if="showSidebarUserMenu"
            class="absolute left-0 bottom-[calc(100%+8px)] min-w-[200px] w-full max-w-[calc(100vw-2rem)] bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-600 rounded-xl shadow-lg py-2 z-[var(--z-dropdown)]"
            role="menu">
            <div class="flex items-center gap-3 px-4 py-3">
              <div
                class="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center text-base font-semibold shrink-0">
                {{ (auth.user.value?.displayName || auth.user.value?.email || 'U').charAt(0).toUpperCase() }}
              </div>
              <div class="min-w-0">
                <p class="font-medium text-gray-900 dark:text-white truncate m-0">{{
                  auth.user.value?.displayName ||
                  t('common.user') }}</p>
                <p class="text-xs text-gray-500 dark:text-slate-400 truncate m-0">{{ auth.user.value?.email ||
                  '' }}
                </p>
              </div>
            </div>
            <hr class="my-2 border-0 border-t border-gray-200 dark:border-slate-600" />
            <RouterLink to="/profile" class="header-dropdown-item-base w-full no-underline block"
              @click="showSidebarUserMenu = false; handleNavClick()" role="menuitem">
              <i class="fas fa-user w-4 h-4 shrink-0 text-current"></i>
              <span>{{ t('common.account') }}</span>
            </RouterLink>
            <hr class="my-2 border-0 border-t border-gray-200 dark:border-slate-600" />
            <button type="button" class="header-dropdown-item-base w-full border-none bg-transparent cursor-pointer"
              :class="{ 'opacity-50 cursor-not-allowed': isSigningOut }" :disabled="isSigningOut" role="menuitem"
              @click="handleSignOut">
              <i :class="isSigningOut ? 'fas fa-spinner fa-spin' : 'fas fa-sign-out-alt'"
                class="w-4 h-4 shrink-0 text-current"></i>
              <span>{{ isSigningOut ? t('common.signingOut') : t('common.signOut') }}</span>
            </button>
          </div>
          </Transition>
        </div>
      </template>
        <RouterLink v-else to="/" class="sidebar-footer-btn-base no-underline" :aria-label="t('common.homepage')"
          :title="t('common.homepage')" @click="handleNavClick">
          <i class="fas fa-home w-5 h-5 shrink-0 text-center text-current"></i>
          <span v-if="isSidebarExpanded" class="text-sm font-medium whitespace-nowrap">{{ t('common.homepage') }}</span>
        </RouterLink>
      </div>
    </aside>

    <div class="flex-1 flex flex-col min-h-0 overflow-hidden w-full transition-[margin] duration-300 ease-out"
      :style="mainWrapperStyle">
      <!-- Admin mobile: thanh mỏng chỉ có nút mở sidebar (không dùng header) -->
      <div v-if="isAdmin && isMobileOrTablet"
        class="sticky top-0 z-[var(--z-fixed)] flex shrink-0 items-center gap-3 h-12 px-4 bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-600">
        <button type="button"
          class="flex items-center justify-center w-10 h-10 rounded-lg bg-gray-100 dark:bg-slate-600 text-gray-700 dark:text-slate-200 hover:bg-gray-200 dark:hover:bg-slate-500 transition-colors"
          @click="openSidebar" :aria-label="t('common.openMenu')">
          <i class="fas fa-bars w-5 h-5 shrink-0 text-current"></i>
        </button>
        <RouterLink to="/" class="flex items-center min-w-0 no-underline" :aria-label="t('common.goToHomepage')">
          <img :src="headerLogoUrl" alt="Logo" class="h-8 w-auto object-contain shrink-0" />
        </RouterLink>
      </div>
      <!-- Header chỉ hiện cho visitor (không phải admin), khi không ở trang chủ -->
      <header v-if="showHeader"
        class="sticky top-0 z-[var(--z-fixed)] flex shrink-0 items-center justify-between h-[var(--header-height)] px-4 md:px-6 bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-600"
        role="banner">
        <div class="flex items-center gap-3 min-w-0">
          <button v-if="isAdmin" type="button"
            class="lg:hidden flex items-center justify-center w-10 h-10 rounded-lg bg-gray-100 dark:bg-slate-600 text-gray-700 dark:text-slate-200 hover:bg-gray-200 dark:hover:bg-slate-500 transition-colors"
            @click="openSidebar" :aria-label="t('common.openMenu')">
            <i class="fas fa-bars w-5 h-5 shrink-0 text-current"></i>
          </button>
          <RouterLink to="/" class="flex items-center gap-3 min-w-0 no-underline"
            :aria-label="t('common.goToHomepage')">
            <img :src="headerLogoUrl" alt="Logo" class="h-9 md:h-10 w-auto object-contain shrink-0" />
            <h1
              class="text-[15px] sm:text-base lg:text-[17px] font-semibold text-gray-900 dark:text-white whitespace-nowrap hidden sm:block m-0">
              {{ headerSiteTitle }}</h1>
          </RouterLink>
        </div>

        <div class="flex items-center gap-2 md:gap-3 header-dropdown">
          <div class="relative header-dropdown">
            <button type="button"
              class="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-transparent text-gray-600 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-600 hover:text-gray-900 dark:hover:text-white transition-colors border-none cursor-pointer"
              :aria-expanded="showLanguageMenu" aria-haspopup="true" :aria-label="t('common.changeLanguage')"
              @click="toggleLanguage">
              <span class="text-base">{{ currentLocale === 'vi' ? '🇻🇳' : '🇺🇸' }}</span>
              <span class="text-[13px] font-medium hidden sm:inline">{{ currentLocale === 'vi' ? 'VI' : 'EN' }}</span>
            </button>
            <Transition name="dropdown">
              <div v-if="showLanguageMenu"
                class="absolute right-0 top-[calc(100%+8px)] min-w-[180px] bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-600 rounded-xl shadow-lg py-2 z-[var(--z-dropdown)]"
                role="menu">
                <button type="button" class="header-dropdown-item-base w-full"
                  :class="{ '!text-blue-600 dark:!text-blue-400': currentLocale === 'en' }" role="menuitem"
                  @click="setLocale('en')">
                  <span>🇺🇸</span><span>{{ t('common.english') }}</span>
                </button>
                <button type="button" class="header-dropdown-item-base w-full"
                  :class="{ '!text-blue-600 dark:!text-blue-400': currentLocale === 'vi' }" role="menuitem"
                  @click="setLocale('vi')">
                  <span>🇻🇳</span><span>{{ t('common.vietnamese') }}</span>
                </button>
              </div>
            </Transition>
          </div>

          <button type="button"
            class="flex items-center justify-center p-2 rounded-lg bg-transparent text-gray-600 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-600 border-none cursor-pointer"
            @click="toggleTheme" :aria-label="isDark ? t('common.switchToLight') : t('common.switchToDark')">
            <i :class="isDark ? 'fas fa-sun' : 'fas fa-moon'" class="w-4 h-4 shrink-0 text-current"></i>
          </button>

          <!-- Admin: user menu hoặc Login + Register -->
          <template v-if="isAdmin">
            <template v-if="auth.isAuthenticated.value">
              <div class="relative header-dropdown">
                <button type="button"
                  class="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-transparent hover:bg-gray-100 dark:hover:bg-slate-600 border-none cursor-pointer transition-colors"
                  :aria-expanded="showUserMenu" aria-haspopup="true" :aria-label="t('common.userMenu')"
                  @click="toggleUserMenu">
                  <div
                    class="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-semibold shrink-0">
                    {{ (auth.user.value?.displayName || auth.user.value?.email || 'U').charAt(0).toUpperCase() }}
                  </div>
                  <span
                    class="text-sm font-medium text-gray-700 dark:text-slate-200 max-w-[120px] truncate hidden md:block">
                    {{ auth.user.value?.displayName || auth.user.value?.email || t('common.user') }}
                  </span>
                  <i class="fas fa-chevron-down w-3 h-3 shrink-0 text-gray-400 dark:text-slate-500"></i>
                </button>
                <Transition name="dropdown">
                  <div v-if="showUserMenu"
                    class="absolute right-0 top-[calc(100%+8px)] min-w-[180px] bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-600 rounded-xl shadow-lg py-2 z-[var(--z-dropdown)]"
                    role="menu">
                    <div class="flex items-center gap-3 px-4 py-3">
                      <div
                        class="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center text-base font-semibold shrink-0">
                        {{ (auth.user.value?.displayName || auth.user.value?.email || 'U').charAt(0).toUpperCase() }}
                      </div>
                      <div class="min-w-0">
                        <p class="font-medium text-gray-900 dark:text-white truncate m-0">{{
                          auth.user.value?.displayName
                          || t('common.user') }}</p>
                        <p class="text-xs text-gray-500 dark:text-slate-400 truncate m-0">{{ auth.user.value?.email ||
                          ''
                        }}</p>
                      </div>
                    </div>
                    <hr class="my-2 border-0 border-t border-gray-200 dark:border-slate-600" />
                    <RouterLink to="/profile" class="header-dropdown-item-base w-full no-underline"
                      @click="showUserMenu = false" role="menuitem">
                      <i class="fas fa-user w-4 h-4 shrink-0 text-current"></i>
                      <span>{{ t('common.account') }}</span>
                    </RouterLink>
                    <hr class="my-2 border-0 border-t border-gray-200 dark:border-slate-600" />
                    <button type="button"
                      class="header-dropdown-item-base w-full border-none bg-transparent cursor-pointer"
                      :class="{ 'opacity-50 cursor-not-allowed': isSigningOut }" :disabled="isSigningOut"
                      role="menuitem" @click="handleSignOut">
                      <i :class="isSigningOut ? 'fas fa-spinner fa-spin' : 'fas fa-sign-out-alt'"
                        class="w-4 h-4 shrink-0 text-current"></i>
                      <span>{{ isSigningOut ? t('common.signingOut') : t('common.signOut') }}</span>
                    </button>
                  </div>
                </Transition>
              </div>
            </template>
            <template v-else>
              <RouterLink to="/login"
                class="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium no-underline transition-colors">
                <i class="fas fa-sign-in-alt w-4 h-4 shrink-0 text-current"></i>
                <span class="hidden sm:inline">{{ t('common.login') }}</span>
              </RouterLink>
              <RouterLink to="/register"
                class="hidden sm:flex items-center gap-2 px-4 py-2 rounded-lg bg-transparent text-gray-700 dark:text-slate-200 border border-gray-300 dark:border-slate-500 hover:bg-gray-100 dark:hover:bg-slate-600 no-underline text-sm font-medium transition-colors">
                <i class="fas fa-user-plus w-4 h-4 shrink-0 text-current"></i>
                <span>{{ t('common.register') }}</span>
              </RouterLink>
            </template>
          </template>
          <!-- Visitor: không hiện link đăng nhập; admin truy cập bằng gõ URL /login hoặc /admin/dashboard -->
          <template v-else>
            <!-- Trang phòng truyền thống: đăng nhập chỉ qua đường dẫn trực tiếp -->
          </template>
        </div>
      </header>

      <!-- Slot title: sticky (Về danh sách + Lưu phòng từ VirtualRoomEdit; hoặc visitor). Luôn dính trên khi cuộn. -->
      <div v-if="showTitleBarSlot" id="layout-title-bar"
        :class="['sticky z-[var(--z-title-bar)] w-full shrink-0 min-h-0 bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-600 empty:hidden', titleBarStickyTop]"
        aria-hidden="true"></div>

      <!-- Main: cột trái cuộn (router-view), cột phải slot TOC. Padding đặt trên wrapper bên trong để sticky top-0 trong trang (vd Settings) không bị lệch. -->
      <main id="main-content" class="flex flex-1 min-h-0 overflow-hidden w-full" role="main">
        <div id="main-scroll" class="flex-1 min-w-0 overflow-y-auto overflow-x-hidden scroll-smooth flex flex-col">
          <div class="h-full min-h-0 flex flex-col" :class="(isClientHome || isClientViewingRoom) ? '' : 'p-6'">
            <router-view />
          </div>
        </div>
        <aside
          class="layout-toc-column w-44 shrink-0 py-2 pl-2 border-l border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-900/50"
          aria-label="Mục lục">
          <div id="layout-toc-slot" class="min-h-0"></div>
        </aside>
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useI18n } from 'vue-i18n';
import i18n from '@/i18n';
import { useBackendAuth } from '@/composables/useBackendAuth';
import { useTheme } from '@/composables/useTheme';
import { useSettings } from '@/composables/useSettings';

const { t } = useI18n();
const { settings, loadFromStorage } = useSettings();
const auth = useBackendAuth();
const router = useRouter();
const route = useRoute();
const { isDark, initTheme, toggleTheme } = useTheme();

const windowWidth = ref(typeof window !== 'undefined' ? window.innerWidth : 1920);
const isMobileOrTablet = computed(() => windowWidth.value < 1024);
const isLargeScreen = computed(() => windowWidth.value >= 1536);

const isSidebarOpen = ref(false);
const userSidebarPreference = ref(null);

const isSidebarExpanded = computed(() => {
  if (isMobileOrTablet.value) return true;
  if (userSidebarPreference.value !== null) return userSidebarPreference.value;
  return isLargeScreen.value;
});

const isAdmin = computed(() => (auth.user.value?.roles || []).includes('ADMIN'));

const headerSiteTitle = computed(() => settings.value?.general?.siteTitle?.trim() || t('common.baseProject'));
const headerLogoUrl = computed(() =>
  isDark.value
    ? '/Logo_bav_darktheme.png'
    : '/Logo_bav_lighttheme.png'
);

/** Client đang ở trang chủ (/) hoặc xem phòng ảo (/virtual-room/:id) → ẩn header */
const isClientHome = computed(() => route.path === '/' && !isAdmin.value);
const isClientViewingRoom = computed(() => route.path.startsWith('/virtual-room') && !isAdmin.value);
/** Admin: không dùng header (logo + user ở sidebar). Visitor: hiện header khi không phải trang chủ / phòng ảo */
const showHeader = computed(() => !isAdmin.value && (route.path !== '/' && !route.path.startsWith('/virtual-room')));

/** Slot title bar: visitor (khi showHeader) hoặc admin trên trang thiết lập phòng (VirtualRoomEdit) */
const showTitleBarSlot = computed(
  () =>
    showHeader.value ||
    (isAdmin.value && (route.path.startsWith('/admin/virtual-rooms/new') || /^\/admin\/virtual-rooms\/[^/]+$/.test(route.path)))
);

/** Sticky top cho title bar: dưới header (visitor) hoặc dưới thanh mobile (admin) hoặc sát trên (admin desktop) */
const titleBarStickyTop = computed(() => {
  if (showHeader.value) return 'top-[var(--header-height)]';
  if (isAdmin.value && isMobileOrTablet.value) return 'top-12';
  return 'top-0';
});

const adminSubmenuOpen = ref(false);

const sidebarClasses = computed(() => ({
  'sidebar--collapsed': !isSidebarExpanded.value && !isMobileOrTablet.value,
  'sidebar--expanded': isSidebarExpanded.value || isMobileOrTablet.value,
  'sidebar--open': isSidebarOpen.value && isMobileOrTablet.value,
  'sidebar--mobile': isMobileOrTablet.value,
}));

const sidebarStyle = computed(() => {
  if (isMobileOrTablet.value) {
    return { width: '280px', transform: isSidebarOpen.value ? 'translateX(0)' : 'translateX(-100%)' };
  }
  return {
    width: isSidebarExpanded.value ? 'var(--sidebar-width-expanded)' : 'var(--sidebar-width-collapsed)',
  };
});

const mainWrapperStyle = computed(() => {
  if (!isAdmin.value) return { marginLeft: '0' };
  if (isMobileOrTablet.value) return { marginLeft: '0' };
  return {
    marginLeft: isSidebarExpanded.value
      ? 'var(--sidebar-width-expanded)'
      : 'var(--sidebar-width-collapsed)',
  };
});

const openSidebar = () => {
  isSidebarOpen.value = true;
  document.body.style.overflow = 'hidden';
};

const closeSidebar = () => {
  isSidebarOpen.value = false;
  document.body.style.overflow = '';
};

const toggleSidebarCollapse = () => {
  userSidebarPreference.value = !isSidebarExpanded.value;
  localStorage.setItem('sidebarExpanded', userSidebarPreference.value.toString());
};

const handleNavClick = () => {
  if (isMobileOrTablet.value) closeSidebar();
};

const handlePreviewHomeClick = () => {
  handleNavClick();
  if (!isMobileOrTablet.value && isSidebarExpanded.value) {
    userSidebarPreference.value = false;
    localStorage.setItem('sidebarExpanded', 'false');
  }
};

const currentLocale = ref('en');
const showLanguageMenu = ref(false);
const toggleLanguage = () => {
  showLanguageMenu.value = !showLanguageMenu.value;
};
const setLocale = (lang) => {
  currentLocale.value = lang;
  // vue-i18n v9 (legacy: false): locale là ref, cần gán .value để UI cập nhật
  if (typeof i18n.global.locale === 'object' && 'value' in i18n.global.locale) {
    i18n.global.locale.value = lang;
  } else {
    i18n.global.locale = lang;
  }
  localStorage.setItem('language', lang);
  showLanguageMenu.value = false;
};

const showUserMenu = ref(false);
const showSidebarUserMenu = ref(false);
const toggleUserMenu = () => {
  showUserMenu.value = !showUserMenu.value;
};

const isSigningOut = ref(false);
const handleSignOut = async () => {
  if (isSigningOut.value) return;
  isSigningOut.value = true;
  showUserMenu.value = false;
  showSidebarUserMenu.value = false;
  try {
    await auth.signOut();
    router.replace('/login');
  } catch (e) {
    console.error('Sign out error:', e);
    router.replace('/login');
  } finally {
    isSigningOut.value = false;
  }
};

const handleClickOutside = (e) => {
  if (!e.target.closest('.header-dropdown') && !e.target.closest('.sidebar-user-dropdown') && !e.target.closest('.sidebar-language-dropdown')) {
    showUserMenu.value = false;
    showSidebarUserMenu.value = false;
    showLanguageMenu.value = false;
  }
};

const handleResize = () => {
  windowWidth.value = window.innerWidth;
  if (!isMobileOrTablet.value && isSidebarOpen.value) closeSidebar();
};

watch(
  () => route.path,
  () => {
    if (isMobileOrTablet.value) closeSidebar();
    if (route.path.startsWith('/admin')) adminSubmenuOpen.value = true;
  },
  { immediate: true }
);

onMounted(() => {
  initTheme();
  loadFromStorage();
  document.addEventListener('click', handleClickOutside);
  window.addEventListener('resize', handleResize, { passive: true });
  const savedExpanded = localStorage.getItem('sidebarExpanded');
  if (savedExpanded !== null) userSidebarPreference.value = savedExpanded === 'true';
  const savedLang = localStorage.getItem('language');
  if (savedLang && ['en', 'vi'].includes(savedLang)) {
    currentLocale.value = savedLang;
    if (typeof i18n.global.locale === 'object' && 'value' in i18n.global.locale) {
      i18n.global.locale.value = savedLang;
    } else {
      i18n.global.locale = savedLang;
    }
  } else {
    currentLocale.value = typeof i18n.global.locale === 'object' && 'value' in i18n.global.locale
      ? i18n.global.locale.value
      : i18n.global.locale;
  }
});

onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside);
  window.removeEventListener('resize', handleResize);
});
</script>

<style scoped>
.skip-link {
  position: absolute;
  left: -9999px;
  top: 0;
  z-index: 9999;
  padding: 8px 16px;
  background: #2563eb;
  color: white;
  font-weight: 600;
}

.skip-link:focus {
  left: 0;
}

/* Cột TOC: chỉ hiện từ xl trở lên và khi có nội dung Teleport vào #layout-toc-slot */
.layout-toc-column {
  display: none;
}

@media (min-width: 1280px) {
  .layout-toc-column:has(#layout-toc-slot:not(:empty)) {
    display: block;
  }
}

.sidebar-header {
  padding-right: 2.25rem;
  /* chừa chỗ nút expand/collapse sát viền phải */
}

.sidebar-base {
  position: fixed;
  left: 0;
  top: 0;
  bottom: 0;
  z-index: calc(var(--z-fixed) + 10);
  display: flex;
  flex-direction: column;
  background: white;
  border-right: 1px solid #e5e7eb;
  transition: width 0.3s ease, transform 0.3s ease;
  overflow: hidden;
}

.dark .sidebar-base {
  background: #1e293b;
  border-right-color: #334155;
}

.sidebar--collapsed .sidebar-nav-padding {
  padding-left: 8px;
  padding-right: 8px;
}

.sidebar--collapsed .sidebar-link-base {
  justify-content: center;
  padding-left: 8px;
  padding-right: 8px;
}

.sidebar--collapsed .sidebar-footer-padding {
  padding-left: 8px;
  padding-right: 8px;
}

.sidebar--collapsed .sidebar-footer-btn-base {
  justify-content: center;
  padding-left: 8px;
  padding-right: 8px;
}

.sidebar--collapsed .sidebar-user-dropdown .sidebar-footer-btn-base {
  justify-content: center;
}

.sidebar-link-base {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  margin-bottom: 4px;
  border-radius: 8px;
  color: #4b5563;
  text-decoration: none;
  transition: all 0.2s ease;
  white-space: nowrap;
  overflow: hidden;
}

.dark .sidebar-link-base {
  color: #9ca3af;
}

.sidebar-link-base:hover {
  background: #f3f4f6;
  color: #111827;
}

.dark .sidebar-link-base:hover {
  background: #334155;
  color: white;
}

.sidebar-link-active {
  background: #eff6ff;
  color: #2563eb;
}

.admin-submenu {
  margin-bottom: 4px;
}

.sidebar-sublink {
  padding-top: 8px;
  padding-bottom: 8px;
  padding-left: 12px;
}

.rotate-180 {
  transform: rotate(180deg);
}

.dark .sidebar-link-active {
  background: rgba(37, 99, 235, 0.15);
  color: #60a5fa;
}

.sidebar-footer-btn-base {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 12px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: #4b5563;
  cursor: pointer;
  transition: all 0.2s ease;
  text-align: left;
}

.dark .sidebar-footer-btn-base {
  color: #9ca3af;
}

.sidebar-footer-btn-base:hover {
  background: #f3f4f6;
  color: #111827;
}

.dark .sidebar-footer-btn-base:hover {
  background: #334155;
  color: white;
}

.header-dropdown-item-base {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 16px;
  font-size: 14px;
  color: #374151;
  background: transparent;
  border: none;
  cursor: pointer;
  text-align: left;
  text-decoration: none;
  transition: background-color 0.15s ease;
}

.dark .header-dropdown-item-base {
  color: #d1d5db;
}

.header-dropdown-item-base:hover {
  background: #f3f4f6;
}

.dark .header-dropdown-item-base:hover {
  background: #334155;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.dropdown-enter-active,
.dropdown-leave-active {
  transition: opacity 0.15s ease, transform 0.15s ease;
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>
