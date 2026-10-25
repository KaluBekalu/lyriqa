import Ionicons from "@expo/vector-icons/Ionicons";
import { Tabs } from "expo-router";
import { useTranslation } from "react-i18next";
import type { ColorValue } from "react-native";

import { useTheme } from "@/theme/styles";
import { fontFamilies } from "@/theme/tokens";

type IconName = keyof typeof Ionicons.glyphMap;

function icon(name: IconName) {
  function TabIcon({ color, size }: { color: ColorValue; size: number }) {
    return <Ionicons name={name} color={color as string} size={size} />;
  }
  return TabIcon;
}

export default function TabLayout() {
  const t = useTheme();
  const { t: tr } = useTranslation();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: t.colors.accent,
        tabBarInactiveTintColor: t.colors.muted,
        tabBarLabelStyle: { fontFamily: fontFamilies.uiMedium, fontSize: 11 },
        tabBarStyle: { backgroundColor: t.colors.paper, borderTopColor: t.colors.rule, borderTopWidth: 1, elevation: 0, shadowOpacity: 0 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: tr("tabs.browse"), tabBarIcon: icon("library-outline") }} />
      <Tabs.Screen name="library" options={{ title: tr("tabs.library"), tabBarIcon: icon("bookmark-outline") }} />
      <Tabs.Screen name="settings" options={{ title: tr("tabs.settings"), tabBarIcon: icon("settings-outline") }} />
    </Tabs>
  );
}
