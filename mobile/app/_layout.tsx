import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";

import { AppProviders } from "@/providers/AppProviders";
import { useAppFonts } from "@/theme/fonts";
import { colors } from "@/theme/tokens";

export { ErrorBoundary } from "expo-router";

export const unstable_settings = {
  anchor: "(tabs)",
};

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const fontsLoaded = useAppFonts();

  useEffect(() => {
    if (fontsLoaded) SplashScreen.hideAsync();
  }, [fontsLoaded]);

  if (!fontsLoaded) return null;

  return (
    <AppProviders>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.paper },
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="browse/artists" />
        <Stack.Screen name="browse/albums" />
        <Stack.Screen name="browse/songs" />
        <Stack.Screen name="browse/categories" />
        <Stack.Screen name="songs/[slug]" />
        <Stack.Screen name="artists/[slug]" />
        <Stack.Screen name="albums/[slug]" />
        <Stack.Screen name="categories/[slug]" />
      </Stack>
    </AppProviders>
  );
}
