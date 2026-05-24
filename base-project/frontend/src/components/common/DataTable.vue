<!-- components/DataTable.vue -->
<template>
  <div class="w-full h-full flex flex-col">
    <!-- Bulk actions bar -->
    <div v-if="selectable && selectedKeysState.length > 0 && !hideBulkDelete"
      class="flex items-center px-4 py-2 bg-red-50 dark:bg-red-900/20 border-b border-gray-200 dark:border-slate-700">
      <div class="flex items-center gap-2">
        <button v-if="selectedKeysState.length >= totalCount && totalCount > 0"
          class="text-red-700 dark:text-red-300 hover:underline text-sm flex items-center gap-1 cursor-pointer"
          @click="showConfirmDeleteAll = true"><i class="fas fa-trash w-4 h-4 shrink-0 text-current"></i>Delete
          all</button>
        <button v-else
          class="text-red-700 dark:text-red-300 hover:underline text-sm flex items-center gap-1 cursor-pointer"
          @click="emit('bulk-delete', selectedKeysState)"><i
            class="fas fa-trash w-4 h-4 shrink-0 text-current"></i>Delete ({{
              selectedKeysState.length
            }}) records</button>
        <button class="text-gray-500 hover:underline text-sm cursor-pointer" @click="clearSelection">Cancel</button>
      </div>
    </div>

    <!-- Confirm Delete All -->
    <ConfirmationPopup v-if="showConfirmDeleteAll" title="Delete all" message="This will delete all selected rows."
      confirmText="Delete all" cancelText="Cancel" variant="danger" :onConfirm="confirmDeleteAll"
      :onCancel="() => { showConfirmDeleteAll = false }" />
    <!-- Table Container with Scrollable Body -->
    <div class="flex-1 overflow-hidden bg-white dark:bg-slate-800 shadow flex flex-col relative">
      <LoadingOverlay :show="!!loading" message="Loading..." :transparent="true" />
      <div class="flex-1 overflow-auto">
        <table class="min-w-full table-fixed border-spacing-0" role="grid" @keydown.capture="onTableKeydown">
          <thead class="bg-gray-50 dark:bg-slate-700 sticky top-0 z-20">
            <tr class="text-left text-gray-600 dark:text-slate-300 border-b border-gray-200 dark:border-slate-600">
              <th v-if="selectable" class="px-5 py-3 w-10 bg-gray-50 dark:bg-slate-700">
                <input type="checkbox" :checked="isAllSelected" :indeterminate.prop="isIndeterminate"
                  @change="toggleSelectAll(($event.target as HTMLInputElement).checked)"
                  class="h-4 w-4 rounded border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800"
                  aria-label="Select all rows" />
              </th>
              <th v-for="(h, idx) in headersColumn" :key="h.key"
                :class="['px-5 py-3 font-semibold text-sm select-none relative group bg-gray-50 dark:bg-slate-700', (lockFirstColumn && idx === 0) ? 'sticky left-0 z-20 bg-gray-50 dark:bg-slate-700 shadow-[inset_-1px_0_0_rgba(0,0,0,0.06)] dark:shadow-[inset_-1px_0_0_rgba(255,255,255,0.1)]' : '']"
                :aria-sort="ariaSort(h.key)" :style="columnStyle(h)">
                <button v-if="h.sortable"
                  class="inline-flex items-center gap-1.5 px-2 py-1 -mx-2 -my-1 rounded-md text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-600 transition-colors duration-150"
                  @click="toggleSort(h.key)" :aria-label="`Sort by ${h.label}`">
                  <span>{{ h.label }}</span>
                  <!-- Active sort indicator -->
                  <i v-if="sortKey === h.key && sortDir === 'asc'"
                    class="fas fa-arrow-up text-xs text-blue-600 dark:text-blue-400"></i>
                  <i v-else-if="sortKey === h.key && sortDir === 'desc'"
                    class="fas fa-arrow-down text-xs text-blue-600 dark:text-blue-400"></i>
                  <!-- Neutral sort indicator (when not actively sorted) - always visible for better UX -->
                  <i v-else
                    class="fas fa-sort text-xs text-gray-400 dark:text-slate-500 group-hover:text-gray-600 dark:group-hover:text-slate-300 transition-colors duration-150"></i>
                </button>
                <span v-else>{{ h.label }}</span>
                <!-- vertical dotted separator + future resize handle -->
                <span class="col-sep"></span>
                <span class="col-handle" @mousedown.stop.prevent="startResize($event, h.key)"></span>
              </th>
              <th v-if="hasActions && actionsDisplayMode !== 'hover'" class="px-5 py-3 bg-gray-50 dark:bg-slate-700">
              </th>
              <th v-if="showStickyActions" class="px-2 py-3 w-[30px] sticky right-0 z-20 bg-gray-50 dark:bg-slate-700">
                <!-- Minimal header, no text needed -->
              </th>
            </tr>
          </thead>

          <tbody class="divide-y divide-gray-100 dark:divide-slate-700 border-b-0">
            <!-- Loading Skeleton -->
            <template v-if="loading">
              <tr v-for="i in 5" :key="`skeleton-${i}`" class="animate-pulse">
                <td v-if="selectable" class="px-5 py-3 w-10">
                  <div class="h-4 w-4 bg-gray-200 dark:bg-slate-600 rounded"></div>
                </td>
                <td v-for="h in headersColumn" :key="`skeleton-${h.key}`" class="px-5 py-3" :style="columnStyle(h)">
                  <div class="h-4 bg-gray-200 dark:bg-slate-600 rounded" :class="getSkeletonWidth(h)"></div>
                </td>
                <td v-if="hasActions && actionsDisplayMode !== 'hover'" class="px-5 py-3 w-16">
                  <div class="h-6 w-6 bg-gray-200 dark:bg-slate-600 rounded"></div>
                </td>
                <td v-if="showStickyActions" class="px-2 py-3 w-[30px] sticky right-0 z-10 bg-white dark:bg-slate-800">
                  <div class="h-4 w-4 bg-gray-200 dark:bg-slate-600 rounded"></div>
                </td>
              </tr>
            </template>

            <!-- Empty State -->
            <tr v-else-if="sortedData.length === 0">
              <td
                :colspan="headersColumn.length + (hasActions && actionsDisplayMode !== 'hover' ? 1 : 0) + (selectable ? 1 : 0)"
                class="text-center text-gray-400 dark:text-slate-500 py-8 text-base">Không có dữ liệu</td>
            </tr>

            <!-- Data Rows -->
            <tr v-else v-for="row in paginatedData" :key="row[rowKey] ?? row.id ?? row._key ?? JSON.stringify(row)"
              class="hover:bg-gray-50 dark:hover:bg-slate-700 transition cursor-pointer group relative" tabindex="0"
              @keydown.enter.prevent @keydown.space.prevent @dblclick="handleRowDoubleClick(row)"
              @click="handleRowClick($event, row)">
              <td v-if="selectable"
                class="px-5 w-10 group-hover:bg-gray-50 dark:group-hover:bg-slate-700 transition-colors">
                <input type="checkbox" :checked="isSelected(row)" @change="toggleRow(row)"
                  class="h-4 w-4 rounded border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800"
                  aria-label="Select row" />
              </td>

              <!-- Auto cell render -->
              <td v-for="(h, idx) in headersColumn" :key="h.key"
                :class="['px-3 text-sm relative transition-colors cell-with-tooltip', (lockFirstColumn && idx === 0) ? 'sticky left-0 z-10 bg-white dark:bg-slate-800 group-hover:bg-gray-50 dark:group-hover:bg-slate-700 shadow-[inset_-1px_0_0_rgba(0,0,0,0.06)] dark:shadow-[inset_-1px_0_0_rgba(255,255,255,0.1)]' : '']"
                :style="columnStyle(h)" :title="getCellTooltip(row, h)">
                <span class="col-sep"></span>

                <!-- titleWithDate -->
                <div v-if="h.renderer === 'titleWithDate'">
                  <div class="font-medium text-gray-900 dark:text-slate-100 truncate">{{ row[h.key] }}</div>
                  <div class="text-xs text-gray-400 dark:text-slate-500 sm:hidden">{{ formatDate(row.created_at) }}
                  </div>
                </div>

                <!-- skillBadge -->
                <span v-else-if="h.renderer === 'skillBadge'" :class="[
                  'inline-flex items-center rounded-full px-3 py-1 text-xs font-medium',
                  getSkillBadgeClass(row[h.key])
                ]">
                  {{ row[h.key] }}
                </span>

                <!-- statusBadge -->
                <span v-else-if="h.renderer === 'statusBadge'" :class="[
                  'inline-flex items-center rounded-full px-3 py-1 text-sm font-medium',
                  getStatusBadgeClass(row[h.key])
                ]">
                  {{ row[h.key] }}
                </span>

                <!-- actionBadge -->
                <span v-else-if="h.renderer === 'actionBadge'" :class="[
                  'inline-flex items-center rounded-full px-3 py-1 text-sm font-medium',
                  getActionBadgeClass(row[h.key])
                ]">
                  {{ row[h.key] }}
                </span>

                <!-- blockchainBadge -->
                <span v-else-if="h.renderer === 'blockchainBadge'" :class="[
                  'inline-flex items-center rounded-full px-3 py-1 text-sm font-medium',
                  getBlockchainBadgeClass(row[h.key])
                ]">
                  <!-- Show spinner icon for syncing state -->
                  <span v-if="row[h.key]?.toLowerCase() === 'syncing'" class="inline-flex items-center">
                    <svg class="animate-spin -ml-1 mr-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none"
                      viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                      <path class="opacity-75" fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z">
                      </path>
                    </svg>
                    <span>Syncing...</span>
                  </span>
                  <!-- Show text for other states -->
                  <span v-else>{{ getBlockchainBadgeText(row[h.key]) }}</span>
                </span>

                <!-- certificateId -->
                <!-- <div v-else-if="h.renderer === 'certificateId'" class="min-w-0">
                  <CertificateIdDisplay :certificate-id="row[h.key]" :max-length="20" />
                </div> -->

                <!-- userCompact -->
                <div v-else-if="h.renderer === 'userCompact'" class="flex items-center gap-2 min-w-0">
                  <div
                    class="w-7 h-7 rounded-full bg-emerald-100 dark:bg-emerald-900 text-emerald-700 dark:text-emerald-300 font-bold flex items-center justify-center text-xs">
                    {{ getInitial(row.created_by_display || row.created_by) }}
                  </div>
                  <div class="min-w-0">
                    <div class="text-sm text-gray-900 dark:text-slate-100 truncate">
                      {{ row.created_by_display || row.created_by_email || row.fullName || 'Admin' }}
                    </div>
                    <div v-if="row.created_by && row.created_by.length > 20"
                      class="text-[11px] text-gray-400 dark:text-slate-500 truncate" :title="row.created_by">
                      {{ row.created_by }}
                    </div>
                  </div>
                </div>

                <!-- numberCenter -->
                <div v-else-if="h.renderer === 'numberCenter'" class="text-center text-gray-900 dark:text-slate-100">
                  {{ new Intl.NumberFormat('vi-VN').format(row[h.key] ?? 0) }}
                </div>

                <!-- date -->
                <div v-else-if="h.displayType === 'date'" class="text-gray-900 dark:text-slate-100 text-center">
                  {{ formatDate(row[h.key]) }}
                </div>

                <!-- number (fallback) -->
                <div v-else-if="h.displayType === 'number'" class="text-gray-900 dark:text-slate-100">
                  {{ new Intl.NumberFormat('vi-VN').format(row[h.key] ?? 0) }}
                </div>

                <!-- default -->
                <span v-else class="text-gray-900 dark:text-slate-100 block truncate">{{ row[h.key] ?? '—' }}</span>
              </td>

              <!-- Actions -->
              <td v-if="hasActions && actionsDisplayMode !== 'hover'" class="px-5 text-right w-[15px] action-cell">
                <!-- Default dropdown menu mode -->
                <div class="relative" v-click-outside="closeMenu">
                  <button
                    class="p-2 rounded hover:bg-gray-100 dark:hover:bg-slate-600 text-gray-600 dark:text-slate-400"
                    @click.stop="toggleMenu(row)" aria-haspopup="menu"
                    :aria-expanded="openMenuId === keyOf(row) ? 'true' : 'false'">⋮</button>
                  <div v-if="openMenuId === keyOf(row)"
                    class="absolute right-0 mt-1 w-40 sm:w-36 rounded-lg bg-white dark:bg-slate-700 shadow-lg border border-gray-100 dark:border-slate-600 z-30 max-h-[200px] overflow-y-auto"
                    :class="{ 'bottom-full mb-1': isMenuNearBottom(row) }">
                    <button v-for="a in getActionsForRow(row)" :key="a.name"
                      class="w-full text-left px-3 py-2 hover:bg-gray-50 dark:hover:bg-slate-600 text-gray-900 dark:text-slate-100 text-sm"
                      :class="a.variant === 'danger' ? 'text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20' : ''"
                      @click.stop.prevent="onActionClick(a, row)">
                      {{ a.label ?? a.name }}
                    </button>
                  </div>
                </div>
              </td>

              <!-- Minimal Actions Column for Hover Mode (30px width) -->
              <td v-if="showStickyActions"
                class="px-0 w-[30px] sticky right-0 z-10 bg-white dark:bg-slate-800 group-hover:bg-gray-50 dark:group-hover:bg-slate-700 overflow-visible transition-colors action-cell"
                v-click-outside="closeActiveRowActions">
                <!-- Overlay Action Buttons (absolute positioned, appears on row hover or when row is active) -->
                <!-- Desktop: show on hover. Touch/Mobile: show when row is clicked (active) -->
                <div class="absolute right-0 top-0 h-full flex items-center gap-1 transition-opacity duration-200 z-30"
                  :class="isRowActionsActive(row) ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'">
                  <div
                    class="flex items-center gap-1 bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-gray-200 dark:border-slate-600 px-2 h-full whitespace-nowrap">
                    <button v-for="a in getActionsForRow(row)" :key="a.name"
                      class="action-button p-1.5 rounded hover:bg-gray-100 dark:hover:bg-slate-600 text-xs flex items-center"
                      :class="a.variant === 'danger' ? 'text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20' : 'text-gray-600 dark:text-slate-400'"
                      :title="a.label ?? a.name" @click.stop.prevent="onActionClick(a, row)">
                      <i v-if="actionIcon(a.name)" :class="[actionIcon(a.name), 'w-4 h-4 shrink-0 text-current']"></i>
                      <span v-else class="text-xs">{{ a.label ?? a.name }}</span>
                    </button>
                  </div>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Footer: Page size + Pagination (sticky at bottom) -->
    <div v-if="sortedData.length > 0"
      class="flex-shrink-0 sticky bg-white/95 dark:bg-slate-800/95 backdrop-blur supports-[backdrop-filter]:bg-white/80 border-t border-gray-100 dark:border-slate-700 sm:p-2 shadow-[0_-4px_12px_rgba(0,0,0,0.05)]">
      <!-- Mobile Layout -->
      <div class="block sm:hidden m-2">
        <!-- Mobile: Modern pagination -->
        <div class="space-y-4">
          <!-- Page Info & Navigation -->
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-3">
              <span class="text-sm font-medium text-gray-700 dark:text-slate-300">{{ rangeStart }}-{{ rangeEnd }} of {{
                totalRows }}</span>
              <div class="h-4 w-px bg-gray-200 dark:bg-slate-600"></div>
              <span class="text-sm text-gray-500 dark:text-slate-400">Page {{ currentPageState }} of {{ pageCount
                }}</span>
            </div>

            <!-- Navigation Buttons -->
            <div class="flex items-center gap-2">
              <button @click="goPrev" :disabled="currentPageState === 1" class="h-9 w-9 rounded-lg bg-white dark:bg-slate-700 border border-gray-200 dark:border-slate-600 text-gray-600 dark:text-slate-300 
                       hover:bg-gray-50 dark:hover:bg-slate-600 hover:border-gray-300 dark:hover:border-slate-500 disabled:opacity-40 disabled:cursor-not-allowed
                       transition-all duration-200 flex items-center justify-center shadow-sm">
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <button @click="goNext" :disabled="currentPageState === pageCount || pageCount === 0" class="h-9 w-9 rounded-lg bg-white dark:bg-slate-700 border border-gray-200 dark:border-slate-600 text-gray-600 dark:text-slate-300 
                       hover:bg-gray-50 dark:hover:bg-slate-600 hover:border-gray-300 dark:hover:border-slate-500 disabled:opacity-40 disabled:cursor-not-allowed
                       transition-all duration-200 flex items-center justify-center shadow-sm">
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>

          <!-- Page Size Selector -->
          <div class="flex items-center justify-between">
            <span class="text-sm text-gray-600 dark:text-slate-300">Rows per page</span>
            <div class="relative">
              <select :value="pageSizeState" @change="onChangePageSize(($event.target as HTMLSelectElement).value)"
                class="h-9 px-3 pr-8 bg-white dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-lg text-sm font-medium text-gray-900 dark:text-slate-100
                       focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500
                       hover:border-gray-300 dark:hover:border-slate-500 transition-all duration-200 appearance-none shadow-sm">
                <option v-for="opt in normalizedPageSizeOptions" :key="opt" :value="opt">{{ opt }}</option>
              </select>
              <svg
                class="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-slate-500 pointer-events-none"
                viewBox="0 0 20 20" fill="currentColor">
                <path d="M5.25 7.5L10 12.25 14.75 7.5" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      <!-- Desktop Layout -->
      <div class="hidden sm:block">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-4 text-sm text-gray-600 dark:text-slate-300">
            <div class="flex items-center gap-2">
              <label for="rows-per-page" class="font-medium">Rows per page:</label>
              <div class="relative">
                <select id="rows-per-page" :value="pageSizeState"
                  @change="onChangePageSize(($event.target as HTMLSelectElement).value)"
                  class="h-9 px-3 pr-8 bg-white dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-lg text-sm font-medium text-gray-900 dark:text-slate-100
                         focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500
                         hover:border-gray-300 dark:hover:border-slate-500 transition-all duration-200 appearance-none shadow-sm">
                  <option v-for="opt in normalizedPageSizeOptions" :key="opt" :value="opt">{{ opt }}</option>
                </select>
                <svg
                  class="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-slate-500 pointer-events-none"
                  viewBox="0 0 20 20" fill="currentColor">
                  <path d="M5.25 7.5L10 12.25 14.75 7.5" />
                </svg>
              </div>
            </div>
            <span class="text-gray-500 dark:text-slate-400">
              Showing {{ rangeStart }}–{{ rangeEnd }} of {{ totalRows }} results
            </span>
          </div>

          <div class="flex items-center gap-2">
            <nav class="flex items-center gap-1" aria-label="Pagination">
              <button @click="goPrev" :disabled="currentPageState === 1" class="h-9 w-9 rounded-lg bg-white dark:bg-slate-700 border border-gray-200 dark:border-slate-600 text-gray-600 dark:text-slate-300 
                       hover:bg-gray-50 border-none dark:hover:bg-slate-600 hover:border-gray-300 dark:hover:border-slate-500 disabled:opacity-40 disabled:cursor-not-allowed
                       transition-all duration-200 flex items-center justify-center shadow-sm"
                aria-label="Previous page">
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
              </button>

              <!-- Page numbers -->
              <div class="flex items-center gap-1">
                <template v-for="p in visiblePages" :key="`p-${p}`">
                  <span v-if="p === '…'" class="px-3 py-2 text-gray-400 dark:text-slate-500 select-none">…</span>
                  <button v-else @click="changePage(p as number)"
                    :aria-current="p === currentPageState ? 'page' : undefined" :class="[
                      'h-9 px-3 rounded-lg font-medium transition-all duration-200 border-none',
                      p === currentPageState
                        ? 'bg-emerald-500 text-white shadow-sm'
                        : 'bg-white dark:bg-slate-700 text-gray-700 dark:text-slate-300 border border-gray-200 dark:border-slate-600 hover:bg-gray-50 dark:hover:bg-slate-600 hover:border-gray-300 dark:hover:border-slate-500 shadow-sm'
                    ]">
                    {{ p }}
                  </button>
                </template>
              </div>

              <button @click="goNext" :disabled="currentPageState === pageCount || pageCount === 0" class="h-9 w-9 rounded-lg bg-white dark:bg-slate-700 border border-gray-200 dark:border-slate-600 text-gray-600 dark:text-slate-300 
                       hover:bg-gray-50 border-none dark:hover:bg-slate-600 hover:border-gray-300 dark:hover:border-slate-500 disabled:opacity-40 disabled:cursor-not-allowed
                       transition-all duration-200 flex items-center justify-center shadow-sm" aria-label="Next page">
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </nav>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch, toRef, onMounted, onUnmounted, nextTick } from 'vue'
import ConfirmationPopup from './ConfirmationPopup.vue'
import LoadingOverlay from './LoadingOverlay.vue'
// import CertificateIdDisplay from './CertificateIdDisplay.vue'

