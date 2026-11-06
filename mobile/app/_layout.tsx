import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";

import { useScreenTracking } from "@/analytics";
import { AppProviders } from "@/providers/AppProviders";
import { useAppFonts } from "@/theme/fonts";
import { useScheme } from "@/theme/theme";
import { useTheme } from "@/theme/styles";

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
      <ThemedStack />
    </AppProviders>
  );
}

function ThemedStack() {
  const t = useTheme();
  const scheme = useScheme();
  useScreenTracking();
  return (
    <>
      {/* The masthead is dark in both modes, so the status bar is always light-on-dark. */}
      <StatusBar style={scheme === "dark" ? "light" : "dark"} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: t.colors.paper } }}>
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
    </>
  );
}
