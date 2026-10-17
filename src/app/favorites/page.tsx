"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  getFavorites,
  getCollections,
  saveCollection,
  deleteCollection,
  encodeShare,
  decodeShare,
  type Collection,
} from "@/lib/favorites";
import { SectionHeading } from "@/components/SectionHeading";

type SongSummary = {
  slug: string;
  title: string;
  titleLatin: string | null;
  artist: { slug: string; name: string };
};

function useSongSummaries(slugs: string[]) {
  const [songs, setSongs] = useState<SongSummary[]>([]);
  useEffect(() => {
    if (slugs.length === 0) {
      setSongs([]);
      return;
    }
    fetch(`/api/songs?slugs=${encodeURIComponent(slugs.join(","))}`)
      .then((r) => r.json())
      .then((d) => setSongs(d.songs ?? []))
      .catch(() => setSongs([]));
  }, [slugs.join(",")]); // eslint-disable-line react-hooks/exhaustive-deps
  return songs;
}

function SongList({ songs }: { songs: SongSummary[] }) {
  return (
    <div>
      {songs.map((s) => (
        <div
          key={s.slug}
          className="flex items-baseline justify-between gap-4 border-b border-rule py-2.5"
        >
          <Link
            href={`/songs/${s.slug}`}
            className="font-serif hover:text-accent"
          >
            {s.title}
          </Link>
          <Link
            href={`/artists/${s.artist.slug}`}
            className="shrink-0 text-sm text-muted hover:text-accent"
          >
            {s.artist.name}
          </Link>
        </div>
      ))}
    </div>
  );
}

export default function FavoritesPage() {
  return (
    <Suspense>
      <FavoritesInner />
    </Suspense>
  );
}

function FavoritesInner() {
  const t = useTranslations("favoritesPage");
  const searchParams = useSearchParams();
  const sharedParam = searchParams.get("c");
  const sharedName = searchParams.get("name") ?? t("defaultSharedName");
  const sharedSlugs = sharedParam ? decodeShare(sharedParam) : [];

  const [favorites, setFavorites] = useState<string[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [newName, setNewName] = useState("");
  const [copiedFor, setCopiedFor] = useState("");

  const refresh = useCallback(() => {
    setFavorites(getFavorites());
    setCollections(getCollections());
  }, []);

  useEffect(() => {
    refresh();
    window.addEventListener("lyriqa:favorites-changed", refresh);
    return () => window.removeEventListener("lyriqa:favorites-changed", refresh);
  }, [refresh]);

  const favSongs = useSongSummaries(favorites);
  const sharedSongs = useSongSummaries(sharedSlugs);

  async function copyShare(name: string, slugs: string[]) {
    const url = `${window.location.origin}/favorites?c=${encodeShare(
      slugs
    )}&name=${encodeURIComponent(name)}`;
    await navigator.clipboard.writeText(url);
    setCopiedFor(name);
    setTimeout(() => setCopiedFor(""), 1500);
  }

  return (
    <div className="py-10">
      <h1 className="font-serif text-3xl font-bold">{t("heading")}</h1>
      <p className="mt-1 text-sm text-muted">
        {t("subtitle")}
      </p>

      {sharedSlugs.length > 0 && (
        <section className="mt-10 border border-accent/40 p-5">
          <SectionHeading title={sharedName} sub={t("sharedSub")} />
          <SongList songs={sharedSongs} />
          <button
            type="button"
            className="btn mt-4"
            onClick={() => {
              saveCollection({ name: sharedName, slugs: sharedSlugs });
              refresh();
            }}
          >
            {t("addToMine")}
          </button>
        </section>
      )}

      <div className="mt-10 grid gap-12 lg:grid-cols-2">
        <section>
          <SectionHeading title={t("savedTitle")} sub={t("savedSub")} />
          {favSongs.length > 0 ? (
            <>
              <SongList songs={favSongs} />
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder={t("newListPlaceholder")}
                  className="border border-rule bg-white/60 px-3 py-1.5 text-sm focus:border-accent focus:outline-none"
                />
                <button
                  type="button"
                  className="btn disabled:opacity-40"
                  disabled={!newName.trim()}
                  onClick={() => {
                    saveCollection({ name: newName.trim(), slugs: favorites });
                    setNewName("");
                    refresh();
                  }}
                >
                  {t("createList")}
                </button>
                <button
                  type="button"
                  className="btn"
                  onClick={() => copyShare(t("heading"), favorites)}
                >
                  {copiedFor === t("heading") ? t("copied") : t("share")}
                </button>
              </div>
            </>
          ) : (
            <p className="py-8 text-sm text-muted">
              {t("favoritesEmpty")}
            </p>
          )}
        </section>

        <section>
          <SectionHeading title={t("collectionsTitle")} sub={t("collectionsSub")} />
          {collections.length === 0 && (
            <p className="py-8 text-sm text-muted">
              {t("collectionsEmpty")}
            </p>
          )}
          {collections.map((c) => (
            <CollectionBlock
              key={c.name}
              col={c}
              copied={copiedFor === c.name}
              onShare={() => copyShare(c.name, c.slugs)}
              onDelete={() => {
                deleteCollection(c.name);
                refresh();
              }}
            />
          ))}
        </section>
      </div>
    </div>
  );
}

function CollectionBlock({
  col,
  copied,
  onShare,
  onDelete,
}: {
  col: Collection;
  copied: boolean;
  onShare: () => void;
  onDelete: () => void;
}) {
  const t = useTranslations("favoritesPage");
  const songs = useSongSummaries(col.slugs);
  return (
    <div className="mb-8 border border-rule p-4">
      <div className="flex items-baseline justify-between">
        <h3 className="font-serif text-lg">{col.name}</h3>
        <div className="flex gap-3 text-sm">
          <button type="button" onClick={onShare} className="text-muted hover:text-accent">
            {copied ? "✓" : t("share")}
          </button>
          <button type="button" onClick={onDelete} className="text-muted hover:text-accent">
            ✕
          </button>
        </div>
      </div>
      <div className="mt-2">
        <SongList songs={songs} />
      </div>
    </div>
  );
}