type Header = {
  label: string
  key: string
  displayType?: 'date' | 'number' | 'text'
  format?: string
  sortable?: boolean
  /** đặt renderer để DataTable tự vẽ cell */
  renderer?: 'titleWithDate' | 'skillBadge' | 'userCompact' | 'numberCenter' | 'statusBadge' | 'blockchainBadge' | 'certificateId' | 'actionBadge'
  /** optional width, accepts number (px) or CSS size */
  width?: number | string
}

type RowAction = { name: string; label?: string; variant?: 'default' | 'danger' }

type ActionsDisplayMode = 'menu' | 'hover'

const MIN_PAGE_SIZE = 20

const props = defineProps<{
  headersColumn: Header[]
  data: any[]
  pageSize?: number
  pageSizeOptions?: number[]
  selectable?: boolean
  rowKey?: string
  /** khai báo menu actions theo hàng; nếu có, DataTable tự vẽ cột actions */
  rowActions?: RowAction[],
  /** function để lấy actions động cho từng row (nếu có thì ưu tiên hơn rowActions) */
  getRowActions?: (row: any) => RowAction[],
  loading?: boolean,
  /** cách hiển thị cột actions: 'menu' (mặc định) hoặc 'hover' (nổi khi hover) */
  actionsDisplay?: ActionsDisplayMode
  /** lock the first column when horizontally scrolling */
  lockFirstColumn?: boolean
  /** server-side pagination: total rows from server (required when serverSide=true) */
  totalRows?: number
  /** enable server-side pagination mode */
  serverSide?: boolean
  /** hide bulk delete button in selection bar (for certificates that can only be revoked, not deleted) */
  hideBulkDelete?: boolean
}>()

