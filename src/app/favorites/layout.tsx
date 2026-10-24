import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

// Favorites live in localStorage; there is nothing for a crawler to index.
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("meta");
  return {
    title: t("favoritesTitle"),
    description: t("favoritesDesc"),
    robots: { index: false, follow: false },
  };
}

export default function FavoritesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
