/**
 * Auth API – backend NestJS: login, signup, refresh, me, logout.
 * Response: { success, message, data } with data = { user, accessToken?, refreshToken? }.
 */
import { apiBase } from "./apiBase.js";

class AuthApi {
  constructor() {
    this.baseEndpoint = "/auth";
  }

  async login(email, password) {
    const res = await apiBase.post(`${this.baseEndpoint}/login`, {
      email,
      password,
    });
    return res?.data ?? res;
  }

  async signup(email, password, displayName) {
    const res = await apiBase.post(`${this.baseEndpoint}/signup`, {
      email,
      password,
      displayName,
    });
    return res?.data ?? res;
  }

  async logout(refreshToken) {
    await apiBase.post(`${this.baseEndpoint}/logout`, { refreshToken });
  }

  async getProfile() {
    const res = await apiBase.get(`${this.baseEndpoint}/me`);
    return res?.data ?? res;
  }

  async refreshToken(refreshToken) {
    const res = await apiBase.post(`${this.baseEndpoint}/refresh`, {
      refreshToken,
    });
    return res?.data ?? res;
  }

  async verifyEmail(token) {
    const res = await apiBase.get(`${this.baseEndpoint}/verify-email`, {
      token,
    });
    return res?.data ?? res;
  }

  getGoogleAuthUrl() {
    const base =
      typeof import.meta !== "undefined" && import.meta.env?.VITE_API_BASE
        ? import.meta.env.VITE_API_BASE
        : "http://localhost:3000";
    const apiPath = base.endsWith("/api")
      ? base
      : base.replace(/\/?$/, "") + "/api";
    return `${apiPath}/auth/google`;
  }
}

export const authApi = new AuthApi();
export default authApi;