const emit = defineEmits<{
  (e: 'action', action: RowAction, row: any): void
  (e: 'row-dblclick', row: any): void
  (e: 'view', row: any): void
  (e: 'edit', row: any): void
  (e: 'delete', row: any): void
  (e: 'selection-change', payload: { selectedKeys: Array<string | number>; allSelected: boolean; total: number }): void
  (e: 'bulk-delete', selectedKeys: Array<string | number>): void
  (e: 'fetch', payload: { limit: number; offset: number; page: number; pageSize: number; sortKey: string | null; sortDir: 'asc' | 'desc' }): void
}>()

const selectable = toRef(props, 'selectable')
// Defensive: normalize potential non-array inputs
function asArray<T = any>(v: any): T[] { return Array.isArray(v) ? v : [] }
const totalCount = computed(() => asArray(props.data).length)
const showConfirmDeleteAll = ref(false)
// Track which row's actions are visible (for touch/click on hover mode)
const activeActionRowKey = ref<string | number | null>(null)

const hasActions = computed(() => {
  if (props.getRowActions) return true // Dynamic actions - assume has actions
  return (props.rowActions?.length ?? 0) > 0
})
const actionsDisplayMode = computed<ActionsDisplayMode>(() => props.actionsDisplay ?? 'menu')
const showStickyActions = computed(() => hasActions.value && actionsDisplayMode.value === 'hover')
const defaultRowActions = computed(() => props.rowActions ?? [
  { name: 'view', label: 'View' },
  { name: 'edit', label: 'Edit' },
  { name: 'delete', label: 'Delete', variant: 'danger' as const },
])
// Function to get actions for a specific row
function getActionsForRow(row: any): RowAction[] {
  if (props.getRowActions) {
    return props.getRowActions(row)
  }
  return defaultRowActions.value
}

