/**
 * Theme composable – dark/light mode, persisted in localStorage.
 * Toggles .dark on document.documentElement for global dark styles.
 */
import { ref, onMounted } from "vue";

const STORAGE_KEY = "theme";
const isDark = ref(false);

function applyTheme(dark) {
  if (typeof document === "undefined") return;
  isDark.value = !!dark;
  if (dark) {
    document.documentElement.classList.add("dark");
  } else {
    document.documentElement.classList.remove("dark");
  }
}

export function useTheme() {
  function initTheme() {
    if (typeof window === "undefined") return;
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "dark" || stored === "light") {
      applyTheme(stored === "dark");
    } else {
      applyTheme(false);
    }
  }

  function toggleTheme() {
    isDark.value = !isDark.value;
    applyTheme(isDark.value);
    localStorage.setItem(STORAGE_KEY, isDark.value ? "dark" : "light");
  }

  function setTheme(dark) {
    const next = !!dark;
    if (isDark.value === next) return;
    isDark.value = next;
    applyTheme(isDark.value);
    localStorage.setItem(STORAGE_KEY, isDark.value ? "dark" : "light");
  }

  onMounted(() => {
    initTheme();
  });

  return { isDark, initTheme, toggleTheme, setTheme };
}
