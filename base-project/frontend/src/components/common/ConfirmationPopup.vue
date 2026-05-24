<template>
  <!-- 
    ConfirmationPopup Component
    A specialized confirmation dialog with:
    - Icon variants for different action types
    - Clear action messaging
    - Structured certificate/item info display
    - Full accessibility support
  -->
  <Teleport to="body">
    <Transition name="confirm-fade">
      <div v-if="isVisible" ref="backdropRef" class="confirm-backdrop" role="alertdialog" :aria-modal="true"
        :aria-labelledby="titleId" :aria-describedby="descriptionId" @click.self="handleCancel" @keydown.esc="handleEsc"
        tabindex="-1">
        <div ref="dialogRef" class="confirm-dialog" :class="dialogClass">
          <!-- Header with Icon -->
          <header class="confirm-header">
            <div class="confirm-icon" :class="iconClass">
              <i :class="iconName" aria-hidden="true"></i>
            </div>
            <h2 :id="titleId" class="confirm-title">{{ title }}</h2>
            <button type="button" class="confirm-close-btn" @click="handleCancel" aria-label="Close">
              <i class="fas fa-times" aria-hidden="true"></i>
            </button>
          </header>

          <!-- Content -->
          <div class="confirm-content" :id="descriptionId">
            <p v-if="message" class="confirm-message">{{ message }}</p>

            <!-- Certificate/Item Info Box -->
            <div v-if="subMessage" class="confirm-info-box">
              <p class="confirm-info-label">Certificate Information:</p>
              <div class="confirm-info-content">
                <template v-if="parsedInfo.learner || parsedInfo.program">
                  <div class="confirm-info-row">
                    <span class="confirm-info-key">Learner:</span>
                    <span class="confirm-info-value">{{ parsedInfo.learner }}</span>
                  </div>
                  <div v-if="parsedInfo.program" class="confirm-info-row">
                    <span class="confirm-info-key">Program:</span>
                    <span class="confirm-info-value">{{ parsedInfo.program }}</span>
                  </div>
                </template>
                <p v-else class="confirm-info-value">{{ cleanSubMessage }}</p>
              </div>
            </div>

            <!-- Custom Slot -->
            <slot></slot>
          </div>

          <!-- Footer -->
          <footer class="confirm-footer">
            <button type="button" class="confirm-btn confirm-btn--secondary" @click="handleCancel">
              {{ cancelText }}
            </button>
            <button type="button" class="confirm-btn" :class="confirmButtonClass" @click="handleConfirm">
              {{ confirmText }}
            </button>
          </footer>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'

// ============================================
// Types
// ============================================
type Variant = 'default' | 'danger' | 'warning' | 'success' | 'info'

interface Props {
  title: string
  message: string
  subMessage?: string
  confirmText?: string
  cancelText?: string
  variant?: Variant
  onConfirm: () => void
  onCancel: () => void
}

// ============================================
// Props
// ============================================
const props = withDefaults(defineProps<Props>(), {
  confirmText: 'Confirm',
  cancelText: 'Cancel',
  variant: 'default'
})

// ============================================
// Refs
// ============================================
const isVisible = ref(false)
const backdropRef = ref<HTMLElement | null>(null)
const dialogRef = ref<HTMLElement | null>(null)

// Unique IDs for accessibility
const instanceId = Math.random().toString(36).substr(2, 9)
const titleId = `confirm-title-${instanceId}`
const descriptionId = `confirm-desc-${instanceId}`

// ============================================
// Computed
// ============================================
const dialogClass = computed(() => ({
  [`confirm-dialog--${props.variant}`]: true
}))

const iconClass = computed(() => ({
  [`confirm-icon--${props.variant}`]: true
}))

const iconName = computed(() => {
  switch (props.variant) {
    case 'danger': return 'fas fa-exclamation-triangle'
    case 'warning': return 'fas fa-exclamation-circle'
    case 'success': return 'fas fa-check-circle'
    case 'info': return 'fas fa-info-circle'
    default: return 'fas fa-question-circle'
  }
})

const confirmButtonClass = computed(() => {
  switch (props.variant) {
    case 'danger': return 'confirm-btn--danger'
    case 'warning': return 'confirm-btn--warning'
    case 'success': return 'confirm-btn--success'
    case 'info': return 'confirm-btn--info'
    default: return 'confirm-btn--primary'
  }
})