/* ===== Sorting ===== */
const sortKey = ref<string | null>(null)
const sortDir = ref<'asc' | 'desc'>('asc')
function toggleSort(key: string) {
  if (sortKey.value === key) sortDir.value = sortDir.value === 'asc' ? 'desc' : 'asc'
  else { sortKey.value = key; sortDir.value = 'asc' }
  emitFetch()
}
function ariaSort(key: string) {
  if (sortKey.value !== key) return 'none'
  return sortDir.value === 'asc' ? 'ascending' : 'descending'
}
const sortedData = computed(() => {
  const base = asArray(props.data)
  // In server-side mode, sorting is handled by server, just return data as-is
  if (serverSide.value) return base
  // Client-side sorting
  if (!sortKey.value) return base
  const k = sortKey.value, dir = sortDir.value === 'asc' ? 1 : -1
  return [...base].sort((a, b) => {
    const va = a?.[k], vb = b?.[k]
    if (va == null && vb == null) return 0
    if (va == null) return -1 * dir
    if (vb == null) return 1 * dir
    return ('' + va).localeCompare('' + vb, 'vi', { numeric: true }) * dir
  })
})

/* ===== Pagination ===== */
const normalizedPageSizeOptions = computed<number[]>(() => {
  const base = props.pageSizeOptions?.length ? props.pageSizeOptions : [20, 50, 100]
  const set = new Set<number>(base.concat([MIN_PAGE_SIZE]).map(n => Math.max(n, MIN_PAGE_SIZE)))
  return Array.from(set).sort((a, b) => a - b)
})
const pageSizeState = ref<number>(Math.max(props.pageSize ?? MIN_PAGE_SIZE, MIN_PAGE_SIZE))
watch(() => props.pageSize, v => { if (v != null) pageSizeState.value = Math.max(v, MIN_PAGE_SIZE) })
const currentPageState = ref<number>(1)
const serverSide = computed(() => props.serverSide ?? false)
// Use server-provided totalRows if serverSide mode, otherwise calculate from data
const totalRows = computed(() => {
  if (serverSide.value && props.totalRows != null) {
    return props.totalRows
  }
  return asArray(sortedData.value).length
})
const pageCount = computed(() => Math.max(1, Math.ceil(totalRows.value / pageSizeState.value)))
const paginatedData = computed(() => {
  if (serverSide.value) {
    // In server-side mode, data is already paginated by server
    return asArray(props.data)
  }
  // Client-side pagination: slice the sorted data
  if (currentPageState.value > pageCount.value) currentPageState.value = pageCount.value
  const start = (currentPageState.value - 1) * pageSizeState.value
  const base = asArray(sortedData.value)
  return base.slice(start, start + pageSizeState.value)
})
function changePage(p: number) {
  const next = Math.min(Math.max(1, p), pageCount.value)
  if (next !== currentPageState.value) {
    currentPageState.value = next
  }
  emitFetch()
}
function onChangePageSize(v: string) {
  const size = Math.max(parseInt(v, 10), MIN_PAGE_SIZE)
  if (Number.isFinite(size) && size !== pageSizeState.value) {
    pageSizeState.value = size
    currentPageState.value = 1
    emitFetch()
  }
}
function goFirst() { changePage(1) } function goPrev() { changePage(currentPageState.value - 1) }
function goNext() { changePage(currentPageState.value + 1) } function goLast() { changePage(pageCount.value) }
const visiblePages = computed<(number | '…')[]>(() => {
  const total = pageCount.value, cur = currentPageState.value, arr: (number | '…')[] = []
  if (total <= 7) { for (let i = 1; i <= total; i++) arr.push(i); return arr }
  const pushRange = (s: number, e: number) => { for (let i = s; i <= e; i++) arr.push(i) }
  arr.push(1); if (cur > 4) arr.push('…'); pushRange(Math.max(2, cur - 2), Math.min(total - 1, cur + 2))
  if (cur < total - 3) arr.push('…'); arr.push(total); return arr
})
const rangeStart = computed(() => totalRows.value === 0 ? 0 : (currentPageState.value - 1) * pageSizeState.value + 1)
const rangeEnd = computed(() => Math.min(currentPageState.value * pageSizeState.value, totalRows.value))
watch(() => props.data, () => {
  // Only reset to page 1 in client-side mode
  if (!serverSide.value) {
    currentPageState.value = 1
  }
})

