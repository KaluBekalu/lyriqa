import { useTranslation } from "react-i18next";

import { Screen } from "@/components/Screen";

export default function LibraryTab() {
  const { t } = useTranslation();
  return <Screen title={t("tabs.library")} testID="library-screen" />;
}
