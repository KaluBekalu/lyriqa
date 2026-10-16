import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-20">
      <div className="band-telet" />
      <div className="bg-ink text-paper">
        <div className="mx-auto flex max-w-5xl flex-col gap-3 px-5 py-10 sm:flex-row sm:items-baseline sm:justify-between">
          <div>
            <p className="font-serif text-xl font-bold">Lyriqa · ሊሪቃ</p>
            <p className="mt-1 text-sm text-paper/60">
              የመዝሙር ግጥሞች ቤተ መዛግብት · a community mezmur lyrics library
            </p>
          </div>
          <p className="flex gap-5 text-sm">
            <Link href="/contribute" className="text-gold hover:text-paper">
              አበርክት / Contribute
            </Link>
            <Link href="/about" className="text-gold hover:text-paper">
              ስለ እኛ / About
            </Link>
            <Link href="/rights" className="text-gold hover:text-paper">
              የመብት ጥያቄ / Rights
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