function emitFetch() {
  const limit = pageSizeState.value
  const page = currentPageState.value
  const offset = (page - 1) * limit
  emit('fetch', {
    limit,
    offset,
    page,
    pageSize: limit,
    sortKey: sortKey.value,
    sortDir: sortDir.value
  })
}

/* ===== Selection ===== */
const rowKey = computed(() => props.rowKey ?? 'id')
const selectedKeysState = ref<(string | number)[]>([])
function keyOf(row: any) { return row[rowKey.value] ?? row.id ?? row._key ?? JSON.stringify(row) }
function isSelected(row: any) { return selectedKeysState.value.includes(keyOf(row)) }
function toggleRow(row: any) {
  const k = keyOf(row); const set = new Set(selectedKeysState.value)
  set.has(k) ? set.delete(k) : set.add(k); selectedKeysState.value = Array.from(set)
  notifySelectionChanged()
}
const isAllSelected = computed(() => {
  if (!paginatedData.value.length) return false
  const pageKeys = paginatedData.value.map(keyOf)
  return pageKeys.every(k => selectedKeysState.value.includes(k))
})
const isIndeterminate = computed(() => {
  if (!paginatedData.value.length) return false
  const pageKeys = paginatedData.value.map(keyOf)
  const sel = pageKeys.filter(k => selectedKeysState.value.includes(k)).length
  return sel > 0 && sel < pageKeys.length
})
function toggleSelectAll(checked: boolean) {
  const pageKeys = paginatedData.value.map(keyOf); const set = new Set(selectedKeysState.value)
  checked ? pageKeys.forEach(k => set.add(k)) : pageKeys.forEach(k => set.delete(k))
  selectedKeysState.value = Array.from(set)
  notifySelectionChanged()
}

