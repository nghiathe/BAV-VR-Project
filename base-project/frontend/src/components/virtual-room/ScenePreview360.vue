<template>
  <div
    class="scene-preview-360 rounded overflow-hidden border border-gray-300 dark:border-slate-600 bg-gray-900"
    :class="{ 'cursor-crosshair': selectable }"
    :style="{ height: height + 'px' }"
    :title="selectable ? (clickHint || 'Click to place hotspot') : undefined"
  >
    <div ref="containerRef" class="w-full h-full min-h-0 relative z-0" />
    <!-- Hint only in a bottom strip so it does not cover hotspots in the 360° viewer -->
    <div v-if="selectable && imageUrl && !loadError" class="absolute bottom-0 left-0 right-0 z-5 pointer-events-none flex justify-center pb-2 pt-8">
      <span class="text-xs text-white/90 bg-black/50 px-2 py-1 rounded">{{ clickHint || "Click to place hotspot" }}</span>
    </div>
    <div v-if="!imageUrl" class="absolute inset-0 flex items-center justify-center text-gray-500 dark:text-slate-400 text-sm">
      {{ placeholder || "Upload or paste image URL to preview 360°" }}
    </div>
    <div v-else-if="loadError" class="absolute inset-0 flex items-center justify-center text-red-500 dark:text-red-400 text-sm p-4">
      {{ loadError }}
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, onUnmounted, nextTick } from "vue";
import Marzipano from "marzipano";

const props = defineProps({
  imageUrl: { type: String, default: "" },
  height: { type: Number, default: 320 },
  placeholder: { type: String, default: "" },
  selectable: { type: Boolean, default: false },
  clickHint: { type: String, default: "" },
  /** Hotspots to render on the 360° view (array of { yaw, pitch, xPercent, yPercent, label }) */
  hotspots: { type: Array, default: () => [] },
});

const emit = defineEmits(["select"]);

const containerRef = ref(null);
const viewer = ref(null);
const loadError = ref(null);
let downHandler = null;
let upHandler = null;
let currentScene = null;
let mouseDownPos = null;

function percentToYawPitch(xPercent, yPercent) {
  const yaw = (Number(xPercent) / 100) * 2 * Math.PI - Math.PI;
  const pitch = (0.5 - Number(yPercent) / 100) * Math.PI;
  return { yaw, pitch };
}

function resolveYawPitch(h) {
  if (h.xPercent != null && h.yPercent != null && Number.isFinite(Number(h.xPercent)) && Number.isFinite(Number(h.yPercent))) {
    return percentToYawPitch(h.xPercent, h.yPercent);
  }
  const yaw = typeof h.yaw === "number" ? h.yaw : Number(h.yaw);
  const pitch = typeof h.pitch === "number" ? h.pitch : Number(h.pitch);
  if (Number.isFinite(yaw) && Number.isFinite(pitch)) return { yaw, pitch };
  return { yaw: 0, pitch: 0 };
}

const DEFAULT_HOTSPOT_LABEL = "Hotspot";

/** SCENE = mũi tên (arrowDirection: up/down/left/right), RESOURCE_GRID = chữ i. */
function getHotspotIconClass(actionType, arrowDirection) {
  if (actionType !== "SCENE") return "fas fa-info-circle";
  const d = (arrowDirection || "up").toLowerCase();
  if (["down", "left", "right"].includes(d)) return `fas fa-arrow-${d}`;
  return "fas fa-arrow-up";
}

function createHotspotElement(hotspot) {
  const label = typeof hotspot === "object" && hotspot != null ? hotspot.label : String(hotspot ?? "");
  const actionType = typeof hotspot === "object" && hotspot != null ? (hotspot.actionType || "SCENE") : "SCENE";
  const arrowDirection = typeof hotspot === "object" && hotspot != null ? (hotspot.arrowDirection || "up") : "up";
  const el = document.createElement("div");
  el.className = "marzipano-hotspot marzipano-hotspot--bav";
  el.style.cssText =
    "width:44px;height:44px;display:flex;align-items:center;justify-content:center;border-radius:9999px;pointer-events:none;flex-shrink:0;position:relative;border:none;";
  el.innerHTML = `<i class="${getHotspotIconClass(actionType, arrowDirection)}" style="font-size:1.1rem;"></i>`;
  const lbl = document.createElement("span");
  lbl.className = "marzipano-hotspot__label";
  lbl.style.cssText =
    "position:absolute;bottom:100%;left:50%;transform:translateX(-50%);margin-bottom:6px;white-space:nowrap;padding:6px 10px;border-radius:8px;font-size:12px;font-weight:500;background:rgba(12,35,64,0.95);color:#e5c65c;border:1px solid rgba(201,162,39,0.4);box-shadow:0 2px 12px rgba(0,0,0,0.3);pointer-events:none;";
  lbl.textContent = (label && String(label).trim()) ? String(label).trim() : DEFAULT_HOTSPOT_LABEL;
  el.appendChild(lbl);
  return el;
}

function renderHotspots() {
  if (!currentScene) return;
  const container = currentScene.hotspotContainer();
  const existing = container.listHotspots();
  for (const hs of existing) container.destroyHotspot(hs);
  for (const h of props.hotspots || []) {
    const { yaw, pitch } = resolveYawPitch(h);
    const el = createHotspotElement(h);
    container.createHotspot(el, { yaw, pitch }, {
      perspective: { extraTransforms: "translate(-50%, -50%)" },
    });
  }
}

