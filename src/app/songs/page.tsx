export const dynamic = "force-dynamic";

import Link from "next/link";
import { prisma } from "@/lib/db";
import { SongRow } from "@/components/SongRow";
import type { Language } from "@/generated/prisma/enums";

const LANGS = [
  { code: "", label: "ሁሉም" },
  { code: "AM", label: "አማርኛ" },
  { code: "TI", label: "ትግርኛ" },
  { code: "OM", label: "Afaan Oromoo" },
] as const;

export const metadata = { title: "መዝሙሮች" };

export default async function SongsPage({
  searchParams,
}: PageProps<"/songs">) {
  const sp = await searchParams;
  const lang = typeof sp.lang === "string" ? sp.lang : "";
  const cat = typeof sp.cat === "string" ? sp.cat : "";

  const [songs, categories] = await Promise.all([
    prisma.song.findMany({
      where: {
        ...(lang ? { language: lang as Language } : {}),
        ...(cat ? { categories: { some: { category: { slug: cat } } } } : {}),
      },
      orderBy: [{ title: "asc" }],
      include: { artist: { select: { slug: true, name: true } } },
    }),
    prisma.category.findMany({ orderBy: { nameLatin: "asc" } }),
  ]);

  const qs = (l: string, c: string) => {
    const p = new URLSearchParams();
    if (l) p.set("lang", l);
    if (c) p.set("cat", c);
    const s = p.toString();
    return s ? `?${s}` : "";
  };

  return (
    <div className="py-10">
      <h1 className="font-serif text-3xl font-bold">መዝሙሮች</h1>
      <p className="mt-1 text-sm text-muted">{songs.length} መዝሙሮች</p>

      <div className="mt-6 flex flex-wrap items-center gap-2 border-b border-rule pb-4">
        {LANGS.map((l) => (
          <Link
            key={l.code}
            href={`/songs${qs(l.code, cat)}`}
            className={`chip ${lang === l.code ? "chip-active" : ""}`}
          >
            {l.label}
          </Link>
        ))}
        <span className="mx-2 h-5 w-px bg-ink/30" />
        {categories.map((c) => (
          <Link
            key={c.slug}
            href={`/songs${qs(lang, cat === c.slug ? "" : c.slug)}`}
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
      </div>
    </div>
  );
}
