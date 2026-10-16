export const dynamic = "force-dynamic";

import Link from "next/link";
import { prisma } from "@/lib/db";
import { normalizeForSearch } from "@/lib/translit";
import { SongRow } from "@/components/SongRow";
import { Pager, parsePage } from "@/components/Pager";
import { ListControls, parsePageSize } from "@/components/ListControls";
import type { Language } from "@/generated/prisma/enums";
import type { Prisma } from "@/generated/prisma/client";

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
  const q = (typeof sp.q === "string" ? sp.q : "").trim();
  const sort = sp.sort === "latin" ? "latin" : "geez";
  const page = parsePage(sp.page);
  const pageSize = parsePageSize(sp.size);

  const where: Prisma.SongWhereInput = {
    ...(lang ? { language: lang as Language } : {}),
    ...(cat ? { categories: { some: { category: { slug: cat } } } } : {}),
    ...(q
      ? {
          OR: [
            { title: { contains: q } },
            { titleLatin: { contains: q, mode: "insensitive" } },
            { searchText: { contains: normalizeForSearch(q) } },
          ],
        }
      : {}),
  };

  const orderBy: Prisma.SongOrderByWithRelationInput[] =
    sort === "latin"
      ? [{ titleLatin: { sort: "asc", nulls: "last" } }, { title: "asc" }]
      : [{ title: "asc" }];

  const [songs, total, categories] = await Promise.all([
    prisma.song.findMany({
      where,
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { artist: { select: { slug: true, name: true } } },
    }),
    prisma.song.count({ where }),
    prisma.category.findMany({ orderBy: { nameLatin: "asc" } }),
  ]);

  const params: Record<string, string> = {};
  if (lang) params.lang = lang;
  if (cat) params.cat = cat;
  if (q) params.q = q;
  if (sort === "latin") params.sort = "latin";
  if (pageSize !== 25) params.size = String(pageSize);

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
      <div className="flex items-baseline justify-between gap-4">
        <h1 className="font-serif text-3xl font-bold">መዝሙሮች</h1>
        <p className="text-sm text-muted">
          {q ? `“${q}” — ${total} ውጤቶች` : `${total} መዝሙሮች`}
        </p>
      </div>

      <div className="mt-6">
        <ListControls
          basePath="/songs"
          params={params}
          sort={sort}
          pageSize={pageSize}
          q={q}
          searchPlaceholder="በዝርዝሩ ውስጥ ፈልግ… (ርዕስ፣ ዘማሪ፣ ግጥም)"
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-b border-rule pb-4">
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

      <div className="mt-4 max-w-4xl">
        {songs.map((s) => (
          <SongRow key={s.slug} song={s} showLanguage primary={sort} />
        ))}
        {songs.length === 0 && (
          <div className="py-16 text-center text-muted">
            <p className="font-serif text-xl">ምንም መዝሙር አልተገኘም</p>
            <p className="mt-2 text-sm">
              ማጣሪያውን ይቀይሩ ወይም{" "}
              <Link
                href={q ? `/contribute?title=${encodeURIComponent(q)}` : "/contribute"}
                className="text-accent hover:underline"
              >
                {q ? `“${q}”ን ያበርክቱ` : "የመጀመሪያውን ያበርክቱ"}
              </Link>
            </p>
          </div>
        )}
        <Pager
          page={page}
          total={total}
          pageSize={pageSize}
          basePath="/songs"
          params={params}
        />
      </div>
    </div>
  );
}
