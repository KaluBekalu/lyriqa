import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { type PropsWithChildren, useEffect, useMemo, useState } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { createPersister, dehydrateOptionsFor, PERSIST_MAX_AGE_MS } from "@/api/persist";
import { createQueryClient } from "@/api/query-client";
import { initI18n } from "@/i18n";
import { useSettings } from "@/store/settings";

/** Query cache (persisted, bounded) + i18n, keyed to the user's language setting. */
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

  return (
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
}
