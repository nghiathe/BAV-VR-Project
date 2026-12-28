/**
 * Composable: Marzipano viewer + scenes + hotspots từ dữ liệu API (Virtual Room).
 * Chuẩn hóa loadScene và hotspot: dùng room từ virtualRoomApi, scene.imageUrl, hotspot xPercent/yPercent hoặc yaw/pitch, targetScene, resource.
 */
import { ref, shallowRef, watch, nextTick, onUnmounted, unref } from "vue";
import { getAssetUrl } from "@/api/apiBase.js";
import { useTooltipStore } from "@/store/tooltipStore.js";
import {
  getRoomCached,
  getScenePreviewUrl,
  isConstrainedNetwork,
  preloadNeighborImages,
  preloadNeighborPreviews,
  waitForScenePreview,
} from "@/composables/usePreloadSceneImages.js";

const GEOMETRY_WIDTH = 8000;
const PREVIEW_WIDTH = 1024;
const TRANSITION_MS = 500;
/** Thời gian tối đa giữ điểm cũ để đợi preview của điểm mới. */
const PREVIEW_WAIT_MS = 1500;
const MAX_FRAMES = 60;

/** Chuyển xPercent/yPercent (0–100) sang yaw/pitch (radian). */
export function percentToYawPitch(xPercent, yPercent) {
  const x = Number(xPercent);
  const y = Number(yPercent);
  if (Number.isNaN(x) || Number.isNaN(y)) return { yaw: 0, pitch: 0 };
  const yaw = (x / 100) * 2 * Math.PI - Math.PI;
  const pitch = (0.5 - y / 100) * Math.PI;
  return { yaw, pitch };
}

/** Hướng mũi tên: up, down, left, right → fa-arrow-*. Mặc định up. */
function getArrowIconClass(arrowDirection) {
  const d = (arrowDirection || "up").toLowerCase();
  if (["down", "left", "right"].includes(d)) return `fas fa-arrow-${d}`;
  return "fas fa-arrow-up";
}

/** Icon: SCENE = mũi tên (theo arrowDirection), RESOURCE_GRID = chữ i thông tin. */
function getHotspotIconHtml(actionType, arrowDirection) {
  const isScene = actionType === "SCENE";
  const iconClass = isScene ? getArrowIconClass(arrowDirection) : "fas fa-info-circle";
  return `<i class="${iconClass}" style="font-size:1.1rem;"></i>`;
}

/** Tạo DOM element cho hotspot (Marzipano; BAV theme navy + gold, có hiệu ứng). */
function createHotspotElement(hotspotData, onClick) {
  const actionType = hotspotData.actionType || "SCENE";
  const arrowDirection = hotspotData.arrowDirection || "up";
  const el = document.createElement("button");
  el.type = "button";
  el.className = "marzipano-hotspot marzipano-hotspot--bav";
  el.style.cssText =
    "width:44px;height:44px;display:flex;align-items:center;justify-content:center;border-radius:9999px;cursor:pointer;pointer-events:auto;flex-shrink:0;border:none;";
  el.setAttribute("aria-label", hotspotData.label || "Hotspot");
  el.innerHTML = getHotspotIconHtml(actionType, arrowDirection);
  el.addEventListener("click", (e) => {
    e.stopPropagation();
    onClick(hotspotData);
  });
  return el;
}

/** Đợi container có kích thước > 0 rồi gọi fn. */
function whenContainerReady(containerEl, viewerInstance, fn, maxFrames = MAX_FRAMES) {
  let frame = 0;
  function check() {
    if (!containerEl || !viewerInstance) return;
    const w = containerEl.clientWidth || containerEl.offsetWidth || 0;
    const h = containerEl.clientHeight || containerEl.offsetHeight || 0;
    if (w > 0 && h > 0) {
      fn();
      return;
    }
    frame += 1;
    if (frame < maxFrames) requestAnimationFrame(check);
  }
  requestAnimationFrame(check);
}