function notifySelectionChanged() {
  const total = (props.data ?? []).length
  const allSelected = isAllSelected.value && selectedKeysState.value.length >= Math.min(total, paginatedData.value.length)
  emit('selection-change', { selectedKeys: selectedKeysState.value, allSelected, total })
}

function clearSelection() {
  selectedKeysState.value = []
  notifySelectionChanged()
}

function confirmDeleteAll() {
  emit('bulk-delete', selectedKeysState.value)
  showConfirmDeleteAll.value = false
}

/* ===== Actions menu (built-in) ===== */
const openMenuId = ref<string | number | null>(null)
const menuPosition = ref<'bottom' | 'top'>('bottom')
function toggleMenu(row: any) {
  const id = keyOf(row)
  if (openMenuId.value === id) {
    openMenuId.value = null
  } else {
    openMenuId.value = id
    // Check if menu should open upward on mobile
    if (typeof window !== 'undefined' && window.innerWidth < 640) {
      // Simple check: if row is in bottom half of viewport, open upward
      menuPosition.value = 'bottom' // Default, can be enhanced with intersection observer
    }
  }
}
function closeMenu() { openMenuId.value = null }
function isMenuNearBottom(row: any) {
  // Simple heuristic: if this is one of the last rows, open upward
  if (typeof window === 'undefined' || window.innerWidth >= 640) return false
  const rowIndex = paginatedData.value.findIndex(r => keyOf(r) === keyOf(row))
  return rowIndex >= paginatedData.value.length - 2
}
function onActionClick(a: RowAction, row: any) {
  // Close the menu immediately in dropdown mode before emitting action
  if (actionsDisplayMode.value === 'menu') {
    closeMenu();
    // Use nextTick to ensure menu closes before modal opens (prevents z-index and DOM issues)
    // For mobile, we need to ensure the menu is fully removed from DOM before modal appears
    nextTick(() => {
      emit('action', a, row);
      // Emit common shortcuts
      const name = (a.name || '').toLowerCase()
      if (name === 'view') emit('view', row)
      else if (name === 'edit') emit('edit', row)
      else if (name === 'delete') emit('delete', row)
    });
  } else {
    emit('action', a, row);
    // Emit common shortcuts
    const name = (a.name || '').toLowerCase()
    if (name === 'view') emit('view', row)
    else if (name === 'edit') emit('edit', row)
    else if (name === 'delete') emit('delete', row)
  }
}

function handleRowDoubleClick(row: any) {
  emit('row-dblclick', row);
}

