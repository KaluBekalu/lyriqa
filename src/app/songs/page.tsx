export const dynamic = "force-dynamic";

import Link from "next/link";
import { prisma } from "@/lib/db";
import { SongRow } from "@/components/SongRow";
import { Pager, parsePage } from "@/components/Pager";
import type { Language } from "@/generated/prisma/enums";
import type { Prisma } from "@/generated/prisma/client";

const PAGE_SIZE = 50;

const LANGS = [
  { code: "", label: "ሁሉም" },
  { code: "AM", label: "አማርኛ" },
  { code: "TI", label: "ትግርኛ" },
  { code: "OM", label: "Afaan Oromoo" },
] as const;

export const metadata = { title: "መዝሙሮች" };

export default async function SongsPage({ searchParams }: PageProps<"/songs">) {
  const sp = await searchParams;
  const lang = typeof sp.lang === "string" ? sp.lang : "";
  const cat = typeof sp.cat === "string" ? sp.cat : "";
  const sort = sp.sort === "latin" ? "latin" : "geez";
  const page = parsePage(sp.page);

  const where = {
    ...(lang ? { language: lang as Language } : {}),
    ...(cat ? { categories: { some: { category: { slug: cat } } } } : {}),
  };

  const orderBy: Prisma.SongOrderByWithRelationInput[] =
    sort === "latin"
      ? [{ titleLatin: { sort: "asc", nulls: "last" } }, { title: "asc" }]
      : [{ title: "asc" }];

  const [songs, total, categories] = await Promise.all([
    prisma.song.findMany({
      where,
      orderBy,
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: { artist: { select: { slug: true, name: true } } },
    }),
    prisma.song.count({ where }),
    prisma.category.findMany({ orderBy: { nameLatin: "asc" } }),
  ]);

  const params: Record<string, string> = {};
  if (lang) params.lang = lang;
  if (cat) params.cat = cat;
  if (sort === "latin") params.sort = "latin";

  const qs = (over: Record<string, string | null>) => {
    const p = new URLSearchParams(params);
    for (const [k, v] of Object.entries(over)) {
      if (v === null) p.delete(k);
      else p.set(k, v);
    }
    const s = p.toString();
    return s ? `?${s}` : "";
  };

  return (
    <div className="py-10">
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold">መዝሙሮች</h1>
          <p className="mt-1 text-sm text-muted">{total} መዝሙሮች</p>
        </div>
        <div
          className="flex items-center gap-1 text-sm"
          role="group"
          aria-label="Sort order"
        >
          <span className="mr-1 text-xs text-muted">ቅደም ተከተል፦</span>
          <Link
            href={`/songs${qs({ sort: null, page: null })}`}
            className={`chip ${sort === "geez" ? "chip-active" : ""}`}
          >
            ሀ–ፐ
          </Link>
          <Link
            href={`/songs${qs({ sort: "latin", page: null })}`}
            className={`chip ${sort === "latin" ? "chip-active" : ""}`}
          >
            A–Z
          </Link>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2 border-b border-rule pb-4">
        {LANGS.map((l) => (
          <Link
            key={l.code}
            href={`/songs${qs({ lang: l.code || null, page: null })}`}
            className={`chip ${lang === l.code ? "chip-active" : ""}`}
          >
            {l.label}
          </Link>
        ))}
        <span className="mx-2 h-5 w-px bg-ink/30" />
        {categories.map((c) => (
          <Link
            key={c.slug}
            href={`/songs${qs({ cat: cat === c.slug ? null : c.slug, page: null })}`}
            className={`chip ${cat === c.slug ? "chip-active" : ""}`}
          >
            {c.name}
          </Link>
        ))}
      </div>

      <div className="mt-4 max-w-3xl">
        {songs.map((s) => (
          <SongRow key={s.slug} song={s} showLanguage />
        ))}
        {songs.length === 0 && (
          <div className="py-16 text-center text-muted">
            <p className="font-serif text-xl">ምንም መዝሙር አልተገኘም</p>
            <p className="mt-2 text-sm">
              ማጣሪያውን ይቀይሩ ወይም{" "}
              <Link href="/contribute" className="text-accent hover:underline">
                የመጀመሪያውን ያበርክቱ
              </Link>
            </p>
          </div>
        )}
        <Pager
          page={page}
          total={total}
          pageSize={PAGE_SIZE}
          basePath="/songs"
          params={params}
        />
      </div>
    </div>
  );
}
