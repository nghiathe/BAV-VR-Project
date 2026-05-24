/**
 * Centralized API base for backend (NestJS). Contract: { success, message, data? }.
 * Base URL from VITE_API_BASE; 401 → clear token and redirect to /login.
 */
class ApiBase {
  constructor(baseURL = "") {
    const envBaseURL =
      baseURL ||
      (typeof import.meta !== "undefined" && import.meta.env?.VITE_API_BASE) ||
      "http://localhost:3000";
    this.baseURL = envBaseURL.endsWith("/api")
      ? envBaseURL
      : envBaseURL.endsWith("/")
        ? `${envBaseURL}api`
        : `${envBaseURL}/api`;
    this.defaultHeaders = { "Content-Type": "application/json" };
  }

  getAuthHeader() {
    if (typeof localStorage === "undefined") return null;
    const token = localStorage.getItem("token");
    return token ? `Bearer ${token}` : null;
  }

  getHeaders(customHeaders = {}) {
    const authHeader = this.getAuthHeader();
    return {
      ...this.defaultHeaders,
      ...(authHeader && { Authorization: authHeader }),
      ...customHeaders,
    };
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = { ...options, headers: this.getHeaders(options.headers) };

    try {
      const response = await fetch(url, config);
      if (!response.ok) await this.handleErrorResponse(response, url);

      if (options.responseType === "blob") return await response.blob();
      if (options.responseType === "json") {
        const text = await response.text();
        if (!text) return null;
        try {
          return JSON.parse(text);
        } catch (e) {
          console.error("JSON parse error:", e);
          throw new Error(
            "Server returned invalid data. Please try again later.",
          );
        }
      }

      const text = await response.text();
      if (!text) return null;
      try {
        return JSON.parse(text);
      } catch (e) {
        console.error("JSON parse error:", e);
        throw new Error(
          "Server returned invalid data. Please try again later.",
        );
      }
    } catch (error) {
      console.error(`API request failed [${endpoint}]:`, error);
      const msg = error?.message ?? "";
      const isNetworkError =
        error?.name === "TypeError" ||
        msg.includes("Failed to fetch") ||
        msg.includes("ERR_CONNECTION_REFUSED") ||
        msg.includes("ERR_CONNECTION_RESET") ||
        msg.toLowerCase().includes("connection reset");
      if (isNetworkError) {
        const friendly = new Error(
          "Cannot connect to server. Check backend is running at " +
            this.baseURL.replace("/api", "") +
            ".",
        );
        friendly.cause = error;
        throw friendly;
      }
      throw error;
    }
  }

  async handleErrorResponse(response, requestUrl = "") {
    let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
    try {
      const errorData = await response.json();
      errorMessage = errorData.message || errorMessage;
      if (Array.isArray(errorMessage)) errorMessage = errorMessage[0];
    } catch (_) {}

    const isLoginRequest = String(requestUrl || "").includes("/auth/login");
    switch (response.status) {
      case 401:
        if (isLoginRequest) {
          errorMessage = "Invalid email or password.";
        } else {
          errorMessage = "Authentication required. Please login again.";
          this.handleAuthError();
        }
        break;
      case 403:
        errorMessage = "You don't have permission to perform this action.";
        break;
      case 404:
        errorMessage = "The requested resource was not found.";
        break;
      case 422:
        errorMessage = "Please check your input data and try again.";
        break;
      case 429:
        errorMessage = "Too many requests. Please try again later.";
        break;
      default:
        if (response.status >= 500)
          errorMessage = "Server error. Please try again later.";
    }

    const error = new Error(errorMessage);
    error.status = response.status;
    throw error;
  }

  handleAuthError() {
    if (typeof window === "undefined") return;
    if (window.__authRedirecting) return;
    window.__authRedirecting = true;
    try {
      localStorage.removeItem("token");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("user");
    } catch (_) {}
    console.warn("Session expired. Redirecting to login.");
    setTimeout(() => {
      window.location.href = "/login";
    }, 500);
  }

  async get(endpoint, params = {}, options = {}) {
    const queryString = new URLSearchParams(params).toString();
    const url = queryString ? `${endpoint}?${queryString}` : endpoint;
    return this.request(url, { method: "GET", ...options });
  }

  async post(endpoint, data = {}) {
    return this.request(endpoint, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async put(endpoint, data = {}) {
    return this.request(endpoint, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async patch(endpoint, data = {}) {
    return this.request(endpoint, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  }

  async delete(endpoint) {
    return this.request(endpoint, { method: "DELETE" });
  }
}

/**
 * Base URL of the backend server (no /api). Use for /uploads/... assets.
 */
export function getAssetBaseUrl() {
  const base =
    (typeof import.meta !== "undefined" && import.meta.env?.VITE_API_BASE) ||
    "http://localhost:3000";
  return base.endsWith("/api")
    ? base.slice(0, -4)
    : base.endsWith("/")
      ? base.slice(0, -1)
      : base;
}

/**
 * Resolve path (e.g. /uploads/xxx.jpg) to full URL for assets served by backend.
 */
export function getAssetUrl(path) {
  if (!path || typeof path !== "string") return path;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  const base = getAssetBaseUrl();
  return path.startsWith("/") ? `${base}${path}` : `${base}/${path}`;
}

export const apiBase = new ApiBase();
export default apiBase;
