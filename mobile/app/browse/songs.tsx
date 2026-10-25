import { useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";

import { SongsList } from "@/screens/SongsList";

export default function SongsRoute() {
  const { t } = useTranslation();
  const { language, artist, album } = useLocalSearchParams<{ language?: string; artist?: string; album?: string }>();
  return <SongsList title={t("web:songs.heading")} filters={{ language, artist, album }} showFilters={!artist && !album} />;
}
