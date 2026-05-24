import { createI18n } from "vue-i18n";
import en from "@/locales/en.json";
import vi from "@/locales/vi.json";

const defaultLocale =
  typeof navigator !== "undefined" && navigator.language?.startsWith("vi")
    ? "vi"
    : "en";

export const i18n = createI18n({
  legacy: false,
  locale: defaultLocale,
  fallbackLocale: "en",
  messages: { en, vi },
});

export default i18n;
