export const dynamic = "force-dynamic";

import Link from "next/link";
import { prisma } from "@/lib/db";

export const metadata = { title: "Admin · Artists" };

export default async function AdminArtistsPage() {
  const artists = await prisma.artist.findMany({
    orderBy: { nameLatin: "asc" },
    include: { _count: { select: { songs: true } } },
  });

  return (
    <div>
      <div className="flex items-baseline justify-between">
        <h1 className="font-serif text-3xl font-bold">ዘማርያን</h1>
        <Link
          href="/admin/artists/new"
          className="border border-accent px-4 py-1.5 text-sm text-accent hover:bg-accent hover:text-paper"
        >
          + አዲስ ዘማሪ
        </Link>
      </div>
      <div className="mt-6 max-w-3xl">
        {artists.map((a) => (
          <Link
            key={a.id}
            href={`/admin/artists/${a.id}`}
            className="flex items-baseline justify-between gap-4 border-b border-rule py-2.5 hover:text-accent"
          >
            <span>
              {a.name} <span className="text-xs text-muted">{a.nameLatin}</span>
            </span>
            <span className="shrink-0 text-xs text-muted">
              {a.type === "CHOIR" ? "መዘምራን" : "ዘማሪ"} · {a._count.songs} መዝሙር
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
