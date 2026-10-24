
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import enTranslation from "./locales/en/translation.json";
import viTranslation from "./locales/vi/translation.json";
import { kaelEn, kaelVi } from "./locales/kael";

const resources = {
  en: {
    translation: { ...enTranslation, kael: kaelEn },
  },
  vi: {
    translation: { ...viTranslation, kael: kaelVi },
  },
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: "en",
    supportedLngs: ["en", "vi"],
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
