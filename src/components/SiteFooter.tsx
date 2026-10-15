import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-rule">
      <div className="mx-auto flex max-w-5xl flex-col gap-2 px-5 py-8 text-sm text-muted sm:flex-row sm:items-baseline sm:justify-between">
        <p>
          <span className="font-serif text-ink">መዝሙር</span> — የመዝሙር ግጥሞች ቤተ
          መዛግብት · a community mezmur lyrics library
        </p>
        <p className="flex gap-4">
          <Link href="/contribute" className="hover:text-accent">
            አበርክት / Contribute
          </Link>
          <Link href="/about" className="hover:text-accent">
            ስለ እኛ / About
          </Link>
        </p>
      </div>
    </footer>
  );
}
