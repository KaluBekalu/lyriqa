export const dynamic = "force-dynamic";

import Link from "next/link";
import { prisma } from "@/lib/db";
import { Pager, parsePage } from "@/components/Pager";
import type { Prisma } from "@/generated/prisma/client";

const PAGE_SIZE = 60;

export const metadata = { title: "ዘማርያን" };

export default async function ArtistsPage({
  searchParams,
}: PageProps<"/artists">) {
  const sp = await searchParams;
  const sort = sp.sort === "latin" ? "latin" : "geez";
  const type = sp.type === "CHOIR" ? "CHOIR" : sp.type === "SINGER" ? "SINGER" : "";
  const page = parsePage(sp.page);

  const where = type ? { type: type as "SINGER" | "CHOIR" } : {};
  const orderBy: Prisma.ArtistOrderByWithRelationInput[] =
    sort === "latin" ? [{ nameLatin: "asc" }] : [{ name: "asc" }];

  const [artists, total] = await Promise.all([
    prisma.artist.findMany({
      where,
      orderBy,
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: { _count: { select: { songs: true, albums: true } } },
    }),
    prisma.artist.count({ where }),
  ]);

  const params: Record<string, string> = {};
  if (type) params.type = type;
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
          <h1 className="font-serif text-3xl font-bold">ዘማርያን</h1>
          <p className="mt-1 text-sm text-muted">{total} ዘማርያን እና መዘምራን</p>
        </div>
        <div className="flex items-center gap-1 text-sm">
          <span className="mr-1 text-xs text-muted">ቅደም ተከተል፦</span>
          <Link
            href={`/artists${qs({ sort: null, page: null })}`}
            className={`chip ${sort === "geez" ? "chip-active" : ""}`}
          >
            ሀ–ፐ
          </Link>
          <Link
            href={`/artists${qs({ sort: "latin", page: null })}`}
            className={`chip ${sort === "latin" ? "chip-active" : ""}`}
          >
            A–Z
          </Link>
        </div>
      </div>

      <div className="mt-6 flex gap-2 border-b border-rule pb-4">
        <Link
          href={`/artists${qs({ type: null, page: null })}`}
          className={`chip ${type === "" ? "chip-active" : ""}`}
        >
          ሁሉም
        </Link>
        <Link
          href={`/artists${qs({ type: "SINGER", page: null })}`}
          className={`chip ${type === "SINGER" ? "chip-active" : ""}`}
        >
          ዘማርያን
        </Link>
        <Link
          href={`/artists${qs({ type: "CHOIR", page: null })}`}
          className={`chip ${type === "CHOIR" ? "chip-active" : ""}`}
        >
          መዘምራን
        </Link>
      </div>

      <div className="mt-4 max-w-3xl">
        {artists.map((a) => (
          <div
            key={a.slug}
            className="flex items-baseline justify-between gap-4 border-b border-rule py-2.5"
          >
            <div className="min-w-0">
              <Link
                href={`/artists/${a.slug}`}
                className="font-serif text-lg hover:text-accent"
              >
                {a.name}
              </Link>
              <span className="ml-2 text-xs text-muted">{a.nameLatin}</span>
              {a.type === "CHOIR" && (
                <span className="ml-2 border border-green px-1.5 py-0.5 text-[0.65rem] text-green">
                  መዘምራን
                </span>
              )}
            </div>
            <span className="shrink-0 text-xs text-muted">
              {a._count.songs} መዝሙር
              {a._count.albums > 0 && ` · ${a._count.albums} አልበም`}
            </span>
          </div>
        ))}
        <Pager
          page={page}
          total={total}
          pageSize={PAGE_SIZE}
          basePath="/artists"
          params={params}
        />
      </div>
    </div>
  );
}
