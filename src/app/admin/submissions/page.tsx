export const dynamic = "force-dynamic";

import Link from "next/link";
import { prisma } from "@/lib/db";

export const metadata = { title: "Submissions" };

const TABS = [
  { key: "PENDING", label: "በመጠባበቅ" },
  { key: "APPROVED", label: "የጸደቁ" },
  { key: "REJECTED", label: "የተከለከሉ" },
] as const;

export default async function SubmissionsPage({
  searchParams,
}: PageProps<"/admin/submissions">) {
  const sp = await searchParams;
  const status = (
    typeof sp.status === "string" ? sp.status : "PENDING"
  ).toUpperCase() as "PENDING" | "APPROVED" | "REJECTED";

  const submissions = await prisma.submission.findMany({
    where: { status },
    orderBy: { createdAt: status === "PENDING" ? "asc" : "desc" },
    take: 100,
    include: { song: { select: { title: true } } },
  });

  return (
    <div>
      <h1 className="font-serif text-3xl font-bold">ገቢ አስተዋጽዎች</h1>

      <div className="mt-6 flex gap-2 border-b border-rule pb-4">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={`/admin/submissions?status=${t.key}`}
            className={`border px-3 py-1 text-sm ${
              status === t.key
                ? "border-accent text-accent"
                : "border-rule hover:border-accent hover:text-accent"
            }`}
          >
            {t.label}
          </Link>
        ))}
      </div>

      <div className="mt-4 max-w-3xl">
        {submissions.length === 0 && (
          <p className="py-10 text-sm text-muted">ባዶ ነው።</p>
        )}
        {submissions.map((s) => {
          const p = s.payload as { title?: string; artistName?: string };
          return (
            <Link
              key={s.id}
              href={`/admin/submissions/${s.id}`}
              className="flex items-baseline justify-between gap-4 border-b border-rule py-3 hover:text-accent"
            >
              <span>
                <span className="mr-2 border border-rule px-1.5 py-0.5 text-[0.65rem] uppercase text-muted">
                  {s.kind === "NEW_SONG" ? "አዲስ መዝሙር" : "እርማት"}
                </span>
                <span className="font-serif">
                  {s.kind === "CORRECTION" ? s.song?.title ?? "(ተሰርዟል)" : p.title}
                </span>
                {s.kind === "NEW_SONG" && p.artistName && (
                  <span className="ml-2 text-sm text-muted">{p.artistName}</span>
                )}
              </span>
              <span className="shrink-0 text-xs text-muted">
                {s.contributorName || "ስም-አልባ"} ·{" "}
                {new Intl.DateTimeFormat("en-GB", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                }).format(s.createdAt)}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
