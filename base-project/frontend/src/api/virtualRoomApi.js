/**
 * Virtual Room API – backend Phase 01/02: rooms, scenes, hotspots, resources.
 * Response: { success, message, data }.
 */
import { apiBase } from "./apiBase.js";

const PREFIX = "/virtual-rooms";

export const virtualRoomApi = {
  async getRooms() {
    const res = await apiBase.get(PREFIX);
    const raw = res?.data ?? res;
    const list = raw?.items ?? (Array.isArray(raw) ? raw : []);
    return Array.isArray(list) ? list : [];
  },

  /** Admin: tất cả phòng + firstScene (id, name) để dropdown "Scene đích" = chọn phòng. */
  async getRoomsForAdmin() {
    const res = await apiBase.get(`${PREFIX}/admin/list`);
    const raw = res?.data ?? res;
    const list = raw?.items ?? (Array.isArray(raw) ? raw : []);
    return Array.isArray(list) ? list : [];
  },

  async getRoomById(id) {
    const res = await apiBase.get(`${PREFIX}/${id}`);
    const raw = res?.data ?? res ?? null;
    if (!raw) return null;
    const scenes = Array.isArray(raw.scenes)
      ? raw.scenes
      : raw.scenes
        ? [raw.scenes]
        : [];
    return { ...raw, scenes };
  },

  async createRoom(body) {
    const res = await apiBase.post(PREFIX, body);
    const created = res?.data ?? res ?? null;
    if (!created?.id) throw new Error("Server did not return room id.");
    return created;
  },

  async updateRoom(id, body) {
    const res = await apiBase.put(`${PREFIX}/${id}`, body);
    return res?.data ?? null;
  },

  async deleteRoom(id) {
    await apiBase.delete(`${PREFIX}/${id}`);
  },

  async createScene(body) {
    const res = await apiBase.post(`${PREFIX}/scenes`, body);
    const created = res?.data ?? res ?? null;
    if (!created?.id) throw new Error("Server did not return scene id.");
    return created;
  },

  async updateScene(sceneId, body) {
    const res = await apiBase.put(`${PREFIX}/scenes/${sceneId}`, body);
    return res?.data ?? null;
  },

  async deleteScene(sceneId) {
    await apiBase.delete(`${PREFIX}/scenes/${sceneId}`);
  },

  async createHotspot(sceneId, body) {
    const res = await apiBase.post(
      `${PREFIX}/scenes/${sceneId}/hotspots`,
      body,
    );
    return res?.data ?? null;
  },

  async updateHotspot(sceneId, hotspotId, body) {
    const res = await apiBase.put(
      `${PREFIX}/scenes/${sceneId}/hotspots/${hotspotId}`,
      body,
    );
    return res?.data ?? null;
  },

  async deleteHotspot(sceneId, hotspotId) {
    await apiBase.delete(`${PREFIX}/scenes/${sceneId}/hotspots/${hotspotId}`);
  },

  /**
   * List resources with pagination (admin; for hotspot resource dropdown).
   * @param {{ page?: number, limit?: number }} params
   * @returns {Promise<{ items: Array<{ id, type, url, title, description }>, total: number }>}
   */
  async getResources(params = {}) {
    const page = params.page ?? 1;
    const limit = params.limit ?? 10;
    const res = await apiBase.get(`${PREFIX}/admin/resources`, { page, limit });
    const data = res?.data;
    const meta = res?.meta ?? {};
    if (Array.isArray(data)) {
      const total = meta.total != null ? Number(meta.total) : data.length;
      return { items: data, total };
    }
    const raw = data ?? res ?? { items: [], total: 0 };
    return {
      items: Array.isArray(raw.items) ? raw.items : [],
      total: Number(raw.total) ?? Number(meta.total) ?? 0,
    };
  },

  async createResource(body) {
    const res = await apiBase.post(`${PREFIX}/resources`, body);
    return res?.data ?? null;
  },

  async updateResource(resourceId, body) {
    const res = await apiBase.put(`${PREFIX}/resources/${resourceId}`, body);
    return res?.data ?? null;
  },

  async deleteResource(resourceId) {
    await apiBase.delete(`${PREFIX}/resources/${resourceId}`);
  },

  /** Admin: danh sách file trong thư mục upload (server). */
  async listUploadFiles() {
    const res = await apiBase.get(`${PREFIX}/admin/upload-files`);
    const raw = res ?? {};
    const data = raw?.data;
    const items = Array.isArray(data)
      ? data
      : Array.isArray(data?.items)
        ? data.items
        : Array.isArray(raw?.items)
          ? raw.items
          : [];
    return { items };
  },

  /**
   * Upload a file (image or video) for scene/resource. File is stored in project (e.g. frontend/public/uploads).
   * Returns { path } e.g. "/uploads/xxx.jpg" to use as imageUrl or resource URL.
   */
  async uploadFile(file) {
    if (!file || !(file instanceof File)) {
      throw new Error("Please select a file to upload.");
    }
    const baseURL =
      (typeof import.meta !== "undefined" && import.meta.env?.VITE_API_BASE) ||
      "http://localhost:3000";
    const apiBaseURL = baseURL.endsWith("/api")
      ? baseURL
      : baseURL.endsWith("/")
        ? `${baseURL}api`
        : `${baseURL}/api`;
    const token =
      typeof localStorage !== "undefined"
        ? localStorage.getItem("token")
        : null;
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch(`${apiBaseURL}${PREFIX}/upload`, {
      method: "POST",
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: formData,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err?.message || `Upload failed: ${res.status}`);
    }
    const data = await res.json();
    const path = data?.data?.path ?? data?.path;
    if (!path) throw new Error("Server did not return file path.");
    return path;
  },
};

export default virtualRoomApi;
