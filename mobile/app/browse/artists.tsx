import type { ArtistType } from "@lyriqa/core";
import { useLocalSearchParams } from "expo-router";

import { ArtistsList } from "@/screens/ArtistsList";

export default function ArtistsRoute() {
  const { type } = useLocalSearchParams<{ type?: string }>();
  const t = type === "SINGER" || type === "CHOIR" ? (type as ArtistType) : undefined;
  return <ArtistsList type={t} />;
}
