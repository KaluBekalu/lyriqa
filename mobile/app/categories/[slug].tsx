import { useLocalSearchParams } from "expo-router";

import { Screen } from "@/components/Screen";

export default function CategoryScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  return <Screen title={slug} testID="category-screen" />;
}
