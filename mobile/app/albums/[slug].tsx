import { useLocalSearchParams } from "expo-router";

import { Screen } from "@/components/Screen";

export default function AlbumScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  return <Screen title={slug} testID="album-screen" />;
}