function initViewer() {
  if (!containerRef.value || !props.imageUrl?.trim()) return;
  loadError.value = null;
  try {
    if (viewer.value) {
      removeListeners();
      viewer.value.destroy();
      viewer.value = null;
      currentScene = null;
    }
    const MarzipanoViewer = Marzipano.Viewer;
    const ImageUrlSource = Marzipano.ImageUrlSource;
    const EquirectGeometry = Marzipano.EquirectGeometry;
    const RectilinearView = Marzipano.RectilinearView;

    viewer.value = new MarzipanoViewer(containerRef.value);
    const source = ImageUrlSource.fromString(props.imageUrl.trim());
    const geometry = new EquirectGeometry([{ width: 4096 }]);
    const limiter = RectilinearView.limit.traditional(4096, (100 * Math.PI) / 180);
    const view = new RectilinearView({ yaw: 0, pitch: 0, fov: Math.PI / 3 }, limiter);

    const scene = viewer.value.createScene({
      source,
      geometry,
      view,
      pinFirstLevel: true,
    });
    scene.switchTo();
    currentScene = scene;

    // Render hotspots after viewer is ready (nextTick + rAF so Marzipano container is usable)
    nextTick(() => {
      renderHotspots();
      requestAnimationFrame(() => renderHotspots());
    });

    if (props.selectable && containerRef.value) {
      const DRAG_THRESHOLD = 5;
      downHandler = (e) => {
        mouseDownPos = { x: e.clientX, y: e.clientY };
      };
      upHandler = (e) => {
        if (!mouseDownPos) return;
        const dx = e.clientX - mouseDownPos.x;
        const dy = e.clientY - mouseDownPos.y;
        mouseDownPos = null;
        if (Math.sqrt(dx * dx + dy * dy) > DRAG_THRESHOLD) return;
        const vw = viewer.value;
        if (!vw || typeof vw.view !== "function") return;
        try {
          const v = vw.view();
          const rect = containerRef.value.getBoundingClientRect();
          const coords = v.screenToCoordinates({
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
          });
          if (coords && Number.isFinite(coords.yaw) && Number.isFinite(coords.pitch)) {
            emit("select", { yaw: coords.yaw, pitch: coords.pitch });
          }
        } catch (_) {}
      };
      containerRef.value.addEventListener("mousedown", downHandler, true);
      containerRef.value.addEventListener("mouseup", upHandler, true);
    }
  } catch (e) {
    loadError.value = e?.message || "Failed to load 360 preview.";
  }
}

function removeListeners() {
  if (containerRef.value) {
    if (downHandler) containerRef.value.removeEventListener("mousedown", downHandler, true);
    if (upHandler) containerRef.value.removeEventListener("mouseup", upHandler, true);
  }
  downHandler = null;
  upHandler = null;
  mouseDownPos = null;
}

function destroyViewer() {
  removeListeners();
  currentScene = null;
  if (viewer.value) {
    viewer.value.destroy();
    viewer.value = null;
  }
  loadError.value = null;
}

watch(
  () => [props.imageUrl, props.selectable],
  () => {
    if (props.imageUrl?.trim()) initViewer();
    else destroyViewer();
  },
  { immediate: false }
);

watch(
  () => props.hotspots,
  () => {
    nextTick(() => {
      renderHotspots();
      requestAnimationFrame(() => renderHotspots());
    });
  },
  { deep: true, immediate: true }
);

onMounted(() => {
  if (props.imageUrl?.trim()) initViewer();
});

onUnmounted(destroyViewer);

/** Lấy góc nhìn hiện tại từ viewer (yaw/pitch/fov theo độ). */
function getCurrentView() {
  const vw = viewer.value;
  if (!vw || typeof vw.view !== "function") return null;
  try {
    const v = vw.view();
    const rad = 180 / Math.PI;
    return {
      yaw:   Math.round(v.yaw()   * rad * 10) / 10,
      pitch: Math.round(v.pitch() * rad * 10) / 10,
      fov:   Math.round(v.fov()   * rad * 10) / 10,
    };
  } catch (_) { return null; }
}

defineExpose({ getCurrentView });
</script>

<style scoped>
.scene-preview-360 {
  position: relative;
}
.scene-preview-360 > div:first-child {
  width: 100%;
  height: 100%;
}
/* Marzipano sets display:none on the hotspot layer; override so hotspots are visible */
.scene-preview-360 :deep(div:has(.marzipano-hotspot)) {
  display: block !important;
  overflow: visible !important;
}
/* Hotspot markers above canvas – BAV theme (navy + vàng) */
.scene-preview-360 :deep(.marzipano-hotspot) {
  position: relative;
  z-index: 20;
  pointer-events: none;
  overflow: visible;
}

.scene-preview-360 :deep(.marzipano-hotspot--bav) {
  background: linear-gradient(145deg, rgba(12, 35, 64, 0.95) 0%, rgba(8, 24, 48, 0.98) 100%);
  color: #e5c65c;
  border: 2px solid rgba(201, 162, 39, 0.6);
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.35), 0 0 0 0 rgba(201, 162, 39, 0.35);
  transition: box-shadow 0.25s ease;
}

.scene-preview-360 :deep(.marzipano-hotspot--bav::before) {
  content: "";
  position: absolute;
  inset: -6px;
  border-radius: 50%;
  border: 2px solid rgba(201, 162, 39, 0.4);
  animation: hotspot-ring 2s ease-out infinite;
  pointer-events: none;
}

@keyframes hotspot-ring {
  0% {
    transform: scale(0.9);
    opacity: 0.7;
  }
  100% {
    transform: scale(1.35);
    opacity: 0;
  }
}

.scene-preview-360 :deep(.marzipano-hotspot__label) {
  white-space: nowrap;
}
</style>
