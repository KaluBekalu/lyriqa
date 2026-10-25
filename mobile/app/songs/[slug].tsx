import { useLocalSearchParams } from "expo-router";

import { Screen } from "@/components/Screen";

export default function SongScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  return <Screen title={slug} testID="song-screen" />;
}
