import { coverColors } from "@/lib/cover";

export function AlbumCover({
  slug,
  title,
  className = "",
}: {
  slug: string;
  title: string;
  className?: string;
}) {
  const { bg, fg } = coverColors(slug);
  return (
    <div
      className={`relative flex aspect-square items-center justify-center border-[1.5px] border-ink ${className}`}
      style={{ background: bg, boxShadow: "3px 3px 0 var(--ink)" }}
    >
      <span className="font-serif text-6xl font-bold" style={{ color: fg }}>
        {title.slice(0, 1)}
      </span>
      <span
        className="absolute inset-x-0 bottom-0 band-telet"
        style={{ opacity: 0.9 }}
      />
    </div>
  );
}