// Parse subMessage for structured display
const parsedInfo = computed(() => {
  if (!props.subMessage?.includes(' - ')) {
    return { learner: '', program: '' }
  }

  const parts = props.subMessage.split(' - ')
  return {
    learner: parts[0]?.replace('Certificate: ', '').trim() || '',
    program: parts[1]?.trim() || ''
  }
})

const cleanSubMessage = computed(() => {
  return props.subMessage?.replace('Certificate: ', '') || ''
})

// ============================================
// Handlers
// ============================================
const handleConfirm = () => {
  props.onConfirm()
  isVisible.value = false
}

const handleCancel = () => {
  props.onCancel()
  isVisible.value = false
}

const handleEsc = (event: KeyboardEvent) => {
  event.preventDefault()
  handleCancel()
}

// ============================================
// Body Scroll Lock
// ============================================
const lockBodyScroll = () => {
  const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth
  document.body.style.overflow = 'hidden'
  if (scrollbarWidth > 0) {
    document.body.style.paddingRight = `${scrollbarWidth}px`
  }
}

const unlockBodyScroll = () => {
  document.body.style.overflow = ''
  document.body.style.paddingRight = ''
}

// ============================================
// Lifecycle
// ============================================
watch(isVisible, (visible) => {
  if (visible) {
    lockBodyScroll()
    nextTick(() => {
      backdropRef.value?.focus()
    })
  } else {
    unlockBodyScroll()
  }
})

onMounted(() => {
  isVisible.value = true
})

onUnmounted(() => {
  unlockBodyScroll()
})
</script>

<style scoped>
/* ============================================
 * CONFIRMATION BACKDROP
 * ============================================ */
.confirm-backdrop {
  position: fixed;
  inset: 0;
  z-index: var(--z-modal, 500);

  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);

  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-lg, 16px);

  outline: none;
}

/* ============================================
 * CONFIRMATION DIALOG
 * ============================================ */
.confirm-dialog {
  position: relative;
  background: white;
  border-radius: var(--radius-xl, 16px);
  box-shadow: var(--shadow-xl);

  width: 100%;
  max-width: min(90vw, 420px);

  overflow: hidden;

  animation: confirmSlideIn 0.25s ease-out;
}

.dark .confirm-dialog {
  background: #1e293b;
}

@keyframes confirmSlideIn {
  from {
    opacity: 0;
    transform: scale(0.95) translateY(-10px);
  }

  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

/* ============================================
 * CONFIRMATION HEADER
 * ============================================ */
.confirm-header {
  display: flex;
  align-items: center;
  gap: var(--space-md, 12px);
  padding: var(--space-lg, 16px) var(--space-lg, 16px) var(--space-sm, 8px);
}

.confirm-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  flex-shrink: 0;
}

.confirm-icon--default {
  background: #eff6ff;
  color: #3b82f6;
}

.dark .confirm-icon--default {
  background: rgba(59, 130, 246, 0.2);
}

.confirm-icon--danger {
  background: #fef2f2;
  color: #ef4444;
}

.dark .confirm-icon--danger {
  background: rgba(239, 68, 68, 0.2);
}

.confirm-icon--warning {
  background: #fffbeb;
  color: #f59e0b;
}

.dark .confirm-icon--warning {
  background: rgba(245, 158, 11, 0.2);
}

.confirm-icon--success {
  background: #ecfdf5;
  color: #10b981;
}

.dark .confirm-icon--success {
  background: rgba(16, 185, 129, 0.2);
}

.confirm-icon--info {
  background: #eff6ff;
  color: #3b82f6;
}

.dark .confirm-icon--info {
  background: rgba(59, 130, 246, 0.2);
}

.confirm-title {
  flex: 1;
  margin: 0;
  font-size: var(--text-lg, 16px);
  font-weight: 600;
  color: #111827;
  line-height: 1.3;
}

.dark .confirm-title {
  color: white;
}

.confirm-close-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border: none;
  border-radius: var(--radius-md, 8px);
  background: transparent;
  color: #9ca3af;
  cursor: pointer;
  transition: all 0.15s ease;
  flex-shrink: 0;
}

.confirm-close-btn:hover {
  background: #f3f4f6;
  color: #374151;
}

.dark .confirm-close-btn:hover {
  background: #475569;
  color: white;
}

/* ============================================
 * CONFIRMATION CONTENT
 * ============================================ */
.confirm-content {
  padding: var(--space-sm, 8px) var(--space-lg, 16px) var(--space-lg, 16px);
}

