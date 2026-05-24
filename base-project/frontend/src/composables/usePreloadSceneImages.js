/**
 * Preload ảnh scene 360° theo chiến lược:
 * - Homepage: chỉ preload scene đầu tiên (full) + preview các scene còn lại, chạy khi browser rảnh.
 * - Trong viewer: sau khi scene hiện tại ổn định, preload scene kế tiếp có xác suất cao.
 */
import { virtualRoomApi } from "@/api/virtualRoomApi.js";
import { getAssetUrl } from "@/api/apiBase.js";

const IDLE_TIMEOUT_MS = 2000;

/** Gọi callback khi browser rảnh (requestIdleCallback hoặc setTimeout fallback). */
export function scheduleWhenIdle(callback) {
  if (typeof requestIdleCallback !== "undefined") {
    requestIdleCallback(callback, { timeout: IDLE_TIMEOUT_MS });
  } else {
    setTimeout(callback, IDLE_TIMEOUT_MS);
  }
}

/** Preload một URL ảnh (browser cache). */
function preloadImage(url) {
  if (!url || typeof url !== "string") return;
  const img = new Image();
  img.src = url;
}

/** Từ imageUrl full (vd /uploads/xxx.webp) suy ra URL preview (xxx-preview.webp) nếu backend có tạo. */
export function getPreviewUrl(imageUrl) {
  if (!imageUrl || typeof imageUrl !== "string") return null;
  if (imageUrl.endsWith(".webp")) {
    return imageUrl.replace(/\.webp$/i, "-preview.webp");
  }
  return null;
}

/**
 * Preload theo chiến lược.
 * @param {string|number} roomId
 * @param {Object} options
 * @param {boolean} [options.firstSceneFull=true] - Preload full ảnh scene đầu tiên
 * @param {boolean} [options.otherScenesPreviewOnly=true] - Preload preview (thumbnail) các scene còn lại
 * @param {boolean} [options.whenIdle=false] - Nếu true, gọi scheduleWhenIdle bên ngoài trước khi gọi hàm này
 * @param {function(string): string} [options.getAssetUrl]
 */
export async function preloadSceneImagesForRoom(roomId, options = {}) {
  const {
    firstSceneFull = true,
    otherScenesPreviewOnly = true,
    getAssetUrl: getAssetUrlFn = getAssetUrl,
  } = options;

  if (roomId == null || roomId === "") return;
  try {
    const room = await virtualRoomApi.getRoomById(roomId);
    if (!room?.scenes?.length) return;

    const scenes = room.scenes;

    if (firstSceneFull && scenes[0]?.imageUrl) {
      const url = getAssetUrlFn(scenes[0].imageUrl);
      preloadImage(url);
    }

    if (otherScenesPreviewOnly && scenes.length > 1) {
      for (let i = 1; i < scenes.length; i++) {
        const scene = scenes[i];
        if (!scene?.imageUrl) continue;
        const previewPath = getPreviewUrl(scene.imageUrl);
        if (previewPath) {
          preloadImage(getAssetUrlFn(previewPath));
        }
      }
    }
  } catch {
    // Preload là tối ưu, không báo lỗi
  }
}

/**
 * Preload full ảnh một scene (dùng trong viewer khi cần preload scene kế tiếp).
 * @param {string} imagePath - path từ scene.imageUrl (vd /uploads/xxx.webp)
 * @param {function(string): string} [getAssetUrlFn]
 */
export function preloadSingleSceneImage(imagePath, getAssetUrlFn = getAssetUrl) {
  if (!imagePath) return;
  const url = getAssetUrlFn(imagePath);
  preloadImage(url);
}

/**
 * Preload scene “kế tiếp” có xác suất cao: scene index+1 và các scene được link từ hotspot của scene hiện tại.
 * Gọi sau khi user đã vào viewer và scene hiện tại ổn định.
 * @param {Object} room - Room đã load (có scenes)
 * @param {number} currentSceneIndex
 * @param {function(string): string} [getAssetUrlFn]
 */
export function preloadNextLikelyScenes(room, currentSceneIndex, getAssetUrlFn = getAssetUrl) {
  if (!room?.scenes?.length) return;

  const scenes = room.scenes;
  const nextIndex = currentSceneIndex + 1;
  if (nextIndex < scenes.length && scenes[nextIndex]?.imageUrl) {
    preloadSingleSceneImage(scenes[nextIndex].imageUrl, getAssetUrlFn);
  }

  const currentScene = scenes[currentSceneIndex];
  const hotspotTargetIds = (currentScene?.hotspots || [])
    .map((h) => h.targetScene?.id)
    .filter(Boolean);
  const uniqueIds = [...new Set(hotspotTargetIds)];
  for (const targetId of uniqueIds) {
    const scene = scenes.find((s) => s.id === targetId);
    if (scene?.imageUrl) {
      preloadSingleSceneImage(scene.imageUrl, getAssetUrlFn);
    }
  }
}
