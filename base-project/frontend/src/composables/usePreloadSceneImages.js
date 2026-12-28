/**
 * Tải trước ảnh và dữ liệu cho tour 360°.
 *
 * Mỗi scene có tối đa 3 lớp ảnh:
 * - preview (~50 KB): hiện ngay khi chuyển điểm
 * - 4K (~0,5-1 MB): lớp nét đầu tiên, được tải trước cho các điểm lân cận
 * - 8K (~1,5-3 MB): chỉ tải cho điểm đang xem
 * Bản 4K/8K do backend tạo (scene.imageVariants). Nếu chưa có thì dùng ảnh gốc, và không
 * tải trước ảnh gốc vì mỗi ảnh nặng tới 26 MB.
 */
import { virtualRoomApi } from "@/api/virtualRoomApi.js";
import { getAssetUrl } from "@/api/apiBase.js";

const IDLE_TIMEOUT_MS = 2000;
const ROOM_CACHE_TTL_MS = 5 * 60 * 1000;
const PRELOAD_VARIANT_WIDTH = 4096;

/** Gọi callback khi browser rảnh (requestIdleCallback hoặc setTimeout fallback). */
export function scheduleWhenIdle(callback) {
  if (typeof requestIdleCallback !== "undefined") {
    requestIdleCallback(callback, { timeout: IDLE_TIMEOUT_MS });
  } else {
    setTimeout(callback, IDLE_TIMEOUT_MS);
  }
}

/** Mạng yếu hoặc bật tiết kiệm dữ liệu: chỉ tải những gì đang cần xem. */
export function isConstrainedNetwork() {
  const c = typeof navigator !== "undefined" ? navigator.connection : null;
  return !!c && (c.saveData || /(^|-)[23]g$/.test(c.effectiveType || ""));
}

/** url -> Promise<boolean> (true nếu tải được). Mỗi ảnh chỉ tải một lần. */
const imageCache = new Map();
const failedImages = new Set();

function preloadImage(url, priority = "low") {
  if (!url) return Promise.resolve(false);
  if (!imageCache.has(url)) {
    imageCache.set(
      url,
      new Promise((resolve) => {
        const img = new Image();
        // Phải giống cách Marzipano tải ảnh thì trình duyệt mới dùng lại cache
        img.crossOrigin = "anonymous";
        img.fetchPriority = priority;
        img.onload = () => resolve(true);
        img.onerror = () => {
          failedImages.add(url);
          resolve(false);
        };
        img.src = url;
      })
    );
  }
  return imageCache.get(url);
}

/** Từ imageUrl gốc suy ra URL preview (xxx-preview.webp) do backend tạo khi upload. */
export function getPreviewUrl(imageUrl) {
  if (!imageUrl || typeof imageUrl !== "string" || !imageUrl.includes("/uploads/")) return null;
  return imageUrl.replace(/\.(jpe?g|png|gif|webp)$/i, "-preview.webp");
}

/** URL preview đầy đủ của scene, hoặc null nếu không có / đã biết là lỗi. */
export function getScenePreviewUrl(scene, getAssetUrlFn = getAssetUrl) {
  const path = getPreviewUrl(scene?.imageUrl);
  const url = path && path !== scene.imageUrl ? getAssetUrlFn(path) : null;
  return url && !failedImages.has(url) ? url : null;
}

/** Đợi preview tải xong (tối đa timeoutMs) để chuyển cảnh không bị màn hình đen. */
export function waitForScenePreview(scene, timeoutMs, getAssetUrlFn = getAssetUrl) {
  const url = getScenePreviewUrl(scene, getAssetUrlFn);
  if (!url) return Promise.resolve();
  return Promise.race([
    preloadImage(url, "high"),
    new Promise((resolve) => setTimeout(resolve, timeoutMs)),
  ]);
}

function preloadSceneSharp(scene, getAssetUrlFn) {
  const variant = scene?.imageVariants?.find((v) => v.width === PRELOAD_VARIANT_WIDTH);
  return variant ? preloadImage(getAssetUrlFn(variant.url)) : Promise.resolve(false);
}

const roomCache = new Map();

/** Lấy dữ liệu phòng, dùng lại kết quả đã tải trước trong 5 phút. */
export function getRoomCached(roomId) {
  const key = String(roomId);
  const hit = roomCache.get(key);
  if (hit && Date.now() - hit.at < ROOM_CACHE_TTL_MS) return hit.promise;
  const promise = virtualRoomApi.getRoomById(key);
  roomCache.set(key, { at: Date.now(), promise });
  promise.catch(() => {
    if (roomCache.get(key)?.promise === promise) roomCache.delete(key);
  });
  return promise;
}

/** Trang chủ: tải trước dữ liệu phòng và scene đầu tiên. Không ném lỗi. */
export async function preloadFirstScene(roomId, getAssetUrlFn = getAssetUrl) {
  if (roomId == null || roomId === "") return;
  try {
    const room = await getRoomCached(roomId);
    const first = room?.scenes?.[0];
    if (!first) return;
    await waitForScenePreview(first, IDLE_TIMEOUT_MS, getAssetUrlFn);
    if (!isConstrainedNetwork()) await preloadSceneSharp(first, getAssetUrlFn);
  } catch {
    // Preload là tối ưu, không báo lỗi
  }
}

/** Các scene có thể đi tới từ scene hiện tại: đích của hotspot (kể cả ở phòng khác), rồi scene kế tiếp. */
function getNeighborScenes(room, index) {
  const scenes = room?.scenes ?? [];
  const list = (scenes[index]?.hotspots ?? []).map((h) => h.targetScene);
  list.push(scenes[index + 1]);
  const seen = new Set([scenes[index]?.imageUrl]);
  return list.filter((s) => {
    if (!s?.imageUrl || seen.has(s.imageUrl)) return false;
    seen.add(s.imageUrl);
    return true;
  });
}

/** Tải trước preview + dữ liệu phòng của các điểm lân cận (rất nhẹ, gọi ngay khi vào điểm). */
export function preloadNeighborPreviews(room, index, getAssetUrlFn = getAssetUrl) {
  for (const scene of getNeighborScenes(room, index)) {
    preloadImage(getScenePreviewUrl(scene, getAssetUrlFn));
    if (scene.virtualRoomId && scene.virtualRoomId !== room.id) {
      getRoomCached(scene.virtualRoomId).catch(() => {});
    }
  }
}

/**
 * Tải trước bản 4K của các điểm lân cận, lần lượt từng ảnh.
 * Gọi sau khi điểm hiện tại đã nét để không tranh băng thông.
 * @param {function(): boolean} isActive - trả về false khi người xem đã sang điểm khác
 */
export async function preloadNeighborImages(room, index, isActive, getAssetUrlFn = getAssetUrl) {
  if (isConstrainedNetwork()) return;
  for (const scene of getNeighborScenes(room, index)) {
    if (!isActive()) return;
    await preloadSceneSharp(scene, getAssetUrlFn);
  }
}
