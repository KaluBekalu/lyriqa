import { useTranslation } from "react-i18next";

import { Screen } from "@/components/Screen";

export default function SearchTab() {
  const { t } = useTranslation();
  return <Screen title={t("tabs.search")} testID="search-screen" />;
}
