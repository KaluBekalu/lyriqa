import { coverColors } from "@/lib/cover";

type Size = "sm" | "md" | "lg";

const INITIAL: Record<Size, string> = {
  sm: "text-3xl",
  md: "text-6xl",
  // Hero tiles are small on phones and grow from `sm` up.
  lg: "text-5xl sm:text-8xl",
};
const SHADOW: Record<Size, string> = {
  sm: "2px 2px 0 var(--ink)",
  md: "3px 3px 0 var(--ink)",
  lg: "4px 4px 0 var(--ink)",
};

/**
 * Square letterpress tile: the real image when one exists, otherwise the
 * slug-hashed palette color with the title's first letter. The woven band
 * along the bottom ties every tile back to the site chrome.
 */
function CoverTile({
  slug,
  label,
  imageUrl,
  size,
  band,
  className,
}: {
  slug: string;
  label: string;
  imageUrl?: string | null;
  size: Size;
  band: boolean;
  className: string;
}) {
  const { bg, fg } = coverColors(slug);
  return (
    <div
      className={`relative flex aspect-square shrink-0 items-center justify-center overflow-hidden border-[1.5px] border-ink ${className}`}
      style={{ background: bg, boxShadow: SHADOW[size] }}
    >
      {imageUrl ? (
        // Covers come from arbitrary hosts; next/image would need each one allowlisted.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={imageUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        <span aria-hidden className={`font-serif font-bold ${INITIAL[size]}`} style={{ color: fg }}>
          {label.slice(0, 1)}
        </span>
      )}
      {band && (
        <span
          className="band-telet absolute inset-x-0 bottom-0"
          style={{ opacity: 0.9, height: size === "sm" ? 4 : undefined }}
        />
      )}
    </div>
  );
}

export function AlbumCover({
  slug,
  title,
  coverUrl,
  size = "md",
  className = "",
}: {
  slug: string;
  title: string;
  coverUrl?: string | null;
  size?: Size;
  className?: string;
}) {
  return (
    <CoverTile slug={slug} label={title} imageUrl={coverUrl} size={size} band className={className} />
  );
}

/** Same tile language for a singer or choir, without the album band. */
export function ArtistPortrait({
  slug,
  name,
  imageUrl,
  size = "md",
  className = "",
}: {
  slug: string;
  name: string;
  imageUrl?: string | null;
  size?: Size;
  className?: string;
}) {
  return (
    <CoverTile slug={slug} label={name} imageUrl={imageUrl} size={size} band={false} className={className} />
  );
}
