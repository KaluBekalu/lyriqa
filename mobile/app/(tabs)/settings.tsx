import { useTranslation } from "react-i18next";

import { Screen } from "@/components/Screen";

export default function SettingsTab() {
  const { t } = useTranslation();
  return <Screen title={t("tabs.settings")} testID="settings-screen" />;
}
