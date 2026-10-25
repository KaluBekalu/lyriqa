import { useLocalSearchParams } from "expo-router";

import { Screen } from "@/components/Screen";

export default function ArtistScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  return <Screen title={slug} testID="artist-screen" />;
}