/**
 * @param {Ref<HTMLElement|null>} containerRef - Ref tới div chứa viewer
 * @param {Object} options
 * @param {string} [options.roomId] - ID phòng để fetch (khi không dùng initialRoom)
 * @param {Object} [options.initialRoom] - Room có sẵn (scenes, hotspots) thay vì fetch
 * @param {function(string): string} [options.getAssetUrl] - Hàm resolve URL ảnh (mặc định getAssetUrl từ apiBase)
 * @param {function(Object)} [options.onResourceOpen] - Callback khi click hotspot có resource
 * @param {function(string)} [options.onNavigateToRoom] - Callback khi click hotspot chuyển sang phòng khác (roomId)
 */
export function useMarzipano(containerRef, options = {}) {
  const tooltipStore = useTooltipStore();
  const {
    roomId: roomIdOption,
    initialRoom: initialRoomOption,
    getAssetUrl: getAssetUrlOption = getAssetUrl,
    onResourceOpen,
    onNavigateToRoom,
  } = options;

  const room = ref(null);
  const loading = ref(true);
  const loadError = ref(null);
  /** True khi điểm đang xem chưa có ảnh nét. Dùng để hiển thị "Đang tải ảnh 360°". */
  const panoramaLoadingHint = ref(false);
  const currentSceneIndex = ref(0);
  /** shallowRef: Marzipano so sánh scene theo tham chiếu nên không được bọc reactive. */
  const marzipanoScenes = shallowRef([]);
  /** Stack of scene indices for "Back to previous" (push when navigating via hotspot SCENE). */
  const sceneStack = ref([]);

  const PANORAMA_HINT_DURATION_MS = 20000;

  let viewer = null;
  let panoramaHintTimer = null;
  let loadToken = 0;
  let Marzipano = null;
  let resizeObserver = null;

  function hidePanoramaHint() {
    clearTimeout(panoramaHintTimer);
    panoramaHintTimer = null;
    panoramaLoadingHint.value = false;
  }

  function showPanoramaHint() {
    clearTimeout(panoramaHintTimer);
    panoramaLoadingHint.value = true;
    // Chặn trên: ảnh lỗi thì thông báo cũng không treo mãi
    panoramaHintTimer = setTimeout(hidePanoramaHint, PANORAMA_HINT_DURATION_MS);
  }

  /** Các lớp ảnh của scene từ nhẹ đến nét: preview -> 4K -> 8K (hoặc ảnh gốc nếu chưa có bản tối ưu). */
  function getImageLevels(sceneData) {
    const levels = [];
    const previewUrl = getScenePreviewUrl(sceneData, getAssetUrlOption);
    if (previewUrl) levels.push({ width: PREVIEW_WIDTH, url: previewUrl });

    const variants = sceneData.imageVariants ?? [];
    if (!variants.length) {
      levels.push({ width: GEOMETRY_WIDTH, url: getAssetUrlOption(sceneData.imageUrl || "") });
      return levels;
    }
    const lowEnd = isConstrainedNetwork() || (navigator.deviceMemory ?? 8) <= 2;
    const maxWidth = lowEnd ? variants[0].width : viewer.stage().maxTextureSize();
    const usable = variants.filter((v) => v.width <= maxWidth);
    for (const v of usable.length ? usable : variants.slice(0, 1)) {
      levels.push({ width: v.width, url: getAssetUrlOption(v.url) });
    }
    return levels;
  }

  /** Nâng dần độ nét: lớp hiện tại tải xong mới tải lớp kế tiếp. */
  function loadProgressively(scene, levelCount, sceneData) {
    const layer = scene.layer();
    const hasPreview = levelCount > 1 && !!getScenePreviewUrl(sceneData, getAssetUrlOption);
    const firstSharp = hasPreview ? 1 : 0;
    let level = firstSharp;
    layer.setFixedLevel(level);

    const onRender = (stable) => {
      if (!stable) return;
      layer.removeEventListener("renderComplete", onRender);
      // Ra khỏi vòng render của Marzipano rồi mới đổi lớp
      setTimeout(() => {
        if (!viewer || !viewer.listScenes().includes(scene)) return;
        const isCurrent = viewer.scene() === scene;
        if (level === firstSharp && isCurrent) hidePanoramaHint();
        if (level < levelCount - 1) {
          level += 1;
          layer.setFixedLevel(level);
          layer.addEventListener("renderComplete", onRender);
        } else if (isCurrent) {
          const currentRoom = room.value;
          const index = currentRoom.scenes.indexOf(sceneData);
          preloadNeighborImages(
            currentRoom,
            index,
            () => !!viewer && viewer.scene() === scene,
            getAssetUrlOption
          );
        }
      }, 0);
    };
    layer.addEventListener("renderComplete", onRender);
  }

  /** Tạo một Marzipano scene tại index (dùng cho lazy load: chỉ tạo khi chuyển tới scene đó). */
  function createSceneAtIndex(index) {
    if (!Marzipano || !viewer || !room.value?.scenes?.length) return null;
    const sceneData = room.value.scenes[index];
    if (!sceneData) return null;
    const ImageUrlSource = Marzipano.ImageUrlSource;
    const EquirectGeometry = Marzipano.EquirectGeometry;
    const RectilinearView = Marzipano.RectilinearView;
    const limiter = RectilinearView.limit.traditional(GEOMETRY_WIDTH, Math.PI / 2);
    const levels = getImageLevels(sceneData);
    const source = new ImageUrlSource((tile) => ({ url: levels[tile.z].url }));
    const geometry = new EquirectGeometry(levels.map(({ width }) => ({ width })));
    const deg = Math.PI / 180;
    const initialYaw   = (sceneData.initialYaw   ?? 0)  * deg;
    const initialPitch = (sceneData.initialPitch  ?? 0)  * deg;
    const initialFov   = (sceneData.initialFov    ?? 60) * deg;
    const view = new RectilinearView({ yaw: initialYaw, pitch: initialPitch, fov: initialFov }, limiter);
    const scene = viewer.createScene({
      source,
      geometry,
      view,
      pinFirstLevel: true,
    });
    loadProgressively(scene, levels.length, sceneData);
    const container = scene.hotspotContainer();
    const hotspots = sceneData.hotspots || [];
    for (const h of hotspots) {
      let yaw, pitch;
      if (h.xPercent != null && h.yPercent != null && Number.isFinite(Number(h.xPercent)) && Number.isFinite(Number(h.yPercent))) {
        const converted = percentToYawPitch(h.xPercent, h.yPercent);
        yaw = converted.yaw;
        pitch = converted.pitch;
      } else {
        yaw = typeof h.yaw === "number" ? h.yaw : Number(h.yaw);
        pitch = typeof h.pitch === "number" ? h.pitch : Number(h.pitch);
        if (!Number.isFinite(yaw) || !Number.isFinite(pitch)) {
          yaw = 0;
          pitch = 0;
        }
      }
      const actionType = h.actionType || "SCENE";
      const hotspotPayload = { ...h, actionType, resource: h.resource, targetScene: h.targetScene };
      const hotspotEl = createHotspotElement(hotspotPayload, (payload) => {
        tooltipStore.hideTooltip();
        if (actionType === "RESOURCE_GRID" && payload.resource && typeof onResourceOpen === "function") {
          onResourceOpen(payload.resource);
          return;
        }
        if ((actionType === "SCENE" || !payload.resource) && payload.targetScene?.id) {
          if (room.value?.scenes?.length) {
            const idx = room.value.scenes.findIndex((s) => s.id === payload.targetScene.id);
            if (idx >= 0) {
              switchToScene(idx, { pushToStack: true });
              return;
            }
          }
          if (payload.targetScene.virtualRoomId && typeof onNavigateToRoom === "function") {
            onNavigateToRoom(payload.targetScene.virtualRoomId);
            return;
          }
        }
        if (payload.resource && typeof onResourceOpen === "function") {
          onResourceOpen(payload.resource);
        }
      });
      const tooltipText = h.label || h.title || "Hotspot";
      hotspotEl.addEventListener("mouseenter", (e) => tooltipStore.showTooltip(e, tooltipText));
      hotspotEl.addEventListener("mousemove", tooltipStore.updateTooltipPosition);
      hotspotEl.addEventListener("mouseleave", tooltipStore.hideTooltip);
      container.createHotspot(hotspotEl, { yaw, pitch }, {
        perspective: { extraTransforms: "translate(-50%, -50%)" },
      });
    }
    return scene;
  }

  /** Smooth pan camera đến yaw/pitch cho scene đang hiển thị. */
  function lookAtPosition(yaw, pitch, duration = 700) {
    if (!viewer) return;
    const scene = viewer.scene();
    if (!scene) return;
    const view = scene.view();
    if (!view) return;
    const startTime = performance.now();
    const p0 = view.parameters();
    const y0 = p0.yaw ?? 0;
    const p0val = p0.pitch ?? 0;
    const fov0 = p0.fov;
    // Lấy đường ngắn nhất quanh vòng tròn (yaw wrap-around)
    let dy = yaw - y0;
    if (dy > Math.PI) dy -= 2 * Math.PI;
    if (dy < -Math.PI) dy += 2 * Math.PI;
    function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
    function step(now) {
      if (!viewer) return;
      const t = Math.min((now - startTime) / duration, 1);
      const e = easeOut(t);
      const params = { yaw: y0 + dy * e, pitch: p0val + (pitch - p0val) * e };
      if (fov0 != null) params.fov = fov0;
      view.setParameters(params);
      viewer.renderLoop().renderOnNextFrame();
      if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function switchToScene(index, options = {}) {
    const list = marzipanoScenes.value;
    if (index < 0 || index >= list.length || !viewer) return;
    tooltipStore.hideTooltip();
    if (options.pushToStack === true) {
      const cur = currentSceneIndex.value;
      if (cur !== index) sceneStack.value = [...sceneStack.value, cur];
    }
    let scene = list[index];
    if (scene == null) {
      scene = createSceneAtIndex(index);
      if (scene) {
        const nextList = [...list];
        nextList[index] = scene;
        marzipanoScenes.value = nextList;
      }
    }
    if (scene) {
      viewer.switchScene(scene, { transitionDuration: TRANSITION_MS });
      currentSceneIndex.value = index;
      if (room.value) preloadNeighborPreviews(room.value, index, getAssetUrlOption);
    }
  }

  function goBack() {
    if (sceneStack.value.length === 0) return;
    const prev = sceneStack.value[sceneStack.value.length - 1];
    sceneStack.value = sceneStack.value.slice(0, -1);
    switchToScene(prev);
  }

  function goToHall() {
    sceneStack.value = [];
    switchToScene(0);
  }

  function initViewer() {
    if (!containerRef?.value || !room.value?.scenes?.length) return;
    if (!Marzipano || !viewer) return;

    tooltipStore.hideTooltip();
    showPanoramaHint();
    // Giữ scene cũ trên màn hình cho tới khi chuyển cảnh xong rồi mới huỷ
    const oldScenes = viewer.listScenes();
    const destroyOldScenes = () => {
      if (!viewer) return;
      for (const s of oldScenes) {
        if (viewer.listScenes().includes(s)) viewer.destroyScene(s);
      }
    };

    const scenes = room.value.scenes;
    const sceneList = Array.from({ length: scenes.length }, () => null);
    const scene0 = createSceneAtIndex(0);
    if (scene0) {
      sceneList[0] = scene0;
      scene0.switchTo({ transitionDuration: oldScenes.length ? TRANSITION_MS : 0 }, destroyOldScenes);
    }
    marzipanoScenes.value = sceneList;
    currentSceneIndex.value = 0;
    sceneStack.value = [];
    preloadNeighborPreviews(room.value, 0, getAssetUrlOption);
  }

  async function load() {
    const token = ++loadToken;
    const initialRoom = unref(initialRoomOption);
    const roomId = unref(roomIdOption);

    if (initialRoom?.scenes?.length) {
      loading.value = false;
      loadError.value = null;
      room.value = initialRoom;
      whenContainerReady(containerRef?.value, viewer, () => {
        initViewer();
        nextTick(() => {
          if (viewer) {
            viewer.updateSize();
            viewer.renderLoop().renderOnNextFrame();
          }
        });
      });
      return;
    }

    if (!roomId) {
      loadError.value = "Invalid room id.";
      loading.value = false;
      room.value = null;
      return;
    }

    // Đang ở một điểm khác: giữ nguyên cảnh cũ, không phủ màn hình chờ
    const switching = !!viewer?.scene() && !!room.value?.scenes?.length;
    if (switching) showPanoramaHint();
    else loading.value = true;
    loadError.value = null;
    try {
      const data = await getRoomCached(roomId);
      if (token !== loadToken) return;
      if (data?.scenes?.length) {
        await waitForScenePreview(data.scenes[0], PREVIEW_WAIT_MS, getAssetUrlOption);
        if (token !== loadToken) return;
      }
      room.value = data;
      if (data?.scenes?.length) {
        await nextTick();
        whenContainerReady(containerRef?.value, viewer, () => {
          initViewer();
          nextTick(() => {
            if (viewer) {
              viewer.updateSize();
              viewer.renderLoop().renderOnNextFrame();
            }
          });
        });
      }
    } catch (e) {
      if (token !== loadToken) return;
      hidePanoramaHint();
      loadError.value = e?.message || "Failed to load room.";
      room.value = null;
    } finally {
      if (token === loadToken) loading.value = false;
    }
  }

  async function initializeMarzipano() {
    if (!containerRef?.value) return;

    Marzipano = (await import("marzipano")).default || (await import("marzipano"));
    viewer = new Marzipano.Viewer(containerRef.value);

    if (typeof ResizeObserver !== "undefined" && containerRef.value) {
      resizeObserver = new ResizeObserver(() => {
        if (viewer) viewer.updateSize();
      });
      resizeObserver.observe(containerRef.value);
    }

    await load();
  }

  function setRoomAndReinit(newRoom) {
    if (!newRoom?.scenes?.length) return;
    tooltipStore.hideTooltip();
    room.value = newRoom;
    nextTick(() => {
      if (viewer) {
        viewer.destroyAllScenes();
        marzipanoScenes.value = [];
      }
      whenContainerReady(containerRef?.value, viewer, () => {
        initViewer();
        nextTick(() => {
          if (viewer) {
            viewer.updateSize();
            viewer.renderLoop().renderOnNextFrame();
          }
        });
      });
    });
  }

  watch(
    () => [unref(roomIdOption), unref(initialRoomOption)],
    () => {
      if (viewer && containerRef?.value) load();
    },
    { deep: true }
  );

  onUnmounted(() => {
    loadToken += 1;
    hidePanoramaHint();
    if (resizeObserver && containerRef?.value) {
      resizeObserver.disconnect();
      resizeObserver = null;
    }
    if (viewer) {
      viewer.destroy();
      viewer = null;
    }
    marzipanoScenes.value = [];
  });

  return {
    room,
    loading,
    loadError,
    panoramaLoadingHint,
    currentSceneIndex,
    marzipanoScenes,
    sceneStack,
    switchToScene,
    goBack,
    goToHall,
    lookAtPosition,
    initializeMarzipano,
    setRoomAndReinit,
    load,
  };
}
