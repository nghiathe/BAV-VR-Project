/**
 * Posts API – backend NestJS /api/posts (CRUD).
 * Response: { success, message, data }.
 */
import { apiBase } from "./apiBase.js";

class PostsApi {
  constructor() {
    this.baseEndpoint = "/posts";
  }

  async getList(params = {}) {
    const res = await apiBase.get(this.baseEndpoint, params);
    return res?.data ?? res?.items ?? res;
  }

  async getById(id) {
    const res = await apiBase.get(`${this.baseEndpoint}/${id}`);
    return res?.data ?? res;
  }

  async create(data) {
    const res = await apiBase.post(this.baseEndpoint, data);
    return res?.data ?? res;
  }

  async update(id, data) {
    const res = await apiBase.put(`${this.baseEndpoint}/${id}`, data);
    return res?.data ?? res;
  }

  async delete(id) {
    const res = await apiBase.delete(`${this.baseEndpoint}/${id}`);
    return res?.data ?? res;
  }
}

export const postsApi = new PostsApi();
export default postsApi;
