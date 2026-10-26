/* eslint-disable import/no-named-as-default-member -- i18next's documented API is the default instance */
import "./polyfills";

import { getLocales } from "expo-localization";
import i18n from "i18next";
import ICU from "i18next-icu";
import { initReactI18next } from "react-i18next";

import type { Locale } from "@/store/settings";

import appAm from "./app/am.json";
import appEn from "./app/en.json";
import webAm from "./web/am.json";
import webEn from "./web/en.json";

export type UiLanguage = "am" | "en";

export function resolveLocale(setting: Locale): UiLanguage {
  if (setting === "am" || setting === "en") return setting;
  return getLocales()[0]?.languageCode === "am" ? "am" : "en";
}

let initialized = false;

/** Idempotent: first call initialises, later calls just switch language. */
export async function initI18n(setting: Locale): Promise<typeof i18n> {
  const lng = resolveLocale(setting);
  if (initialized) {
    if (i18n.language !== lng) await i18n.changeLanguage(lng);
    return i18n;
  }
  initialized = true;
  await i18n
    .use(ICU)
    .use(initReactI18next)
    .init({
      lng,
      fallbackLng: "en",
      ns: ["web", "app"],
      defaultNS: "app",
      resources: {
        am: { web: webAm, app: appAm },
        en: { web: webEn, app: appEn },
      },
      interpolation: { escapeValue: false },
      returnNull: false,
    });
  return i18n;
}

export default i18n;
