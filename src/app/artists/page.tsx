export const dynamic = "force-dynamic";

import Link from "next/link";
import { prisma } from "@/lib/db";
import { normalizeForSearch } from "@/lib/translit";
import { Pager, parsePage } from "@/components/Pager";
import { ListControls, parsePageSize } from "@/components/ListControls";
import type { Prisma } from "@/generated/prisma/client";

export const metadata = { title: "ዘማርያን" };

export default async function ArtistsPage({
  searchParams,
}: PageProps<"/artists">) {
  const sp = await searchParams;
  const sort = sp.sort === "latin" ? "latin" : "geez";
  const type =
    sp.type === "CHOIR" ? "CHOIR" : sp.type === "SINGER" ? "SINGER" : "";
  const q = (typeof sp.q === "string" ? sp.q : "").trim();
  const page = parsePage(sp.page);
  const pageSize = parsePageSize(sp.size);

  const where: Prisma.ArtistWhereInput = {
    ...(type ? { type: type as "SINGER" | "CHOIR" } : {}),
    ...(q
      ? {
          OR: [
            { name: { contains: q } },
            { nameLatin: { contains: q, mode: "insensitive" } },
            { nameLatin: { contains: normalizeForSearch(q), mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const orderBy: Prisma.ArtistOrderByWithRelationInput[] =
    sort === "latin" ? [{ nameLatin: "asc" }] : [{ name: "asc" }];

  const [artists, total] = await Promise.all([
    prisma.artist.findMany({
      where,
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { _count: { select: { songs: true, albums: true } } },
    }),
    prisma.artist.count({ where }),
  ]);

  const params: Record<string, string> = {};
  if (type) params.type = type;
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
        <h1 className="font-serif text-3xl font-bold">ዘማርያን</h1>
        <p className="text-sm text-muted">
          {q ? `“${q}” — ${total} ውጤቶች` : `${total} ዘማርያን እና መዘምራን`}
        </p>
      </div>

      <div className="mt-6">
        <ListControls
          basePath="/artists"
          params={params}
          sort={sort}
          pageSize={pageSize}
          q={q}
          searchPlaceholder="ዘማሪ ፈልግ… (ግዕዝ ወይም ላቲን)"
        />
      </div>

      <div className="mt-4 flex gap-2 border-b border-rule pb-4">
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

      <div className="mt-4 max-w-4xl">
        {artists.map((a) => {
          const latinFirst = sort === "latin";
          const lead = latinFirst ? a.nameLatin : a.name;
          const sub = latinFirst ? a.name : a.nameLatin;
          return (
            <div
              key={a.slug}
              className="row-hover group relative -mx-3 flex items-baseline justify-between gap-4 border-b border-rule px-3 py-2.5"
            >
              <div className="min-w-0">
                <Link
                  href={`/artists/${a.slug}`}
                  className="font-serif text-lg font-semibold group-hover:text-accent after:absolute after:inset-0 after:content-['']"
                >
                  {lead}
                </Link>
                <span className="ml-2 text-sm text-muted">{sub}</span>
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
          );
        })}
        {artists.length === 0 && (
          <p className="py-16 text-center text-muted">ምንም ዘማሪ አልተገኘም</p>
        )}
        <Pager
          page={page}
          total={total}
          pageSize={pageSize}
          basePath="/artists"
          params={params}
        />
      </div>
    </div>
  );
}