// Handle row click - open menu on mobile when in menu mode, or toggle actions in hover mode
function handleRowClick(event: MouseEvent, row: any) {
  // Don't handle if clicking on:
  // - Checkbox
  // - Menu button (⋮)
  // - Action buttons
  const target = event.target as HTMLElement
  if (target.closest('input[type="checkbox"]') ||
    target.closest('button') ||
    target.closest('.action-cell')) {
    return
  }

  // Handle menu mode
  if (actionsDisplayMode.value === 'menu') {
    toggleMenu(row)
    return
  }

  // Handle hover mode - toggle action visibility for touch devices
  if (actionsDisplayMode.value === 'hover') {
    const rowKeyValue = row[props.rowKey] ?? row.id ?? row._key ?? JSON.stringify(row)
    if (activeActionRowKey.value === rowKeyValue) {
      activeActionRowKey.value = null // Close if clicking same row
    } else {
      activeActionRowKey.value = rowKeyValue // Open actions for this row
    }
  }
}

// Check if row's actions should be visible (for click/tap mode)
function isRowActionsActive(row: any): boolean {
  const rowKeyValue = row[props.rowKey] ?? row.id ?? row._key ?? JSON.stringify(row)
  return activeActionRowKey.value === rowKeyValue
}

// Close active row actions (used by click-outside)
function closeActiveRowActions() {
  activeActionRowKey.value = null
}

/* v-click-outside (typed, local directive via <script setup>) */
declare global { interface HTMLElement { __clickOutside__?: (e: Event) => void } }
const vClickOutside = {
  mounted(el: HTMLElement, binding: any) {
    el.__clickOutside__ = (e: Event) => { const t = e.target as Node; if (!(el === t || el.contains(t))) binding.value(e) }
    document.addEventListener('mousedown', el.__clickOutside__!)
    document.addEventListener('touchstart', el.__clickOutside__!)
  },
  unmounted(el: HTMLElement) {
    if (el.__clickOutside__) {
      document.removeEventListener('mousedown', el.__clickOutside__)
      document.removeEventListener('touchstart', el.__clickOutside__)
      delete el.__clickOutside__
    }
  }
}
// Note: no global registration needed; vClickOutside works locally with <script setup>

/* Helpers */
function formatDate(v: any) {
  if (!v) return ''
  const d = new Date(v)
  return isNaN(d.getTime()) ? '' : d.toLocaleDateString('vi-VN')
}
function getInitial(str: string) {
  if (!str) return 'U'; if (str.includes('@')) return str[0]?.toUpperCase() ?? 'U'
  return str.split(' ').map(s => s[0]).join('').slice(0, 2).toUpperCase()
}
function getSkillBadgeClass(skill: string) {
  const skillLower = skill?.toLowerCase() || ''
  switch (skillLower) {
    case 'reading':
      return 'bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-700'
    case 'listening':
      return 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-700'
    case 'writing':
      return 'bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-300 border border-purple-200 dark:border-purple-700'
    case 'speaking':
      return 'bg-orange-100 dark:bg-orange-900 text-orange-800 dark:text-orange-300 border border-orange-200 dark:border-orange-700'
    default:
      return 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-300 border border-gray-200 dark:border-gray-600'
  }
}

function getStatusBadgeClass(status: string) {
  const statusLower = status?.toLowerCase() || ''
  switch (statusLower) {
    case 'issued':
    case 'active':
      return 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300'
    case 'pending':
      return 'bg-yellow-100 dark:bg-yellow-900 text-yellow-700 dark:text-yellow-300'
    case 'revoked':
    case 'suspended':
      return 'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300'
    default:
      return 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
  }
}

function getActionBadgeClass(action: string) {
  const actionLower = action?.toLowerCase() || ''
  if (actionLower.includes('login')) {
    return 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300'
  } else if (actionLower.includes('certificate_issue')) {
    return 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300'
  } else if (actionLower.includes('certificate_revoke')) {
    return 'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300'
  } else if (actionLower.includes('create') || actionLower.includes('update')) {
    return 'bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300'
  } else if (actionLower.includes('delete')) {
    return 'bg-orange-100 dark:bg-orange-900 text-orange-700 dark:text-orange-300'
  } else {
    return 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
  }
}

function getBlockchainBadgeClass(blockchainStatus: string) {
  const statusLower = blockchainStatus?.toLowerCase() || ''
  switch (statusLower) {
    case 'synced':
      return 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300'
    case 'syncing':
      return 'bg-yellow-100 dark:bg-yellow-900 text-yellow-700 dark:text-yellow-300'
    case 'not-synced':
      return 'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300'
    case 'blockchain-failed':
      return 'bg-orange-100 dark:bg-orange-900 text-orange-700 dark:text-orange-300'
    default:
      return 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
  }
}

function getBlockchainBadgeText(blockchainStatus: string) {
  const statusLower = blockchainStatus?.toLowerCase() || ''
  switch (statusLower) {
    case 'synced':
      return 'Synced'
    case 'syncing':
      return '⏳ Syncing...'
    case 'not-synced':
      return 'Not Synced'
    case 'blockchain-failed':
      return '⚠️ Failed'
    default:
      return '❓ Unknown'
  }
}

const columnWidths = ref<Record<string, number>>({})
function applyInitialWidths() {
  for (const h of props.headersColumn ?? []) {
    if (h.width != null) {
      const px = typeof h.width === 'number' ? h.width : parseInt(String(h.width), 10)
      if (Number.isFinite(px)) columnWidths.value[h.key] = Math.max(40, px)
    }
  }
}
applyInitialWidths()

