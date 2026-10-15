export const dynamic = "force-dynamic";

import Link from "next/link";
import { prisma } from "@/lib/db";
import { SectionHeading } from "@/components/SectionHeading";

export const metadata = { title: "ዘማርያን" };

export default async function ArtistsPage() {
  const artists = await prisma.artist.findMany({
    orderBy: { nameLatin: "asc" },
    include: { _count: { select: { songs: true, albums: true } } },
  });
  const singers = artists.filter((a) => a.type === "SINGER");
  const choirs = artists.filter((a) => a.type === "CHOIR");

  const List = ({ items }: { items: typeof artists }) => (
    <div>
      {items.map((a) => (
        <div
          key={a.slug}
          className="flex items-baseline justify-between gap-4 border-b border-rule py-2.5"
        >
          <div>
            <Link
              href={`/artists/${a.slug}`}
              className="font-serif hover:text-accent"
            >
              {a.name}
            </Link>
            <span className="ml-2 text-xs text-muted">{a.nameLatin}</span>
          </div>
          <span className="shrink-0 text-xs text-muted">
            {a._count.songs} መዝሙር
            {a._count.albums > 0 && ` · ${a._count.albums} አልበም`}
          </span>
        </div>
      ))}
    </div>
  );

  return (
    <div className="py-10">
      <h1 className="font-serif text-3xl font-bold">ዘማርያን</h1>
      <div className="mt-8 grid gap-12 sm:grid-cols-2">
        <section>
          <SectionHeading title="ዘማርያን" sub="Singers" />
          <List items={singers} />
        </section>
        <section>
          <SectionHeading title="መዘምራን" sub="Choirs" />
          <List items={choirs} />
        </section>
      </div>
    </div>
  );
}
