import type am from "./messages/am.json";
import type { LOCALES } from "./src/i18n/config";

declare module "next-intl" {
  interface AppConfig {
    Locale: (typeof LOCALES)[number];
    Messages: typeof am;
  }
}
