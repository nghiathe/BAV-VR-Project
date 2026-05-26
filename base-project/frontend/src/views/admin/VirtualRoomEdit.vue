<template>
  <div class="flex flex-col h-full min-h-0 w-full">
    <!-- Title bar: Về danh sách | Xem thử + Lưu phòng -->
    <Teleport to="#layout-title-bar">
      <header
        class="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-white dark:bg-slate-800 border-b-0 min-h-[52px]"
        role="banner"
      >
        <router-link to="/admin/virtual-rooms"
          class="inline-flex items-center gap-2 text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white text-sm font-medium">
          <i class="fas fa-arrow-left"></i>
          {{ $t("admin.backToList") }}
        </router-link>
        <div class="flex items-center gap-2">
          <button v-if="!isNew && previewRoomData" type="button"
            class="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-600 text-sm font-medium transition-colors"
            @click="showPreviewModal = true">
            <i class="fas fa-external-link-alt"></i>
            {{ $t("admin.preview") }}
          </button>
          <button type="button"
            class="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium shadow-sm disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            :disabled="savingAll || !(roomForm.name && roomForm.name.trim()) || !(roomForm.slug && roomForm.slug.trim())"
            @click="saveAll">
            {{ savingAll ? $t("admin.saving") : (isNew ? $t("admin.createRoom") : $t("admin.saveRoom")) }}
          </button>
        </div>
      </header>
    </Teleport>

    <!-- Nội dung cuộn; TOC được Teleport sang BaseLayout #layout-toc-slot để cố định bên phải -->
    <div ref="scrollContainerRef" class="flex-1 overflow-y-auto min-h-0 pt-4 pb-6 px-1 scroll-smooth">
      <div class="min-w-0 max-w-4xl mx-auto">
        <!-- Hướng dẫn: một dòng, thu gọn mặc định -->
        <section class="guide-steps mb-4 rounded-lg border border-gray-200 dark:border-slate-600 bg-gray-50/80 dark:bg-slate-800/40 overflow-hidden">
          <button type="button" class="w-full flex items-center justify-between gap-2 px-3 py-2 text-left hover:bg-gray-100/80 dark:hover:bg-slate-700/40 transition-colors" @click="guideCollapsed = !guideCollapsed">
            <span class="text-xs text-gray-600 dark:text-slate-400 flex items-center gap-2">
              <i class="fas fa-lightbulb text-amber-500"></i>
              {{ $t("admin.guideTitle") }} ({{ guideStepKeys.length }} {{ $t("admin.steps") || "bước" }})
            </span>
            <i class="fas text-gray-400 text-xs transition-transform shrink-0" :class="guideCollapsed ? 'fa-chevron-down' : 'fa-chevron-up'"></i>
          </button>
          <div v-show="!guideCollapsed" class="px-3 pb-3 pt-0 border-t border-gray-200/60 dark:border-slate-600/60">
            <ol class="space-y-1.5 list-none pl-0 text-xs text-gray-600 dark:text-slate-400">
              <li v-for="(stepKey, i) in guideStepKeys" :key="stepKey" class="flex items-center gap-2">
                <span class="flex items-center justify-center w-5 h-5 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-300 font-medium">{{ i + 1 }}</span>
                {{ $t(stepKey) }}
              </li>
            </ol>
          </div>
        </section>

        <LoadingOverlay :show="loading" :transparent="true" message="Loading..."></LoadingOverlay>
        <div v-if="loadError && !isNew" class="text-red-600 dark:text-red-400 mb-4">
          {{ loadError }}
        </div>

        <template v-else>
          <!-- 1. Thông tin phòng (compact) -->
          <section id="section-room-info" class="p-4 mb-4 rounded-xl border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800 shadow-sm scroll-mt-4">
            <h2 class="text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
              <i class="fas fa-door-open text-blue-500"></i>
              {{ $t("admin.tocRoomInfo") }}
            </h2>
            <div class="flex flex-wrap items-center gap-3">
              <div class="min-w-0 flex-1" style="min-width: 120px;">
                <input v-model="roomForm.name"
                  class="w-full px-2.5 py-1.5 text-sm border border-gray-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  :placeholder="$t('admin.name') || 'Tên phòng'">
              </div>
              <div class="w-28 shrink-0">
                <input v-model="roomForm.slug"
                  class="w-full px-2.5 py-1.5 text-sm border border-gray-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  :placeholder="$t('admin.slug') || 'slug'">
              </div>
              <label class="flex items-center gap-2 shrink-0 cursor-pointer">
                <input v-model="roomForm.isPublished" type="checkbox" id="room-published" class="w-3.5 h-3.5 rounded border-gray-300 dark:border-slate-600 text-blue-600 focus:ring-blue-500">
                <span class="text-xs text-gray-600 dark:text-slate-400">{{ $t("admin.published") }}</span>
              </label>
            </div>
            <div class="mt-2">
              <input v-model="roomForm.description" type="text"
                class="w-full px-2.5 py-1.5 text-sm border border-gray-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 placeholder:text-gray-400"
                :placeholder="$t('admin.description') || 'Mô tả (tùy chọn)'">
            </div>
            <p v-if="isNew" class="mt-2 text-xs text-gray-500 dark:text-slate-400">
              {{ $t("admin.afterCreateRoomHint") || "Sau khi tạo phòng, mục Ảnh 360° và Hotspot sẽ hiện." }}
            </p>
          </section>

          <!-- 2. Ảnh 360 (1 scene / phòng) + preview + hotspots -->
          <template v-if="!isNew && room">
            <section id="section-scene360" class="pt-4 pb-5 mb-5 rounded-xl border border-gray-200 dark:border-slate-600 bg-slate-50/60 dark:bg-slate-800/40 scroll-mt-4 px-4">
              <input ref="sceneFileInputRef" type="file" accept="image/*" class="hidden" aria-hidden="true" @change="onSceneFileSelect">
              <h2 class="text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                <i class="fas fa-panorama text-blue-500"></i>
                {{ $t("admin.scene360") || "Ảnh 360°" }}
              </h2>

              <!-- Chưa có scene -->
              <template v-if="!primaryScene">
                <p class="text-xs text-gray-500 dark:text-slate-400 mb-2">{{ $t("admin.uploadSceneFirst") || "Tải ảnh 360 (equirectangular) hoặc dán URL, rồi bấm Lưu phòng." }}</p>
                <p class="text-xs text-gray-400 dark:text-slate-500 mb-2">{{ $t("admin.uploadMaxSize") || "Tối đa 50MB." }}</p>
                <div v-if="!sceneForm.imageUrl" class="flex flex-wrap items-center gap-2 mb-3">
                  <button type="button"
                    class="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium disabled:opacity-50"
                    :disabled="uploading" @click="sceneFileInputRef?.click()">
                    <i class="fas fa-cloud-upload-alt"></i>
                    {{ uploading ? $t("admin.uploading") : $t("admin.upload") }}
                  </button>
                  <span class="text-xs text-gray-400">hoặc</span>
                  <input type="text" v-model="sceneForm.imageUrl"
                    class="flex-1 min-w-[200px] px-2.5 py-2 text-sm border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800"
                    :placeholder="$t('admin.pasteUrlPlaceholder') || 'https://...'" />
                </div>
                <div v-else class="scene-selected-card mb-3 rounded-lg border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800 p-2.5 flex flex-wrap items-center gap-2">
                  <div class="w-10 h-10 rounded overflow-hidden bg-gray-100 dark:bg-slate-700 shrink-0">
                    <img v-if="sceneForm.imageUrl" :src="getAssetUrl(sceneForm.imageUrl)" alt="" class="w-full h-full object-cover">
                  </div>
                  <input type="text" :value="sceneForm.imageUrl" disabled
                    class="flex-1 min-w-0 px-2 py-1.5 text-sm rounded bg-gray-50 dark:bg-slate-700/50 text-gray-600 dark:text-slate-400 cursor-not-allowed border-0 truncate"
                    :title="sceneForm.imageUrl" />
                  <button type="button" class="inline-flex items-center gap-1 px-2 py-1.5 rounded border border-gray-300 dark:border-slate-600 text-xs font-medium text-gray-700 dark:text-slate-300 hover:bg-gray-50" :disabled="uploading" @click="sceneFileInputRef?.click()"><i class="fas fa-cloud-upload-alt"></i> {{ $t("admin.upload") }}</button>
                  <button type="button" class="p-1.5 rounded text-gray-400 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600" :aria-label="$t('admin.removeImage')" @click="clearSceneImageUrl"><i class="fas fa-times"></i></button>
                </div>
                <div v-if="sceneForm.imageUrl" class="mt-2">
                  <ScenePreview360 :image-url="getAssetUrl(sceneForm.imageUrl)" :height="360" />
                  <p class="text-xs text-amber-600 dark:text-amber-400 mt-1.5">{{ $t("admin.saveRoomToUnlockHotspots") || "Bấm Lưu phòng để mở phần đặt hotspot." }}</p>
                </div>
              </template>

              <!-- Đã có scene -->
              <template v-else>
                <div class="scene-selected-card mb-3 rounded-lg border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800 p-2.5 flex flex-wrap items-center gap-2">
                  <div class="w-10 h-10 rounded overflow-hidden bg-gray-100 dark:bg-slate-700 shrink-0">
                    <img v-if="primaryScene.imageUrl" :src="getAssetUrl(primaryScene.imageUrl)" alt="" class="w-full h-full object-cover">
                  </div>
                  <input type="text" :value="primaryScene.imageUrl" disabled
                    class="flex-1 min-w-0 px-2 py-1.5 text-sm rounded bg-gray-50 dark:bg-slate-700/50 text-gray-600 dark:text-slate-400 cursor-not-allowed border-0 truncate"
                    :title="primaryScene.imageUrl" />
                  <button type="button" class="inline-flex items-center gap-1 px-2 py-1.5 rounded border border-gray-300 dark:border-slate-600 text-xs font-medium text-gray-700 dark:text-slate-300 hover:bg-gray-50" :disabled="uploading" @click="sceneFileInputRef?.click()"><i class="fas fa-cloud-upload-alt"></i> {{ $t("admin.upload") }}</button>
                  <button type="button" class="p-1.5 rounded text-gray-400 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600" :aria-label="$t('admin.removeImage')" @click="clearPrimarySceneImageUrl"><i class="fas fa-times"></i></button>
                </div>
                <p class="text-xs text-gray-400 dark:text-slate-500 mb-3">{{ $t("admin.uploadMaxSize") || "Tối đa 50MB." }}</p>

                <div class="mb-3">
                  <p class="text-xs text-gray-500 dark:text-slate-400 mb-2">{{ $t("admin.placeHotspotOn360") || "Xoay đến vị trí muốn đặt, rồi click." }}</p>
                  <div class="rounded-xl overflow-hidden shadow-lg ring-1 ring-black/5">
                    <ScenePreview360 ref="scenePreview360Ref" :image-url="getAssetUrl(primaryScene.imageUrl)" :height="380" :selectable="true"
                      :hotspots="primaryScene.hotspots || []"
                      :click-hint="$t('admin.rotateThenClickToPlace') || 'Xoay rồi click để đặt hotspot'"
                      @select="onHotspotPositionFrom360" />
                  </div>
                </div>

                <!-- Initial View -->
                <div class="mb-3 p-3 rounded-lg border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800">
                  <div class="flex items-center justify-between gap-2 mb-2">
                    <h4 class="text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-2">
                      <i class="fas fa-eye text-blue-500"></i>
                      Góc nhìn ban đầu
                    </h4>
                    <button type="button"
                      class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-blue-300 dark:border-blue-700 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-xs font-medium hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors"
                      @click="captureCurrentView">
                      <i class="fas fa-camera"></i>
                      Lấy góc hiện tại
                    </button>
                  </div>
                  <div class="flex flex-wrap gap-3">
                    <label class="flex flex-col gap-1 min-w-[80px]">
                      <span class="text-xs text-gray-500 dark:text-slate-400">Yaw (°)</span>
                      <input type="number" v-model.number="initialViewForm.yaw" min="-180" max="180" step="0.1"
                        class="w-full px-2 py-1.5 text-sm border border-gray-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500" />
                    </label>
                    <label class="flex flex-col gap-1 min-w-[80px]">
                      <span class="text-xs text-gray-500 dark:text-slate-400">Pitch (°)</span>
                      <input type="number" v-model.number="initialViewForm.pitch" min="-90" max="90" step="0.1"
                        class="w-full px-2 py-1.5 text-sm border border-gray-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500" />
                    </label>
                    <label class="flex flex-col gap-1 min-w-[80px]">
                      <span class="text-xs text-gray-500 dark:text-slate-400">FOV (°)</span>
                      <input type="number" v-model.number="initialViewForm.fov" min="30" max="120" step="1"
                        class="w-full px-2 py-1.5 text-sm border border-gray-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500" />
                    </label>
                  </div>
                  <p class="text-xs text-gray-400 dark:text-slate-500 mt-2">Xoay đến góc muốn hiển thị đầu tiên → bấm "Lấy góc hiện tại" → Lưu phòng.</p>
                </div>

                <div id="section-hotspots" class="border-t border-gray-200 dark:border-slate-600 pt-3 scroll-mt-4">
                  <div class="flex items-center justify-between gap-2 mb-2">
                    <h3 class="text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-2">
                      <i class="fas fa-map-marker-alt text-blue-500"></i>
                      {{ $t("admin.hotspots") }}
                      <span v-if="(primaryScene.hotspots || []).length" class="font-normal text-gray-400">({{ (primaryScene.hotspots || []).length }})</span>
                    </h3>
                    <button type="button" class="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1" @click="showPreviewModal = true">
                      <i class="fas fa-external-link-alt"></i> {{ $t("admin.previewFullScreen") || "Xem thử" }}
                    </button>
                  </div>
                  <ul class="space-y-2">
                    <li v-for="h in (primaryScene.hotspots || [])" :key="h.id"
                      class="hotspot-card flex flex-wrap items-center gap-2 p-2.5 rounded-lg border border-gray-200 dark:border-slate-600 bg-white/80 dark:bg-slate-800/50 hover:border-blue-200 dark:hover:border-blue-700/50 transition-colors">
                      <span class="font-medium text-gray-700 dark:text-slate-200 min-w-0 truncate max-w-[100px] text-xs">
                        {{ h.label || (h.xPercent != null ? `@ ${Math.round(h.xPercent)}%,${Math.round(h.yPercent)}%` : "—") }}
                      </span>
                      <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium shrink-0"
                        :class="(h.actionType || 'SCENE') === 'RESOURCE_GRID' ? 'bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-200' : 'bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-200'">
                        {{ (h.actionType || 'SCENE') === 'RESOURCE_GRID' ? ($t('admin.hotspotTypeResourceGrid') ||
                          'Grid') :
                          ($t('admin.hotspotTypeScene') || 'Scene') }}
                      </span>
                      <template v-if="(h.actionType || 'SCENE') === 'SCENE'">
                        <select :value="h.arrowDirection || 'up'"
                          class="px-2 py-1.5 border border-gray-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-800 text-xs text-gray-900 dark:text-white w-[100px] focus:ring-2 focus:ring-blue-500"
                          :title="$t('admin.arrowDirection') || 'Hướng mũi tên'"
                          @change="updateHotspotTarget(h, 'arrowDirection', $event.target.value)">
                          <option value="up">{{ $t("admin.arrowUp") || "↑ Lên" }}</option>
                          <option value="down">{{ $t("admin.arrowDown") || "↓ Xuống" }}</option>
                          <option value="left">{{ $t("admin.arrowLeft") || "← Trái" }}</option>
                          <option value="right">{{ $t("admin.arrowRight") || "→ Phải" }}</option>
                        </select>
                        <select :value="h.targetSceneId || ''"
                          class="px-2 py-1.5 border border-gray-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-800 text-xs text-gray-900 dark:text-white min-w-[140px] focus:ring-2 focus:ring-blue-500"
                          @change="updateHotspotTarget(h, 'targetSceneId', $event.target.value)">
                          <option value="">— {{ $t("admin.targetRoom") }} —</option>
                          <option v-for="r in targetRoomOptions" :key="r.id" :value="r.firstScene.id">
                            {{ r.name }}
                          </option>
                        </select>
                      </template>
                      <template v-else>
                        <ResourceSelectDropdown
                          :model-value="h.resourceId || ''"
                          :options="resourceOptionsForHotspot"
                          :has-more="hasMoreResources"
                          :loading="resourcesLoading"
                          :placeholder="'— ' + ($t('admin.chooseGridResource') || 'Chọn tài nguyên') + ' —'"
                          @update:model-value="updateHotspotTarget(h, 'resourceId', $event)"
                          @load-more="loadResourcesPage(true)"
                          @open="onResourceDropdownOpen"
                        />
                      </template>
                      <button type="button" class="ml-auto p-1.5 rounded text-gray-400 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 transition-colors" :aria-label="$t('admin.delete')" @click="confirmDeleteHotspot(h)">
                        <i class="fas fa-trash-alt text-xs"></i>
                      </button>
                    </li>
                  </ul>
                  <div v-if="!(primaryScene.hotspots || []).length" class="mt-3 py-4 rounded-lg border border-dashed border-gray-200 dark:border-slate-600 bg-white/50 dark:bg-slate-800/30 text-center">
                    <p class="text-xs text-gray-500 dark:text-slate-400 mb-2">{{ $t("admin.noHotspotsYet") || "Chưa có hotspot. Xoay viewer 360° rồi click để đặt." }}</p>
                    <button type="button" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium" @click="scrollToSection('section-scene360')">
                      <i class="fas fa-plus"></i> {{ $t("admin.placeFirstHotspot") || "Đặt hotspot" }}
                    </button>
                  </div>
                </div>
              </template>
            </section>

            <!-- 3. Tài nguyên (inline) -->
            <section id="section-resources" class="p-4 mb-5 rounded-xl border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800 scroll-mt-4">
              <h2 class="text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                <i class="fas fa-folder-open text-amber-500"></i>
                {{ $t("admin.resources") }}
              </h2>
              <p class="text-xs text-gray-500 dark:text-slate-400 mb-3">{{ $t("admin.createResourceForHotspot") || "Link / ảnh / video / grid gắn vào hotspot." }}</p>

              <!-- Danh sách tài nguyên hiện có (ảnh, video, grid) -->
              <div class="mb-4 p-3 rounded-lg border border-gray-100 dark:border-slate-600 bg-gray-50/50 dark:bg-slate-800/50">
                <p class="text-xs font-medium text-gray-600 dark:text-slate-300 mb-2">{{ $t("admin.resourceList") || "Danh sách tài nguyên" }} ({{ combinedResourceOptions.length }})</p>
                <p v-if="resourcesLoading && combinedResourceOptions.length === 0" class="text-xs text-gray-500 dark:text-slate-400 py-2">{{ $t("admin.loadingResources") || "Đang tải..." }}</p>
                <ul v-else-if="combinedResourceOptions.length" class="space-y-1.5 max-h-48 overflow-y-auto">
                  <li v-for="r in combinedResourceOptions" :key="r.id" class="flex items-center gap-2 py-1.5 px-2 rounded-md bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-600">
                    <span class="w-8 h-8 rounded overflow-hidden bg-gray-100 dark:bg-slate-700 shrink-0 flex items-center justify-center">
                      <img v-if="r.type === 'IMAGE' && r.url" :src="getAssetUrl(r.url)" alt="" class="w-full h-full object-cover">
                      <i v-else-if="r.type === 'VIDEO'" class="fas fa-video text-gray-400 text-xs"></i>
                      <i v-else-if="r.type === 'GRID'" class="fas fa-th-large text-amber-500 text-xs"></i>
                      <i v-else class="fas fa-link text-gray-400 text-xs"></i>
                    </span>
                    <span class="text-xs text-gray-700 dark:text-slate-200 truncate flex-1 min-w-0">{{ getResourceDisplayLabel(r) }}</span>
                    <span class="shrink-0 px-1.5 py-0.5 rounded text-[10px] font-medium"
                      :class="r.type === 'GRID' ? 'bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-200' : r.type === 'IMAGE' ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-200' : r.type === 'VIDEO' ? 'bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-200' : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'">
                      {{ r.type }}
                    </span>
                    <button v-if="r.type === 'GRID'" type="button" class="shrink-0 p-1.5 rounded text-gray-500 hover:bg-amber-50 dark:hover:bg-amber-900/30 hover:text-amber-700 dark:hover:text-amber-300 transition-colors" :title="$t('admin.editGrid') || 'Sửa grid'" @click="openEditGrid(r)">
                      <i class="fas fa-edit text-xs"></i>
                    </button>
                    <button type="button" class="shrink-0 p-1.5 rounded text-gray-400 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 dark:hover:text-red-400 transition-colors" :aria-label="$t('admin.delete')" :title="$t('admin.deleteResource') || 'Xóa tài nguyên (và file trên server)'" @click="confirmDeleteResource(r)">
                      <i class="fas fa-trash-alt text-xs"></i>
                    </button>
                  </li>
                </ul>
                <p v-else class="text-xs text-gray-500 dark:text-slate-400 py-2">{{ $t("admin.noResourcesYet") || "Chưa có tài nguyên. Tạo bên dưới (ảnh, video, grid)." }}</p>
                <button v-if="hasMoreResources && !resourcesLoading" type="button" class="mt-2 text-xs text-blue-600 dark:text-blue-400 hover:underline" @click="loadResourcesPage(true)">
                  {{ $t("admin.loadMore") || "Tải thêm" }}
                </button>
              </div>

              <input ref="resourceFileRef" type="file" :accept="resourceFileAccept" class="hidden" @change="onResourceFileSelect">
              <div class="flex flex-wrap items-center gap-2">
                <select v-model="newResource.type" class="px-2.5 py-1.5 border border-gray-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-800 text-xs text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 w-24">
                  <option value="LINK">LINK</option>
                  <option value="IMAGE">IMAGE</option>
                  <option value="VIDEO">VIDEO</option>
                  <option value="GRID">GRID</option>
                </select>
                <template v-if="newResource.type !== 'GRID'">
                  <input type="text" v-model="newResource.url"
                    class="flex-1 min-w-[180px] px-2.5 py-1.5 text-sm border border-gray-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-800 placeholder:text-gray-400"
                    :placeholder="$t('admin.pasteUrlPlaceholder') || 'URL hoặc tải lên'" />
                  <button type="button" class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-gray-300 dark:border-slate-600 text-xs font-medium text-gray-700 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-700" :disabled="uploading" @click="resourceFileRef?.click()">
                    <i class="fas fa-cloud-upload-alt"></i> {{ $t("admin.upload") }}
                  </button>
                  <span class="text-xs text-gray-400 dark:text-slate-500">{{ $t("admin.uploadMaxSize") || "Tối đa 50MB." }}</span>
                </template>
                <button v-if="newResource.type !== 'GRID'" type="button"
                  class="flex-1 min-w-[160px] flex items-center gap-2 text-left px-2.5 py-1.5 rounded-md border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 hover:border-amber-400 dark:hover:border-amber-600 transition-colors"
                  @click="openNewResourceDescPopup">
                  <span class="text-sm text-gray-700 dark:text-slate-200 truncate flex-1">{{ (newResource.title || newResource.description)?.trim() || ($t('admin.clickToAddTitleDesc') || 'Nhấn để thêm tiêu đề / mô tả') }}</span>
                  <i class="fas fa-pen text-amber-500 text-xs shrink-0"></i>
                </button>
                <button type="button" class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium disabled:opacity-50" :disabled="savingResource || (newResource.type !== 'GRID' && !newResource.url?.trim()) || (newResource.type === 'GRID' && !newResource.gridItems?.length)" @click="createResource">
                  <i class="fas fa-plus"></i> {{ $t("admin.createResource") }}
                </button>
              </div>
              <!-- Grid: chọn nguồn ảnh cho grid -->
              <div v-if="newResource.type === 'GRID'" class="mt-3 p-3 rounded-xl border border-amber-200 dark:border-amber-800/50 bg-amber-50/50 dark:bg-amber-900/10">
                <p class="text-xs font-medium text-amber-800 dark:text-amber-200 mb-2">{{ $t("admin.gridSourceImages") || "Nguồn ảnh cho grid (chọn ảnh / video hiển thị trong carousel)" }}</p>
                <p v-if="resourcesLoading && imageVideoResourceOptions.length === 0" class="text-xs text-amber-700 dark:text-amber-300 mb-2">{{ $t("admin.loadingResources") || "Đang tải danh sách ảnh/video..." }}</p>
                <p v-else-if="!resourcesLoading && imageVideoResourceOptions.length === 0" class="text-xs text-amber-700 dark:text-amber-300 mb-2">{{ $t("admin.createImageVideoFirst") || "Tạo ảnh hoặc video (chọn IMAGE/VIDEO ở trên, tải lên), rồi quay lại chọn GRID và thêm vào grid." }}</p>
                <div class="flex flex-wrap items-center gap-2 mb-2">
                  <select
                    v-model="gridAddResourceId"
                    class="px-2.5 py-1.5 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 min-w-[180px]"
                    :disabled="resourcesLoading && imageVideoResourceOptions.length === 0"
                  >
                    <option value="">— {{ $t("admin.addImageToGrid") || "Thêm ảnh/video" }} —</option>
                    <option v-for="r in imageVideoResourceOptions" :key="r.id" :value="r.id">
                      {{ r.title || r.url || (r.id ? String(r.id).slice(0, 8) + "…" : "") }}
                    </option>
                  </select>
                  <button type="button" class="px-2.5 py-1.5 rounded-lg border border-amber-500 text-amber-700 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/30 text-xs font-medium" :disabled="!gridAddResourceId" @click="addGridItem">
                    <i class="fas fa-plus mr-1"></i> {{ $t("admin.add") || "Thêm" }}
                  </button>
                </div>
                <ul v-if="newResource.gridItems?.length" class="space-y-1.5">
                  <li v-for="(item, idx) in newResource.gridItems" :key="item.resourceId + '-' + idx" class="flex items-center gap-2 py-1.5 px-2 rounded-lg bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-600">
                    <button type="button" class="flex-1 min-w-0 flex items-center gap-2 text-left px-2 py-1.5 rounded bg-gray-50 dark:bg-slate-700/50 hover:bg-amber-50 dark:hover:bg-amber-900/20 border border-transparent hover:border-amber-300 dark:hover:border-amber-700 transition-colors" @click="openCaptionPopup(item)">
                      <span class="text-xs text-gray-800 dark:text-slate-200 truncate flex-1">{{ getGridItemLabel(item) || ($t('admin.captionForGrid') || 'Nhấn để thêm nhãn / mô tả') }}</span>
                      <i class="fas fa-pen text-amber-500 text-xs shrink-0"></i>
                    </button>
                    <button type="button" class="p-1 rounded text-gray-400 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600" aria-label="Xóa" @click="removeGridItem(idx)">
                      <i class="fas fa-times text-xs"></i>
                    </button>
                  </li>
                </ul>
                <p v-else class="text-xs text-gray-500 dark:text-slate-400">{{ $t("admin.gridNoItemsYet") || "Chưa thêm ảnh. Chọn ảnh/video từ dropdown và bấm Thêm." }}</p>
              </div>
              <div v-else-if="newResource.url" class="mt-2 flex items-center gap-2 text-xs text-gray-500 dark:text-slate-400">
                <span class="truncate flex-1 min-w-0" :title="newResource.url">{{ newResource.url }}</span>
                <button type="button" class="shrink-0 text-red-500 hover:underline" @click="newResource.url = ''">{{ $t("admin.removeImage") || "Xóa" }}</button>
              </div>
            </section>
          </template>
        </template>

      </div>
      <!-- / main content -->
    </div>

    <!-- TOC: Teleport vào BaseLayout #layout-toc-slot → nằm ngoài vùng cuộn, luôn cố định bên phải -->
    <Teleport to="#layout-toc-slot">
      <aside class="toc-aside w-full py-2 pl-2" aria-label="Mục lục thiết lập">
        <p class="text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider mb-2 px-2">
          {{ $t("admin.toc") || "Mục lục" }}
        </p>
        <nav class="space-y-0.5 text-sm">
          <a href="#section-room-info"
            class="toc-link block px-2 py-1.5 rounded-md text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700 hover:text-gray-900 dark:hover:text-white"
            @click.prevent="scrollToSection('section-room-info')">
            {{ $t("admin.tocRoomInfo") }}
          </a>
          <a v-if="!isNew && room" href="#section-scene360"
            class="toc-link block px-2 py-1.5 rounded-md text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700 hover:text-gray-900 dark:hover:text-white"
            @click.prevent="scrollToSection('section-scene360')">
            {{ $t("admin.scene360") }}
          </a>
          <a v-if="!isNew && primaryScene" href="#section-hotspots"
            class="toc-link block px-2 py-1.5 rounded-md text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700 hover:text-gray-900 dark:hover:text-white"
            @click.prevent="scrollToSection('section-hotspots')">
            {{ $t("admin.hotspots") }}
          </a>
          <a href="#section-resources"
            class="toc-link block px-2 py-1.5 rounded-md text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700 hover:text-gray-900 dark:hover:text-white"
            @click.prevent="scrollToSection('section-resources')">
            {{ $t("admin.resources") }}
          </a>
        </nav>
      </aside>
    </Teleport>
    <!-- / scrollable content -->

    <!-- Modal: Thêm hotspot tại vị trí đã click trên scene -->
    <div v-if="showHotspotModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 transition-opacity"
      @click.self="closeHotspotModal">
      <div
        class="bg-white dark:bg-slate-800 rounded-xl shadow-xl max-w-md w-full p-6 border border-gray-200 dark:border-slate-600">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          {{ $t("admin.addHotspotAtPosition") || "Thêm hotspot tại vị trí này" }}
        </h3>
        <span
          v-if="pendingHotspot.xPercent != null"
          class="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 mb-4"
        >
          <i class="fas fa-crosshairs text-slate-400"></i>
          {{ $t("admin.position") || "Vị trí" }}: {{ Math.round(pendingHotspot.xPercent) }}%, {{ Math.round(pendingHotspot.yPercent) }}%
        </span>
        <div class="space-y-3 mb-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">{{ $t("admin.label") ||
              "Nhãn"
              }}</label>
            <input v-model="pendingHotspot.label"
              class="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white text-sm"
              placeholder="Tùy chọn">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">{{ $t("admin.hotspotType")
              ||
              "Loại hotspot" }}</label>
            <select v-model="pendingHotspot.actionType"
              class="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white text-sm">
              <option :value="HOTSPOT_ACTION_SCENE">{{ $t("admin.hotspotTypeScene") || "Chuyển scene (điểm tham quan)"
                }}
              </option>
              <option :value="HOTSPOT_ACTION_RESOURCE_GRID">{{ $t("admin.hotspotTypeResourceGrid") || `Mở grid tài
                nguyên (chứng chỉ, ảnh, huy hiệu...` }}</option>
            </select>
          </div>
          <div v-if="pendingHotspot.actionType === HOTSPOT_ACTION_SCENE">
            <label class="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">{{ $t("admin.arrowDirection") || "Hướng mũi tên" }}</label>
            <select v-model="pendingHotspot.arrowDirection"
              class="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white text-sm mb-2">
              <option value="up">{{ $t("admin.arrowUp") || "Lên (đi thẳng)" }}</option>
              <option value="down">{{ $t("admin.arrowDown") || "Xuống (quay lại)" }}</option>
              <option value="left">{{ $t("admin.arrowLeft") || "Trái" }}</option>
              <option value="right">{{ $t("admin.arrowRight") || "Phải" }}</option>
            </select>
            <label class="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">{{ $t("admin.targetRoom")
              }}</label>
            <select v-model="pendingHotspot.targetSceneId"
              class="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white text-sm">
              <option value="">— {{ $t("admin.chooseRoom") }} —</option>
              <option v-for="r in targetRoomOptions" :key="r.id" :value="r.firstScene.id">
                {{ r.name }}
              </option>
            </select>
          </div>
          <div v-if="pendingHotspot.actionType === HOTSPOT_ACTION_RESOURCE_GRID">
            <label class="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">{{ $t("admin.resource") || "Tài nguyên" }}</label>
            <ResourceSelectDropdown
              v-model="pendingHotspot.resourceId"
              :options="resourceOptionsForHotspot"
              :has-more="hasMoreResources"
              :loading="resourcesLoading"
              :placeholder="'— ' + ($t('admin.chooseGridResource') || 'Chọn tài nguyên (ảnh / video / grid)') + ' —'"
              @load-more="loadResourcesPage(true)"
              @open="onResourceDropdownOpen"
            />
          </div>
        </div>
        <div class="flex gap-3 justify-end pt-2">
          <button type="button"
            class="px-4 py-2.5 text-sm font-medium border border-gray-300 dark:border-slate-600 rounded-lg text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
            @click="closeHotspotModal">
            {{ $t("admin.cancel") }}
          </button>
          <button type="button"
            class="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            :disabled="savingHotspot" @click="confirmAddHotspot">
            <i class="fas fa-plus"></i>
            {{ $t("admin.addHotspot") }}
          </button>
        </div>
      </div>
    </div>

    <ConfirmationPopup v-if="hotspotToDelete" :title="$t('admin.delete') + ' ' + $t('admin.hotspot')"
      :message="$t('admin.deleteHotspotConfirm')" :confirmText="$t('admin.delete')" :cancelText="$t('admin.cancel')"
      variant="danger" :onConfirm="doDeleteHotspot" :onCancel="() => (hotspotToDelete = null)" />
    <ConfirmationPopup v-if="resourceToDelete" :title="$t('admin.delete') + ' ' + $t('admin.resource')"
      :message="$t('admin.deleteResourceConfirm')" :confirmText="$t('admin.delete')" :cancelText="$t('admin.cancel')"
      variant="danger" :onConfirm="doDeleteResource" :onCancel="() => (resourceToDelete = null)" />
    <MessagePopup v-if="messageVisible" :isVisible="messageVisible" :type="messageType" :title="messageTitle"
      :message="messageText" :toast="messageUseToast" @close="messageVisible = false" />

    <!-- Popup chỉnh mô tả ảnh trong grid (giống grid view: ảnh lớn + title/description) -->
    <Teleport to="body">
      <Transition name="fade">
        <div v-if="captionPopup.open" class="fixed inset-0 z-110 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Chỉnh nhãn / mô tả" @click.self="closeCaptionPopup">
          <div class="w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl border border-white/20 flex flex-col bg-white dark:bg-slate-800" style="max-height: 85vh;" @click.stop>
            <div class="shrink-0 flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-slate-600">
              <span class="text-sm font-medium text-gray-900 dark:text-white">{{ $t('admin.editCaption') || 'Nhãn / mô tả ảnh' }}</span>
              <button type="button" class="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-slate-600" aria-label="Đóng" @click="closeCaptionPopup">
                <i class="fas fa-times"></i>
              </button>
            </div>
            <div class="flex-1 min-h-0 overflow-y-auto p-4 space-y-4">
              <div v-if="captionPopup.imageUrl" class="rounded-xl overflow-hidden bg-gray-100 dark:bg-slate-700 flex justify-center">
                <img :src="captionPopup.imageUrl" alt="" class="max-h-48 w-auto object-contain">
              </div>
              <div>
                <label class="block text-xs font-medium text-gray-600 dark:text-slate-400 mb-1">{{ $t('admin.titleOptional') || 'Tiêu đề' }}</label>
                <input v-model="captionPopup.tempTitle" type="text" class="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white text-sm" :placeholder="$t('admin.captionForGrid') || 'Nhãn hiển thị dưới ảnh'">
              </div>
              <div>
                <label class="block text-xs font-medium text-gray-600 dark:text-slate-400 mb-1">{{ $t('admin.descriptionOptional') || 'Mô tả' }}</label>
                <textarea v-model="captionPopup.tempDescription" rows="3" class="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white text-sm resize-y" :placeholder="$t('admin.descriptionOptional') || 'Mô tả (tùy chọn)'"></textarea>
              </div>
            </div>
            <div class="shrink-0 flex justify-end gap-2 px-4 py-3 border-t border-gray-200 dark:border-slate-600">
              <button type="button" class="px-3 py-2 rounded-lg border border-gray-300 dark:border-slate-600 text-sm font-medium text-gray-700 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-700" @click="closeCaptionPopup">{{ $t('admin.cancel') }}</button>
              <button type="button" class="px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium" @click="saveCaptionPopup">{{ $t('admin.save') }}</button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Popup tiêu đề / mô tả khi thêm ảnh hoặc video (trực quan: ảnh lớn + ô nhập) -->
    <Teleport to="body">
      <Transition name="fade">
        <div v-if="newResourceDescPopup.open" class="fixed inset-0 z-110 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Tiêu đề / mô tả" @click.self="closeNewResourceDescPopup">
          <div class="w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl border border-white/20 flex flex-col bg-white dark:bg-slate-800" style="max-height: 85vh;" @click.stop>
            <div class="shrink-0 flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-slate-600">
              <span class="text-sm font-medium text-gray-900 dark:text-white">{{ $t('admin.editCaption') || 'Tiêu đề / mô tả' }}</span>
              <button type="button" class="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-slate-600" aria-label="Đóng" @click="closeNewResourceDescPopup">
                <i class="fas fa-times"></i>
              </button>
            </div>
            <div class="flex-1 min-h-0 overflow-y-auto p-4 space-y-4">
              <div v-if="newResourceDescPopup.imageUrl" class="rounded-xl overflow-hidden bg-gray-100 dark:bg-slate-700 flex justify-center">
                <img :src="newResourceDescPopup.imageUrl" alt="" class="max-h-48 w-auto object-contain">
              </div>
              <p v-else class="text-xs text-gray-500 dark:text-slate-400 py-2">{{ $t('admin.uploadOrPasteUrlFirst') || 'Chọn ảnh/video hoặc dán URL trước, rồi mở lại popup để xem ảnh.' }}</p>
              <div>
                <label class="block text-xs font-medium text-gray-600 dark:text-slate-400 mb-1">{{ $t('admin.titleOptional') || 'Tiêu đề' }}</label>
                <input v-model="newResourceDescPopup.tempTitle" type="text" class="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white text-sm" :placeholder="$t('admin.titleOptional') || 'Tiêu đề'">
              </div>
              <div>
                <label class="block text-xs font-medium text-gray-600 dark:text-slate-400 mb-1">{{ $t('admin.descriptionOptional') || 'Mô tả' }}</label>
                <textarea v-model="newResourceDescPopup.tempDescription" rows="3" class="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-white text-sm resize-y" :placeholder="$t('admin.descriptionOptional') || 'Mô tả (tùy chọn)'"></textarea>
              </div>
            </div>
            <div class="shrink-0 flex justify-end gap-2 px-4 py-3 border-t border-gray-200 dark:border-slate-600">
              <button type="button" class="px-3 py-2 rounded-lg border border-gray-300 dark:border-slate-600 text-sm font-medium text-gray-700 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-700" @click="closeNewResourceDescPopup">{{ $t('admin.cancel') }}</button>
              <button type="button" class="px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium" @click="saveNewResourceDescPopup">{{ $t('admin.save') }}</button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Modal Sửa grid (chỉ trong thiết lập phòng): thêm/bớt ảnh, chỉnh caption từng ảnh -->
    <Teleport to="body">
      <Transition name="fade">
        <div v-if="editingGridResource" class="fixed inset-0 z-105 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" role="dialog" aria-modal="true" :aria-label="$t('admin.editGrid') || 'Sửa grid'" @click.self="closeEditGrid">
          <div class="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl overflow-hidden shadow-2xl border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800" @click.stop>
            <div class="shrink-0 flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-slate-600">
              <h3 class="text-base font-semibold text-gray-900 dark:text-white">{{ $t('admin.editGrid') || 'Sửa grid' }}: {{ editingGridResource?.title || $t('virtualRoom.resourceGrid') }}</h3>
              <button type="button" class="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-slate-600" aria-label="Đóng" @click="closeEditGrid">
                <i class="fas fa-times"></i>
              </button>
            </div>
            <div class="flex-1 min-h-0 overflow-y-auto p-4 space-y-3">
              <p class="text-xs text-gray-500 dark:text-slate-400">{{ $t('admin.editGridHint') || 'Thêm hoặc xóa ảnh/video; nhấn vào nhãn để chỉnh mô tả.' }}</p>
              <div class="flex flex-wrap items-center gap-2 mb-2">
                <select v-model="editGridAddResourceId" class="px-2.5 py-1.5 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-sm min-w-[180px]" :disabled="resourcesLoading && imageVideoResourceOptions.length === 0">
                  <option value="">— {{ $t('admin.addImageToGrid') || 'Thêm ảnh/video' }} —</option>
                  <option v-for="ro in imageVideoResourceOptions" :key="ro.id" :value="ro.id" :disabled="editingGridItems.some(i => i.resourceId === ro.id)">
                    {{ ro.title || ro.url || (ro.id ? String(ro.id).slice(0, 8) + '…' : '') }}
                  </option>
                </select>
                <button type="button" class="px-2.5 py-1.5 rounded-lg border border-amber-500 text-amber-700 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/30 text-xs font-medium" :disabled="!editGridAddResourceId" @click="addItemToEditingGrid">
                  <i class="fas fa-plus mr-1"></i> {{ $t('admin.add') || 'Thêm' }}
                </button>
              </div>
              <ul class="space-y-1.5">
                <li v-for="(item, idx) in editingGridItems" :key="item.resourceId + '-' + idx" class="flex items-center gap-2 py-1.5 px-2 rounded-lg bg-gray-50 dark:bg-slate-700/50 border border-gray-200 dark:border-slate-600">
                  <span class="w-10 h-10 rounded overflow-hidden bg-gray-200 dark:bg-slate-600 shrink-0 flex items-center justify-center">
                    <img v-if="getGridItemImageUrl(item)" :src="getGridItemImageUrl(item)" alt="" class="w-full h-full object-cover">
                    <i v-else class="fas fa-image text-gray-400 text-xs"></i>
                  </span>
                  <button type="button" class="flex-1 min-w-0 flex items-center gap-2 text-left px-2 py-1.5 rounded hover:bg-amber-50 dark:hover:bg-amber-900/20 border border-transparent hover:border-amber-300 transition-colors" @click="openCaptionPopup(item)">
                    <span class="text-xs text-gray-800 dark:text-slate-200 truncate flex-1">{{ getGridItemLabel(item) || ($t('admin.captionForGrid') || 'Nhấn để thêm nhãn / mô tả') }}</span>
                    <i class="fas fa-pen text-amber-500 text-xs shrink-0"></i>
                  </button>
                  <button type="button" class="p-1.5 rounded text-gray-400 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600" aria-label="Xóa khỏi grid" @click="removeItemFromEditingGrid(idx)">
                    <i class="fas fa-times text-xs"></i>
                  </button>
                </li>
              </ul>
              <p v-if="!editingGridItems.length" class="text-xs text-gray-500 dark:text-slate-400">{{ $t('admin.gridNoItemsYet') || 'Chưa có mục. Chọn ảnh/video ở trên và bấm Thêm.' }}</p>
            </div>
            <div class="shrink-0 flex justify-end gap-2 px-4 py-3 border-t border-gray-200 dark:border-slate-600">
              <button type="button" class="px-3 py-2 rounded-lg border border-gray-300 dark:border-slate-600 text-sm font-medium text-gray-700 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-700" @click="closeEditGrid">{{ $t('admin.cancel') }}</button>
              <button type="button" class="px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium disabled:opacity-50" :disabled="savingGridEdit" @click="saveEditGrid">
                {{ savingGridEdit ? $t('admin.saving') : $t('admin.save') }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Modal Preview full màn hình: 360° + hotspots, không tràn viền -->
    <Teleport to="body">
      <Transition name="fade">
        <div v-if="showPreviewModal" class="fixed inset-0 z-100 flex flex-col bg-gray-900" role="dialog"
          aria-modal="true" aria-labelledby="preview-modal-title">
          <div
            class="shrink-0 flex items-center justify-between px-4 py-3 bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-600">
            <h2 id="preview-modal-title" class="text-lg font-semibold text-gray-900 dark:text-white">
              {{ $t("admin.previewAsUser") || "Xem thử như người dùng" }}
            </h2>
            <button type="button"
              class="flex items-center justify-center w-10 h-10 rounded-lg text-gray-500 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-600 hover:text-gray-900 dark:hover:text-white transition-colors"
              :aria-label="$t('common.close') || 'Đóng'" @click="showPreviewModal = false">
              <i class="fas fa-times text-xl"></i>
            </button>
          </div>
          <div class="flex-1 min-h-0 w-full overflow-hidden">
            <VirtualRoomView v-if="showPreviewModal && previewRoomData" :initial-room="previewRoomData" :embed="true"
              :hide-back-link="true" :embed-navigate-to-room="handlePreviewNavigateToRoom" />
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import { virtualRoomApi } from "@/api/virtualRoomApi.js";
import { getAssetUrl } from "@/api/apiBase.js";
import { slugify } from "@/utils/slugify.js";
import LoadingOverlay from "@/components/common/LoadingOverlay.vue";
import ConfirmationPopup from "@/components/common/ConfirmationPopup.vue";
import MessagePopup from "@/components/common/MessagePopup.vue";
import ScenePreview360 from "@/components/virtual-room/ScenePreview360.vue";
import VirtualRoomView from "@/views/VirtualRoomView.vue";
import ResourceSelectDropdown from "@/components/admin/ResourceSelectDropdown.vue";

const route = useRoute();
const router = useRouter();
const { t } = useI18n();
const id = computed(() => route.params.id);
const isNew = computed(() => id.value === "new");

const room = ref(null);
const loading = ref(true);
const loadError = ref(null);
const savingAll = ref(false);
const savingScene = ref(false);
const savingResource = ref(false);
const uploading = ref(false);

const roomForm = ref({ name: "", slug: "", description: "", isPublished: true });
const sceneForm = ref({ imageUrl: "" });
const HOTSPOT_ACTION_SCENE = "SCENE";
const HOTSPOT_ACTION_RESOURCE_GRID = "RESOURCE_GRID";

const guideStepKeys = [
  "admin.guideStep1",
  "admin.guideStep2",
  "admin.guideStep3",
  "admin.guideStep4",
  "admin.guideStep5",
];

const newHotspot = ref({
  label: "",
  actionType: HOTSPOT_ACTION_SCENE,
  targetSceneId: "",
  resourceId: "",
  yaw: 0,
  pitch: 0,
  xPercent: null,
  yPercent: null,
});
const showHotspotModal = ref(false);
const pendingHotspot = ref({
  label: "",
  actionType: HOTSPOT_ACTION_SCENE,
  arrowDirection: "up",
  targetSceneId: "",
  resourceId: "",
  yaw: 0,
  pitch: 0,
  xPercent: null,
  yPercent: null,
});
const savingHotspot = ref(false);
const newResource = ref({ type: "LINK", url: "", title: "", description: "", gridItems: [] });
const gridAddResourceId = ref("");
const extraResources = ref([]);
const hotspotToDelete = ref(null);
const resourceToDelete = ref(null);
const showPreviewModal = ref(false);
const editingGridResource = ref(null);
const editingGridItems = ref([]);
const savingGridEdit = ref(false);
const editGridAddResourceId = ref("");
const captionPopup = ref({ open: false, item: null, tempTitle: "", tempDescription: "", imageUrl: "" });
const newResourceDescPopup = ref({ open: false, tempTitle: "", tempDescription: "", imageUrl: "" });
const messageVisible = ref(false);
const messageType = ref("info");
const messageTitle = ref("");
const messageText = ref("");
const messageUseToast = ref(false);
const sceneFileInputRef = ref(null);
const resourceFileRef = ref(null);
const scenePreview360Ref = ref(null);
const initialViewForm = ref({ yaw: 0, pitch: 0, fov: 60 });

/** Max file size for upload (must match backend virtual-room upload limit). */
const MAX_UPLOAD_BYTES = 50 * 1024 * 1024; // 50MB
const scrollContainerRef = ref(null);
const allRoomsForAdmin = ref([]);
const guideCollapsed = ref(true);

/** Khi preview, click hotspot "chuyển phòng" sẽ load phòng đó vào đây để xem trong modal (giống trang chủ). */
const previewRoomOverride = ref(null);

const primaryScene = computed(() => room.value?.scenes?.[0] ?? null);

/** Phòng đang dùng cho preview: override nếu đã click chuyển phòng trong modal, không thì phòng hiện tại. */
const previewEffectiveRoom = computed(() => previewRoomOverride.value ?? room.value);

/** Phòng khác (có scene) để chọn làm "Scene đích" = chuyển đến phòng đó. */
const targetRoomOptions = computed(() => {
  const currentId = room.value?.id;
  return (allRoomsForAdmin.value || []).filter(
    (r) => r.id !== currentId && r.firstScene?.id
  );
});

function scrollToSection(sectionId) {
  const el = document.getElementById(sectionId);
  if (!el) return;
  const container = scrollContainerRef.value;
  if (container) {
    el.scrollIntoView({ behavior: "smooth", block: "start", inline: "nearest" });
  } else {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

watch(showPreviewModal, (open) => {
  document.body.style.overflow = open ? "hidden" : "";
  if (!open) previewRoomOverride.value = null;
});
onUnmounted(() => {
  document.body.style.overflow = "";
});

/** Resolve targetScene với virtualRoomId (cần cho click hotspot chuyển phòng trong preview). */
function resolveTargetSceneForPreview(targetSceneId) {
  if (!targetSceneId) return null;
  const roomWithScene = (allRoomsForAdmin.value || []).find((r) => r.firstScene?.id === targetSceneId);
  if (roomWithScene) return { id: targetSceneId, name: roomWithScene.name ?? "", imageUrl: roomWithScene.firstScene?.imageUrl ?? "", sortOrder: 0, virtualRoomId: roomWithScene.id };
  return { id: targetSceneId, name: "", imageUrl: "", sortOrder: 0 };
}

/** Trong preview, khi user click hotspot "chuyển phòng": load phòng đó và hiển thị trong modal (giống trang chủ). */
async function handlePreviewNavigateToRoom(roomId) {
  if (!roomId) return;
  try {
    const data = await virtualRoomApi.getRoomById(roomId);
    if (data?.scenes?.length) previewRoomOverride.value = data;
  } catch (err) {
    console.warn("Preview: failed to load room", roomId, err);
  }
}

/** Room data for "preview as user": same shape as API, hotspots có yaw/pitch (radian) dạng số + resource/targetScene (có virtualRoomId để chuyển phòng). */
const previewRoomData = computed(() => {
  const r = previewEffectiveRoom.value;
  const scene = r?.scenes?.[0] ?? null;
  if (!r || !scene?.imageUrl) return null;
  /** Use combined list so resource resolved by resourceId has latest data (e.g. gridItems after edit grid). */
  const resources = combinedResourceOptions.value;
  const hotspots = (scene.hotspots || []).map((h) => {
    let yaw, pitch;
    if (h.xPercent != null && h.yPercent != null && Number.isFinite(Number(h.xPercent)) && Number.isFinite(Number(h.yPercent))) {
      const conv = percentToYawPitch(h.xPercent, h.yPercent);
      yaw = conv.yaw;
      pitch = conv.pitch;
    } else {
      yaw = typeof h.yaw === "number" ? h.yaw : Number(h.yaw);
      pitch = typeof h.pitch === "number" ? h.pitch : Number(h.pitch);
      if (!Number.isFinite(yaw) || !Number.isFinite(pitch)) {
        yaw = 0;
        pitch = 0;
      }
    }
    const targetScene = h.targetScene?.virtualRoomId != null
      ? h.targetScene
      : resolveTargetSceneForPreview(h.targetSceneId || h.targetScene?.id);
    return {
      ...h,
      yaw,
      pitch,
      actionType: h.actionType || "SCENE",
      resource: h.resource || resources.find((res) => res.id === h.resourceId) || null,
      targetScene: targetScene || (h.targetSceneId ? { id: h.targetSceneId, name: "", imageUrl: "", sortOrder: 0 } : null),
    };
  });
  return {
    ...r,
    scenes: [{ ...scene, hotspots }],
  };
});

const resourceFileAccept = computed(() => {
  const type = newResource.value.type;
  if (type === "IMAGE") return "image/*";
  if (type === "VIDEO") return "video/*";
  return "image/*,video/*";
});

const availableResources = computed(() => {
  const set = new Map();
  if (room.value?.scenes) {
    for (const scene of room.value.scenes) {
      for (const h of scene.hotspots || []) {
        if (h.resource) set.set(h.resource.id, h.resource);
      }
    }
  }
  for (const r of extraResources.value) set.set(r.id, r);
  return Array.from(set.values());
});

const PAGE_SIZE = 10;
const paginatedResourcesList = ref([]);
const resourcesTotalCount = ref(0);
const resourcesLoading = ref(false);
const resourcesCurrentPage = ref(0);

const hasMoreResources = computed(
  () => paginatedResourcesList.value.length < resourcesTotalCount.value
);

const combinedResourceOptions = computed(() => {
  const fromRoom = availableResources.value;
  const fromApi = paginatedResourcesList.value;
  const seen = new Set(fromRoom.map((r) => r.id));
  const apiOnly = fromApi.filter((r) => !seen.has(r.id));
  return [...fromRoom, ...apiOnly];
});

/** Chỉ IMAGE + VIDEO (để chọn làm nguồn cho grid). */
const imageVideoResourceOptions = computed(() =>
  combinedResourceOptions.value.filter((r) => r.type === "IMAGE" || r.type === "VIDEO")
);

/** Chỉ GRID (để chọn nguồn ảnh/video trong form tạo resource loại GRID). */
const gridResourceOptions = computed(() =>
  combinedResourceOptions.value.filter((r) => r.type === "GRID")
);

/** IMAGE + VIDEO + GRID (để gắn vào hotspot loại "Mở tài nguyên" – hiển thị trong dropdown). */
const resourceOptionsForHotspot = computed(() =>
  combinedResourceOptions.value.filter(
    (r) => r.type === "IMAGE" || r.type === "VIDEO" || r.type === "GRID"
  )
);

function getResourceDisplayLabel(r) {
  if (!r || typeof r !== "object") return "—";
  const title = r.title?.trim?.() || r.title;
  const url = r.url?.trim?.() || r.url;
  if (title) return title;
  if (url) return url;
  if (r.type === "GRID" && r.metadata?.items?.length) return `Grid (${r.metadata.items.length} mục)`;
  if (r.type === "GRID") return "Grid";
  if (r.id) return String(r.id).slice(0, 8) + "…";
  return "—";
}

function getGridItemLabel(item) {
  if (!item) return "—";
  const r = combinedResourceOptions.value.find((x) => x.id === item.resourceId);
  const t = item.title?.trim?.() || item.title;
  if (t) return t;
  return r?.title || getResourceDisplayLabel(r) || item.resourceId || "—";
}

function getGridItemImageUrl(item) {
  if (!item?.resourceId) return "";
  const r = combinedResourceOptions.value.find((x) => x.id === item.resourceId);
  const url = r?.url?.trim?.() || r?.url;
  return url ? getAssetUrl(url) : "";
}

function openCaptionPopup(item) {
  if (!item) return;
  const imageUrl = getGridItemImageUrl(item);
  captionPopup.value = {
    open: true,
    item,
    tempTitle: item.title ?? "",
    tempDescription: item.description ?? "",
    imageUrl,
  };
}

function closeCaptionPopup() {
  captionPopup.value = { open: false, item: null, tempTitle: "", tempDescription: "", imageUrl: "" };
}

function saveCaptionPopup() {
  const pop = captionPopup.value;
  if (pop.item) {
    pop.item.title = pop.tempTitle?.trim?.() ?? pop.tempTitle ?? "";
    pop.item.description = pop.tempDescription?.trim?.() ?? pop.tempDescription ?? "";
  }
  closeCaptionPopup();
}

function openNewResourceDescPopup() {
  const url = newResource.value.url?.trim?.() || newResource.value.url || "";
  newResourceDescPopup.value = {
    open: true,
    tempTitle: newResource.value.title ?? "",
    tempDescription: newResource.value.description ?? "",
    imageUrl: url ? getAssetUrl(url) : "",
  };
}

function closeNewResourceDescPopup() {
  newResourceDescPopup.value = { open: false, tempTitle: "", tempDescription: "", imageUrl: "" };
}

function saveNewResourceDescPopup() {
  newResource.value.title = newResourceDescPopup.value.tempTitle?.trim?.() ?? newResourceDescPopup.value.tempTitle ?? "";
  newResource.value.description = newResourceDescPopup.value.tempDescription?.trim?.() ?? newResourceDescPopup.value.tempDescription ?? "";
  closeNewResourceDescPopup();
}

function openEditGrid(r) {
  if (!r || r.type !== "GRID") return;
  editingGridResource.value = r;
  editingGridItems.value = JSON.parse(JSON.stringify(r.metadata?.items ?? []));
  editGridAddResourceId.value = "";
}

function closeEditGrid() {
  editingGridResource.value = null;
  editingGridItems.value = [];
  editGridAddResourceId.value = "";
}

function addItemToEditingGrid() {
  const id = editGridAddResourceId.value;
  if (!id) return;
  const r = combinedResourceOptions.value.find((x) => x.id === id);
  if (editingGridItems.value.some((i) => i.resourceId === id)) return;
  editingGridItems.value = [...editingGridItems.value, { resourceId: id, title: r?.title ?? undefined, description: r?.description ?? undefined }];
  editGridAddResourceId.value = "";
}

function removeItemFromEditingGrid(idx) {
  editingGridItems.value = editingGridItems.value.filter((_, i) => i !== idx);
}

async function saveEditGrid() {
  const res = editingGridResource.value;
  if (!res?.id) return;
  savingGridEdit.value = true;
  try {
    await virtualRoomApi.updateResource(res.id, { metadata: { items: editingGridItems.value } });
    if (res.metadata) res.metadata.items = [...editingGridItems.value];
    else res.metadata = { items: [...editingGridItems.value] };
    // Expand gridItems locally so hotspot preview / ResourceGridModal shows new images (modal uses gridItems first)
    const opts = combinedResourceOptions.value;
    res.gridItems = editingGridItems.value
      .map((it) => {
        const r = opts.find((x) => x.id === it.resourceId);
        return r ? { ...it, url: r.url, type: r.type, id: r.id } : null;
      })
      .filter(Boolean);
    showMessage("success", t("admin.saved"), t("admin.saveSuccess") || "Lưu thành công.", { toast: true });
    closeEditGrid();
  } catch (e) {
    showMessage("error", t("admin.error"), e?.message || "Failed.");
  } finally {
    savingGridEdit.value = false;
  }
}

function addGridItem() {
  const id = gridAddResourceId.value;
  if (!id) return;
  const r = combinedResourceOptions.value.find((x) => x.id === id);
  if (!newResource.value.gridItems) newResource.value.gridItems = [];
  if (newResource.value.gridItems.some((i) => i.resourceId === id)) return;
  newResource.value.gridItems = [...newResource.value.gridItems, { resourceId: id, title: r?.title || undefined, description: r?.description || undefined }];
  gridAddResourceId.value = "";
}

function removeGridItem(idx) {
  if (!newResource.value.gridItems) return;
  newResource.value.gridItems = newResource.value.gridItems.filter((_, i) => i !== idx);
}

async function loadResourcesPage(append = false) {
  if (resourcesLoading.value) return;
  const nextPage = append ? resourcesCurrentPage.value + 1 : 1;
  if (!append && nextPage === 1) {
    paginatedResourcesList.value = [];
    resourcesCurrentPage.value = 0;
  }
  resourcesLoading.value = true;
  try {
    const { items, total } = await virtualRoomApi.getResources({
      page: nextPage,
      limit: PAGE_SIZE,
    });
    resourcesTotalCount.value = total;
    if (append) {
      paginatedResourcesList.value = [...paginatedResourcesList.value, ...items];
    } else {
      paginatedResourcesList.value = items;
    }
    resourcesCurrentPage.value = nextPage;
  } finally {
    resourcesLoading.value = false;
  }
}

function onResourceDropdownOpen() {
  if (paginatedResourcesList.value.length === 0 && !resourcesLoading.value) {
    loadResourcesPage(false);
  }
}

/** Khi chọn loại GRID, tải danh sách tài nguyên (ảnh/video) để chọn nguồn cho grid nếu chưa có. */
watch(
  () => newResource.value.type,
  (type) => {
    if (type === "GRID" && paginatedResourcesList.value.length === 0 && !resourcesLoading.value) {
      loadResourcesPage(false);
    }
  }
);

function yawToPercent(yaw) {
  return ((Number(yaw) + Math.PI) / (2 * Math.PI)) * 100;
}
function pitchToPercent(pitch) {
  return (0.5 - Number(pitch) / Math.PI) * 100;
}
function percentToYawPitch(xPercent, yPercent) {
  const yaw = (xPercent / 100) * 2 * Math.PI - Math.PI;
  const pitch = (0.5 - yPercent / 100) * Math.PI;
  return { yaw, pitch };
}

function openHotspotModal(yaw, pitch, xPercent, yPercent) {
  pendingHotspot.value = {
    label: "",
    actionType: HOTSPOT_ACTION_SCENE,
    arrowDirection: "up",
    targetSceneId: "",
    resourceId: "",
    yaw: Number(yaw) ?? 0,
    pitch: Number(pitch) ?? 0,
    xPercent: xPercent != null ? Number(xPercent) : null,
    yPercent: yPercent != null ? Number(yPercent) : null,
  };
  showHotspotModal.value = true;
}

function closeHotspotModal() {
  showHotspotModal.value = false;
}

function onHotspotPositionFrom360({ yaw, pitch }) {
  const xPercent = yawToPercent(yaw);
  const yPercent = pitchToPercent(pitch);
  openHotspotModal(yaw, pitch, xPercent, yPercent);
}

function captureCurrentView() {
  const view = scenePreview360Ref.value?.getCurrentView();
  if (!view) return;
  initialViewForm.value = { yaw: view.yaw, pitch: view.pitch, fov: view.fov };
}

function clearSceneImageUrl() {
  sceneForm.value.imageUrl = "";
}

function clearPrimarySceneImageUrl() {
  if (primaryScene.value) primaryScene.value.imageUrl = "";
}

async function onSceneFileSelect(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  if (file.size > MAX_UPLOAD_BYTES) {
    showMessage("error", t("admin.uploadError"), t("admin.uploadFileTooBig") || "File vượt quá 50MB.");
    event.target.value = "";
    return;
  }
  uploading.value = true;
  try {
    const path = await virtualRoomApi.uploadFile(file);
    const hadPrimaryScene = !!room.value?.scenes?.[0];
    const previousImageUrl = hadPrimaryScene
      ? (room.value.scenes[0].imageUrl ?? "")
      : (sceneForm.value.imageUrl ?? "");

    if (room.value?.scenes?.[0]) {
      room.value.scenes[0].imageUrl = path;
    } else {
      sceneForm.value.imageUrl = path;
    }
    /**
     * Luôn ghi CSDL ngay sau upload (đường dẫn trùng file trên disk).
     * Trước đây chỉ cập nhật khi bấm "Lưu phòng" → user vào trang chủ / hotspot vẫn thấy URL cũ → 404
     * (backend tối ưu ảnh sang .webp; DB lệch với file thực tế).
     */
    if (room.value?.id) {
      try {
        const scene = room.value.scenes?.[0];
        const sceneName =
          scene?.name?.trim() ||
          roomForm.value.name?.trim() ||
          room.value.name?.trim() ||
          "Scene";
        if (scene?.id) {
          await virtualRoomApi.updateScene(scene.id, {
            name: sceneName,
            imageUrl: path,
            sortOrder: scene.sortOrder ?? 0,
          });
        } else {
          await virtualRoomApi.createScene({
            virtualRoomId: room.value.id,
            name: sceneName,
            imageUrl: path,
            sortOrder: 0,
          });
        }
        sceneForm.value.imageUrl = path;
        await load({ silent: true });
        try {
          const list = await virtualRoomApi.getRoomsForAdmin();
          allRoomsForAdmin.value = list;
        } catch (_) {
          /* dropdown scene đích vẫn dùng được */
        }
      } catch (persistErr) {
        if (hadPrimaryScene && room.value?.scenes?.[0]) {
          room.value.scenes[0].imageUrl = previousImageUrl;
        } else {
          sceneForm.value.imageUrl = previousImageUrl;
        }
        throw persistErr;
      }
    }
    showMessage("success", t("admin.uploadSuccess"), path);
  } catch (e) {
    showMessage("error", t("admin.uploadError"), e?.message || "Upload failed.");
  } finally {
    uploading.value = false;
    event.target.value = "";
  }
}

function onResourceFileSelect(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  if (file.size > MAX_UPLOAD_BYTES) {
    showMessage("error", t("admin.uploadError"), t("admin.uploadFileTooBig") || "File vượt quá 50MB.");
    event.target.value = "";
    return;
  }
  uploading.value = true;
  virtualRoomApi.uploadFile(file).then((path) => {
    newResource.value.url = path;
    showMessage("success", t("admin.uploadSuccess"), path);
  }).catch((e) => {
    showMessage("error", t("admin.uploadError"), e?.message || "Upload failed.");
  }).finally(() => {
    uploading.value = false;
    event.target.value = "";
  });
}

function showMessage(type, title, text, options = {}) {
  messageType.value = type;
  messageTitle.value = title;
  messageText.value = text;
  messageUseToast.value = !!options.toast;
  messageVisible.value = true;
}

/**
 * @param {{ silent?: boolean }} [opts] - silent: không bật overlay loading (dùng sau upload ảnh đã persist DB).
 */
async function load(opts = {}) {
  const silent = opts.silent === true;
  if (isNew.value) {
    loading.value = false;
    roomForm.value = { name: "", slug: "", description: "", isPublished: true };
    sceneForm.value = { imageUrl: "" };
    return;
  }
  if (!silent) {
    loading.value = true;
    loadError.value = null;
  }
  try {
    const data = await virtualRoomApi.getRoomById(id.value);
    if (!data) {
      if (!silent) loadError.value = "Room not found.";
      return;
    }
    const rawScenes = Array.isArray(data.scenes) ? data.scenes : (data.scenes ? [data.scenes] : []);
    const scenes = rawScenes.map((s) => ({ ...s, hotspots: s.hotspots ?? [] }));
    room.value = { ...data, scenes };
    roomForm.value = {
      name: data?.name ?? "",
      slug: data?.slug ?? "",
      description: data?.description ?? "",
      isPublished: data?.isPublished ?? true,
    };
    const scene = room.value.scenes?.[0];
    sceneForm.value.imageUrl = scene?.imageUrl ?? "";
    initialViewForm.value = {
      yaw:   scene?.initialYaw   ?? 0,
      pitch: scene?.initialPitch ?? 0,
      fov:   scene?.initialFov   ?? 60,
    };
    newHotspot.value = { label: "", resourceId: "", yaw: 0, pitch: 0, xPercent: null, yPercent: null };
    loadResourcesPage(false);
  } catch (e) {
    if (!silent) loadError.value = e?.message || "Failed to load room";
  } finally {
    if (!silent) loading.value = false;
  }
}

/** Lưu toàn bộ: phòng + ảnh scene (một nút duy nhất ở đầu trang). */
async function saveAll() {
  if (!roomForm.value.name?.trim() || !roomForm.value.slug?.trim()) {
    showMessage("error", t("admin.validation"), t("admin.nameAndSlugRequired"));
    return;
  }
  savingAll.value = true;
  try {
    if (isNew.value) {
      const created = await virtualRoomApi.createRoom({
        name: roomForm.value.name.trim(),
        slug: roomForm.value.slug.trim(),
        description: roomForm.value.description?.trim() || undefined,
        isPublished: roomForm.value.isPublished,
      });
      if (!created?.id) {
        showMessage("error", t("admin.error"), "Room created but ID missing.");
        return;
      }
      await router.replace(`/admin/virtual-rooms/${created.id}`);
      await nextTick();
      const roomId = created.id;
      if (sceneForm.value.imageUrl?.trim()) {
        await virtualRoomApi.createScene({
          virtualRoomId: roomId,
          name: roomForm.value.name?.trim() || created.name || "Scene",
          imageUrl: sceneForm.value.imageUrl.trim(),
          sortOrder: 0,
        });
      }
      await load();
      showMessage("success", t("admin.saved"), t("admin.saveSuccess") || "Lưu thành công.", { toast: true });
    } else {
      await virtualRoomApi.updateRoom(id.value, {
        name: roomForm.value.name.trim(),
        slug: roomForm.value.slug.trim(),
        description: roomForm.value.description?.trim() || undefined,
        isPublished: roomForm.value.isPublished,
      });
      const scene = primaryScene.value;
      const sceneImageUrl = scene?.imageUrl?.trim() ?? sceneForm.value.imageUrl?.trim();
      if (scene?.id && sceneImageUrl) {
        await virtualRoomApi.updateScene(scene.id, {
          name: scene.name,
          imageUrl: sceneImageUrl,
          sortOrder: scene.sortOrder ?? 0,
          initialYaw:   initialViewForm.value.yaw,
          initialPitch: initialViewForm.value.pitch,
          initialFov:   initialViewForm.value.fov,
        });
      } else if (!scene && sceneForm.value.imageUrl?.trim()) {
        await virtualRoomApi.createScene({
          virtualRoomId: id.value,
          name: roomForm.value.name?.trim() || room.value?.name || "Scene",
          imageUrl: sceneForm.value.imageUrl.trim(),
          sortOrder: 0,
          initialYaw:   initialViewForm.value.yaw,
          initialPitch: initialViewForm.value.pitch,
          initialFov:   initialViewForm.value.fov,
        });
      }
      await load();
      showMessage("success", t("admin.saved"), t("admin.saveSuccess") || "Lưu thành công.", { toast: true });
    }
  } catch (e) {
    showMessage("error", t("admin.error"), e?.message || t("admin.error") + ".");
  } finally {
    savingAll.value = false;
  }
}

async function saveScene() {
  if (!room.value?.id || !sceneForm.value.imageUrl?.trim()) return;
  savingScene.value = true;
  try {
    await virtualRoomApi.createScene({
      virtualRoomId: room.value.id,
      name: roomForm.value.name?.trim() || room.value.name || "Scene",
      imageUrl: sceneForm.value.imageUrl.trim(),
      sortOrder: 0,
    });
    showMessage("success", t("admin.saved"), t("admin.saveSuccess") || "Lưu thành công.", { toast: true });
    await load();
  } catch (e) {
    showMessage("error", t("admin.error"), e?.message || "Failed to save scene.");
  } finally {
    savingScene.value = false;
  }
}

async function updateSceneImage() {
  const scene = primaryScene.value;
  if (!scene?.id || !scene.imageUrl?.trim()) return;
  savingScene.value = true;
  try {
    await virtualRoomApi.updateScene(scene.id, {
      name: scene.name,
      imageUrl: scene.imageUrl.trim(),
      sortOrder: 0,
    });
    showMessage("success", t("admin.saved"), t("admin.saveSuccess") || "Lưu thành công.", { toast: true });
    await load();
  } catch (e) {
    showMessage("error", t("admin.error"), e?.message || "Failed to update.");
  } finally {
    savingScene.value = false;
  }
}

async function confirmAddHotspot() {
  const scene = primaryScene.value;
  if (!scene?.id) return;
  const form = pendingHotspot.value;
  savingHotspot.value = true;
  try {
    await virtualRoomApi.createHotspot(scene.id, {
      yaw: Number(form.yaw) ?? 0,
      pitch: Number(form.pitch) ?? 0,
      xPercent: form.xPercent != null ? Number(form.xPercent) : undefined,
      yPercent: form.yPercent != null ? Number(form.yPercent) : undefined,
      label: form.label?.trim() || undefined,
      actionType: form.actionType || HOTSPOT_ACTION_SCENE,
      arrowDirection: form.actionType === HOTSPOT_ACTION_SCENE && form.arrowDirection ? form.arrowDirection : undefined,
      targetSceneId: form.actionType === HOTSPOT_ACTION_SCENE && form.targetSceneId ? form.targetSceneId : undefined,
      resourceId: form.actionType === HOTSPOT_ACTION_RESOURCE_GRID && form.resourceId ? form.resourceId : undefined,
    });
    showMessage("success", t("admin.saved"), t("admin.saveSuccess") || "Lưu thành công.", { toast: true });
    closeHotspotModal();
    await load();
  } catch (e) {
    showMessage("error", t("admin.error"), e?.message || "Failed to add hotspot.");
  } finally {
    savingHotspot.value = false;
  }
}

async function updateHotspotTarget(hotspot, field, value) {
  const scene = primaryScene.value;
  if (!scene?.id) return;
  let payload;
  if (field === "resourceId") payload = { resourceId: value === "" ? null : value };
  else if (field === "arrowDirection") payload = { arrowDirection: value === "" ? null : value };
  else payload = { targetSceneId: value === "" ? null : value };
  try {
    await virtualRoomApi.updateHotspot(scene.id, hotspot.id, payload);
    showMessage("success", t("admin.saved"), t("admin.saveSuccess") || "Lưu thành công.", { toast: true });
    await load();
  } catch (e) {
    showMessage("error", t("admin.error"), e?.message || "Failed.");
  }
}

function confirmDeleteHotspot(hotspot) {
  hotspotToDelete.value = hotspot;
}

async function doDeleteHotspot() {
  const hotspot = hotspotToDelete.value;
  hotspotToDelete.value = null;
  if (!hotspot || !primaryScene.value?.id) return;
  try {
    await virtualRoomApi.deleteHotspot(primaryScene.value.id, hotspot.id);
    showMessage("success", t("admin.deleted"), t("admin.deleted") + ".");
    await load();
  } catch (e) {
    showMessage("error", t("admin.error"), e?.message || "Failed.");
  }
}

function confirmDeleteResource(r) {
  resourceToDelete.value = r;
}

async function doDeleteResource() {
  const r = resourceToDelete.value;
  resourceToDelete.value = null;
  if (!r?.id) return;
  try {
    await virtualRoomApi.deleteResource(r.id);
    extraResources.value = extraResources.value.filter((x) => x.id !== r.id);
    paginatedResourcesList.value = paginatedResourcesList.value.filter((x) => x.id !== r.id);
    if (room.value?.scenes) {
      for (const scene of room.value.scenes) {
        if (scene.hotspots) {
          for (const h of scene.hotspots) {
            if (h.resourceId === r.id) {
              h.resourceId = null;
              h.resource = null;
            }
          }
        }
      }
    }
    showMessage("success", t("admin.deleted"), t("admin.deleted") + ".");
  } catch (e) {
    showMessage("error", t("admin.error"), e?.message || "Failed.");
  }
}

async function createResource() {
  const type = newResource.value.type;
  if (type !== "GRID" && !newResource.value.url?.trim()) {
    showMessage("error", t("admin.validation"), t("admin.urlRequired"));
    return;
  }
  if (type === "GRID" && (!newResource.value.gridItems?.length)) {
    showMessage("error", t("admin.validation"), t("admin.gridNeedAtLeastOne") || "Grid cần ít nhất một ảnh.");
    return;
  }
  savingResource.value = true;
  try {
    const payload =
      type === "GRID"
        ? {
            type: "GRID",
            url: "",
            title: newResource.value.title?.trim() || undefined,
            metadata: { items: newResource.value.gridItems || [] },
          }
        : {
            type: newResource.value.type,
            url: newResource.value.url.trim(),
            title: newResource.value.title?.trim() || undefined,
            description: newResource.value.description?.trim() || undefined,
          };
    const created = await virtualRoomApi.createResource(payload);
    if (created) {
      extraResources.value = [...extraResources.value, created];
      showMessage("success", t("admin.success"), t("admin.resourceCreated") || "Đã tạo tài nguyên. Gắn vào hotspot ở trên.");
      newResource.value = { type: "LINK", url: "", title: "", description: "", gridItems: [] };
      gridAddResourceId.value = "";
    }
  } catch (e) {
    showMessage("error", t("admin.error"), e?.message || "Failed.");
  } finally {
    savingResource.value = false;
  }
}

watch(id, load, { immediate: true });

/** Slug tự động từ tên phòng: khi user nhập/sửa tên thì slug được tạo và gán. */
watch(
  () => roomForm.value.name,
  (name) => {
    roomForm.value.slug = slugify(name ?? "");
  }
);

onMounted(async () => {
  try {
    const list = await virtualRoomApi.getRoomsForAdmin();
    allRoomsForAdmin.value = list;
  } catch (_) {
    allRoomsForAdmin.value = [];
  }
  if (isNew.value) {
    loadResourcesPage(false);
  }
});
</script>

