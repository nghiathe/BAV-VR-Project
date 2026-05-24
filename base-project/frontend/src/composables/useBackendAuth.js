/**
 * Backend (NestJS) auth – login, signup, logout, getProfile.
 * Stores accessToken/refreshToken/user in localStorage; apiBase uses them for requests.
 */
import { ref, computed, onMounted } from "vue";
import { authApi } from "@/api/authApi.js";

const STORAGE_TOKEN = "token";
const STORAGE_REFRESH = "refreshToken";
const STORAGE_USER = "user";

const user = ref(null);
const loading = ref(false);
const error = ref(null);

function persist(data) {
  if (typeof localStorage === "undefined") return;
  if (data.accessToken) localStorage.setItem(STORAGE_TOKEN, data.accessToken);
  if (data.refreshToken)
    localStorage.setItem(STORAGE_REFRESH, data.refreshToken);
  if (data.user) localStorage.setItem(STORAGE_USER, JSON.stringify(data.user));
}

function clearStorage() {
  if (typeof localStorage === "undefined") return;
  localStorage.removeItem(STORAGE_TOKEN);
  localStorage.removeItem(STORAGE_REFRESH);
  localStorage.removeItem(STORAGE_USER);
}

function loadUserFromStorage() {
  if (typeof localStorage === "undefined") return;
  try {
    const raw = localStorage.getItem(STORAGE_USER);
    if (raw) user.value = JSON.parse(raw);
  } catch (_) {
    user.value = null;
  }
}

export const useBackendAuth = () => {
  const signIn = async (email, password) => {
    loading.value = true;
    error.value = null;
    try {
      const data = await authApi.login(email, password);
      if (data?.accessToken) {
        persist({
          accessToken: data.accessToken,
          refreshToken: data.refreshToken ?? null,
          user: data.user ?? null,
        });
        user.value = data.user ?? null;
        return { user: user.value, error: null };
      }
      return { user: null, error: data?.message || "Login failed" };
    } catch (err) {
      const msg =
        err?.status === 401
          ? "Invalid email or password."
          : err?.message || "Login failed";
      error.value = msg;
      return { user: null, error: msg };
    } finally {
      loading.value = false;
    }
  };

  const signUp = async (email, password, displayName = null) => {
    loading.value = true;
    error.value = null;
    try {
      const data = await authApi.signup(email, password, displayName);
      if (data?.accessToken) {
        persist({
          accessToken: data.accessToken,
          refreshToken: data.refreshToken ?? null,
          user: data.user ?? null,
        });
        user.value = data.user ?? null;
        return { user: user.value, session: true, error: null };
      }
      if (data?.user && data?.message) {
        return {
          user: data.user,
          session: false,
          message: data.message,
          error: null,
        };
      }
      return {
        user: null,
        session: false,
        error: data?.message || "Signup failed",
      };
    } catch (err) {
      const msg = err?.message || "Signup failed";
      error.value = msg;
      return { user: null, session: false, error: msg };
    } finally {
      loading.value = false;
    }
  };

  const signOut = async () => {
    loading.value = true;
    error.value = null;
    try {
      const refreshToken =
        typeof localStorage !== "undefined"
          ? localStorage.getItem(STORAGE_REFRESH)
          : null;
      if (refreshToken) await authApi.logout(refreshToken).catch(() => {});
    } finally {
      clearStorage();
      user.value = null;
      loading.value = false;
    }
    return { error: null };
  };

  const getProfile = async () => {
    try {
      const data = await authApi.getProfile();
      const profileUser = data?.user ?? data;
      if (profileUser) {
        user.value = profileUser;
        if (typeof localStorage !== "undefined")
          localStorage.setItem(STORAGE_USER, JSON.stringify(profileUser));
        return profileUser;
      }
      return null;
    } catch (err) {
      clearStorage();
      user.value = null;
      throw err;
    }
  };

  const applyTokensAndUser = (data) => {
    if (data?.accessToken) {
      persist({
        accessToken: data.accessToken,
        refreshToken: data.refreshToken ?? null,
        user: data.user ?? null,
      });
      user.value = data.user ?? null;
    }
  };

  const isAuthenticated = computed(() => !!user.value);
  const currentUser = computed(() => user.value);

  onMounted(() => {
    loadUserFromStorage();
  });

  return {
    user: currentUser,
    isAuthenticated,
    loading,
    error,
    signIn,
    signUp,
    signOut,
    getProfile,
    loadUserFromStorage,
    applyTokensAndUser,
  };
};
