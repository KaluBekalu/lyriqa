import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { type PropsWithChildren, useEffect, useMemo, useState } from "react";
import { PostHogProvider } from "posthog-react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { posthog } from "@/analytics";
import { createPersister, dehydrateOptionsFor, PERSIST_MAX_AGE_MS } from "@/api/persist";
import { createQueryClient } from "@/api/query-client";
import { initI18n } from "@/i18n";
import { useSettings } from "@/store/settings";

/** Query cache (persisted, bounded) + i18n, keyed to the user's language setting; analytics when configured. */
export function AppProviders({ children }: PropsWithChildren) {
  const locale = useSettings((s) => s.locale);
  const [i18nReady, setI18nReady] = useState(false);
  const queryClient = useMemo(() => createQueryClient(), []);
  const persister = useMemo(() => createPersister(), []);

  useEffect(() => {
    let cancelled = false;
    initI18n(locale).then(() => {
      if (!cancelled) setI18nReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, [locale]);

  if (!i18nReady) return null;

  const tree = (
    <SafeAreaProvider>
      <PersistQueryClientProvider
        client={queryClient}
        persistOptions={{
          persister,
          maxAge: PERSIST_MAX_AGE_MS,
          dehydrateOptions: dehydrateOptionsFor(queryClient),
        }}
      >
        {children}
      </PersistQueryClientProvider>
    </SafeAreaProvider>
  );

  // Screen views come from expo-router (see useScreenTracking), not the SDK's autocapture.
  if (!posthog) return tree;
  return (
    <PostHogProvider client={posthog} autocapture={false}>
      {tree}
    </PostHogProvider>
  );
}