let resizingKey: string | null = null
let startX = 0
let startWidth = 0
function startResize(e: MouseEvent, key: string) {
  resizingKey = key
  startX = e.clientX
  const current = columnWidths.value[key] ?? 0
  // Measure if not preset
  if (!current) {
    const th = (e.target as HTMLElement).closest('th') as HTMLElement | null
    if (th) startWidth = th.getBoundingClientRect().width
    else startWidth = 160
  } else startWidth = current
  window.addEventListener('mousemove', onMouseMove)
  window.addEventListener('mouseup', onMouseUp)
}
function onMouseMove(e: MouseEvent) {
  if (!resizingKey) return
  const dx = e.clientX - startX
  const newWidth = Math.max(60, startWidth + dx)
  columnWidths.value = { ...columnWidths.value, [resizingKey]: newWidth }
}
function onMouseUp() {
  if (!resizingKey) return
  resizingKey = null
  window.removeEventListener('mousemove', onMouseMove)
  window.removeEventListener('mouseup', onMouseUp)
}

function columnStyle(header: Header) {
  const wExplicit = columnWidths.value[header.key]
  const wProp = header?.width
  const w = wExplicit ?? (typeof wProp === 'number' ? `${wProp}px` : wProp)
  if (!w) return undefined
  const css = typeof w === 'number' ? `${w}px` : w
  return { width: css, minWidth: css }
}

onMounted(() => {
  // Ensure listeners cleanup if needed
  window.addEventListener('mouseup', onMouseUp)
})
onUnmounted(() => {
  window.removeEventListener('mousemove', onMouseMove)
  window.removeEventListener('mouseup', onMouseUp)
})

function getSkeletonWidth(header: Header): string {
  // Return different widths based on header type for better visual balance
  switch (header.renderer) {
    case 'titleWithDate':
      return 'w-32' // Wider for titles
    case 'userCompact':
      return 'w-24' // Medium for user info
    case 'skillBadge':
      return 'w-16' // Narrow for skill badges
    case 'numberCenter':
      return 'w-12' // Very narrow for numbers
    default:
      if (header.displayType === 'date') return 'w-20'
      if (header.displayType === 'number') return 'w-12'
      return 'w-24' // Default medium width
  }
}
function onTableKeydown(_e: KeyboardEvent) { }

/* end local directive */

/* Map common action names to font-awesome icons (optional) */
function actionIcon(name: string): string | null {
  switch (name) {
    case 'view': return 'fas fa-eye'
    case 'edit': return 'fas fa-edit'
    case 'delete': return 'fas fa-trash'
    default: return null
  }
}

/* Get full text content for tooltip */
function getCellTooltip(row: any, header: Header): string {
  const value = row[header.key]
  if (value === null || value === undefined) return ''

  // Handle different renderer types
  switch (header.renderer) {
    case 'titleWithDate':
      return String(value || '')
    case 'userCompact':
      return row.created_by_display || row.created_by_email || row.fullName || row.created_by || 'Admin'
    case 'certificateId':
      return String(value || '')
    default:
      if (header.displayType === 'date') {
        return formatDate(value)
      }
      if (header.displayType === 'number') {
        return new Intl.NumberFormat('vi-VN').format(value ?? 0)
      }
      return String(value ?? '')
  }
}
</script>

<style scoped>
/* vertical dotted separator to prep for resizable columns */
.col-sep {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: 0;
  border-right: 1px dotted rgba(0, 0, 0, .15);
  pointer-events: none;
}

/* invisible handle area for future resize (visible on hover) */
.col-handle {
  position: absolute;
  top: 0;
  right: -3px;
  bottom: 0;
  width: 6px;
  cursor: col-resize;
  opacity: 0;
  transition: opacity .15s ease;
}

th.group:hover .col-handle,
th.group:focus-within .col-handle {
  opacity: 1;
}

.action-button {
  border: none !important;
}

/* Table header height constraints */
thead th {
  max-height: 50px !important;
  box-sizing: border-box;
  overflow: hidden;
  word-wrap: break-word;
  word-break: break-word;
  white-space: normal;
  vertical-align: middle;
}

/* Table row and cell height constraints with text wrapping */
tbody tr {
  /* Total row height should be 40px */
  height: 40px !important;
  max-height: 40px !important;
  box-sizing: border-box;
}

/* Cell content constraints - max height 32px with ellipsis truncation */
/* table-fixed requires max-width: 0 to force cells to respect column widths */
tbody td.cell-with-tooltip {
  max-height: 40px;
  max-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  vertical-align: middle;
}

tbody td.cell-with-tooltip>*:not(.col-sep) {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 100%;
  display: block;
}

/* Last row in tbody - add border bottom */
tbody tr:last-child {
  border-bottom: 1px solid #e5e7eb;
}

.dark tbody tr:last-child {
  border-bottom-color: #475569;
}


/* Dark mode tooltip */
.dark tbody td.cell-with-tooltip[title]:not([title=""]):hover::after {
  background-color: rgba(30, 41, 59, 0.95);
  color: #f1f5f9;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.dark tbody td.cell-with-tooltip[title]:not([title=""]):hover::before {
  border-top-color: rgba(30, 41, 59, 0.95);
}

/* Tooltip animation */
@keyframes tooltipFadeIn {
  from {
    opacity: 0;
    transform: translateX(-50%) translateY(5px);
  }

  to {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
  }
}

/* Sortable header buttons - remove any global button styles */
thead th button {
  border: none;
  outline: none;
  background: transparent;
  cursor: pointer;
  font-weight: inherit;
  font-size: inherit;
  font-family: inherit;
}

thead th button:focus {
  outline: none;
  box-shadow: none;
}

thead th button:focus-visible {
  outline: 2px solid #3b82f6;
  outline-offset: 2px;
  border-radius: 0.375rem;
}
</style>