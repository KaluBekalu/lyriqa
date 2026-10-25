import { useTranslation } from "react-i18next";

import { Screen } from "@/components/Screen";

export default function BrowseIndex() {
  const { t } = useTranslation();
  return <Screen title={t("tabs.browse")} testID="browse-screen" />;
}
