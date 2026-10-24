export const dynamic = "force-dynamic";

import Link from "next/link";
import { prisma } from "@/lib/db";
import { getTranslations } from "next-intl/server";

export const metadata = { title: "Submissions" };

export default async function SubmissionsPage({
  searchParams,
}: PageProps<"/admin/submissions">) {
  const sp = await searchParams;
  const status = (
    typeof sp.status === "string" ? sp.status : "PENDING"
  ).toUpperCase() as "PENDING" | "APPROVED" | "REJECTED";

  const t = await getTranslations("admin.submissions");

  const TABS = [
    { key: "PENDING", label: t("tabPending") },
    { key: "APPROVED", label: t("tabApproved") },
    { key: "REJECTED", label: t("tabRejected") },
  ] as const;

  const submissions = await prisma.submission.findMany({
    where: { status },
    orderBy: { createdAt: status === "PENDING" ? "asc" : "desc" },
    take: 100,
    include: {
      song: { select: { title: true } },
      album: { select: { title: true } },
    },
  });

  return (
    <div>
      <h1 className="font-serif text-3xl font-bold">{t("heading")}</h1>

      <div className="mt-6 flex gap-2 border-b border-rule pb-4">
        {TABS.map((tab) => (
          <Link
            key={tab.key}
            href={`/admin/submissions?status=${tab.key}`}
            className={`chip ${status === tab.key ? "chip-active" : ""}`}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      <div className="mt-4 max-w-3xl">
        {submissions.length === 0 && (
          <p className="py-10 text-sm text-muted">{t("empty")}</p>
        )}
        {submissions.map((s) => {
          const p = s.payload as {
            title?: string;
            albumTitle?: string;
            artistName?: string;
          };
          return (
            <Link
              key={s.id}
              href={`/admin/submissions/${s.id}`}
              className="flex items-baseline justify-between gap-4 border-b border-rule py-3 hover:text-accent"
            >
              <span>
                <span className="mr-2 border border-rule px-1.5 py-0.5 text-[0.65rem] uppercase text-muted">
                  {s.kind === "NEW_SONG"
                    ? t("kindNewSong")
                    : s.kind === "NEW_ALBUM"
                      ? t("kindNewAlbum")
                      : s.kind === "ALBUM_CORRECTION"
                        ? t("kindAlbumCorrection")
                        : t("kindCorrection")}
                </span>
                <span className="font-serif">
                  {s.kind === "CORRECTION"
                    ? s.song?.title ?? t("deleted")
                    : s.kind === "ALBUM_CORRECTION"
                      ? s.album?.title ?? p.title ?? t("deleted")
                      : s.kind === "NEW_ALBUM"
                        ? p.albumTitle
                        : p.title}
                </span>
                {(s.kind === "NEW_SONG" || s.kind === "NEW_ALBUM") && p.artistName && (
                  <span className="ml-2 text-sm text-muted">{p.artistName}</span>
                )}
              </span>
              <span className="shrink-0 text-xs text-muted">
                {s.contributorName || t("anonymous")} ·{" "}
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