.confirm-message {
  margin: 0;
  font-size: var(--text-base, 14px);
  color: #4b5563;
  line-height: 1.6;
}

.dark .confirm-message {
  color: #d1d5db;
}

/* Info Box */
.confirm-info-box {
  margin-top: var(--space-md, 12px);
  padding: var(--space-md, 12px);
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: var(--radius-md, 8px);
}

.dark .confirm-info-box {
  background: rgba(71, 85, 105, 0.3);
  border-color: #475569;
}

.confirm-info-label {
  margin: 0 0 var(--space-sm, 8px);
  font-size: var(--text-xs, 11px);
  font-weight: 500;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.dark .confirm-info-label {
  color: #94a3b8;
}

.confirm-info-content {
  display: flex;
  flex-direction: column;
  gap: var(--space-xs, 4px);
}

.confirm-info-row {
  display: flex;
  gap: var(--space-sm, 8px);
  font-size: var(--text-sm, 13px);
}

.confirm-info-key {
  color: #64748b;
  flex-shrink: 0;
}

.dark .confirm-info-key {
  color: #94a3b8;
}

.confirm-info-value {
  color: #111827;
  font-weight: 600;
}

.dark .confirm-info-value {
  color: white;
}

/* ============================================
 * CONFIRMATION FOOTER
 * ============================================ */
.confirm-footer {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-sm, 8px);
  padding: var(--space-md, 12px) var(--space-lg, 16px) var(--space-lg, 16px);
  border-top: 1px solid #e5e7eb;
}

.dark .confirm-footer {
  border-top-color: #475569;
}

/* ============================================
 * CONFIRMATION BUTTONS
 * ============================================ */
.confirm-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;

  padding: var(--space-sm, 8px) var(--space-lg, 16px);
  min-height: 40px;
  min-width: 80px;

  font-size: var(--text-sm, 14px);
  font-weight: 500;

  border: 1px solid transparent;
  border-radius: var(--radius-md, 8px);
  cursor: pointer;

  transition: all 0.15s ease;
}

.confirm-btn:focus-visible {
  outline: 2px solid #3b82f6;
  outline-offset: 2px;
}

.confirm-btn--secondary {
  background: white;
  color: #374151;
  border-color: #d1d5db;
}

.confirm-btn--secondary:hover {
  background: #f9fafb;
  border-color: #9ca3af;
}

.dark .confirm-btn--secondary {
  background: #475569;
  color: #e5e7eb;
  border-color: #64748b;
}

.dark .confirm-btn--secondary:hover {
  background: #64748b;
}

.confirm-btn--primary {
  background: #2563eb;
  color: white;
}

.confirm-btn--primary:hover {
  background: #1d4ed8;
}

.confirm-btn--danger {
  background: #ef4444;
  color: white;
}

.confirm-btn--danger:hover {
  background: #dc2626;
}

.confirm-btn--warning {
  background: #f59e0b;
  color: white;
}

.confirm-btn--warning:hover {
  background: #d97706;
}

.confirm-btn--success {
  background: #10b981;
  color: white;
}

.confirm-btn--success:hover {
  background: #059669;
}

.confirm-btn--info {
  background: #3b82f6;
  color: white;
}

.confirm-btn--info:hover {
  background: #2563eb;
}

/* ============================================
 * TRANSITIONS
 * ============================================ */
.confirm-fade-enter-active,
.confirm-fade-leave-active {
  transition: opacity 0.2s ease;
}

.confirm-fade-enter-active .confirm-dialog {
  animation: confirmSlideIn 0.25s ease-out;
}

.confirm-fade-leave-active .confirm-dialog {
  transition: transform 0.2s ease, opacity 0.2s ease;
}

.confirm-fade-enter-from,
.confirm-fade-leave-to {
  opacity: 0;
}

.confirm-fade-leave-to .confirm-dialog {
  transform: scale(0.95);
  opacity: 0;
}

/* ============================================
 * RESPONSIVE
 * ============================================ */
@media (max-width: 479px) {
  .confirm-backdrop {
    padding: var(--space-sm, 8px);
    align-items: flex-end;
  }

  .confirm-dialog {
    border-radius: var(--radius-xl, 16px) var(--radius-xl, 16px) 0 0;
  }

  .confirm-footer {
    flex-direction: column-reverse;
  }

  .confirm-btn {
    width: 100%;
  }
}
</style>
