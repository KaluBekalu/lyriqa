// Shared result-type markers and status badges.

export const TYPE = {
  song: { label: "መዝሙር", cls: "border-accent text-accent" },
  artist: { label: "ዘማሪ", cls: "border-green text-green" },
  album: { label: "አልበም", cls: "border-gold text-gold" },
} as const;

export function TypeBadge({ kind }: { kind: keyof typeof TYPE }) {
  const t = TYPE[kind];
  return (
    <span
      className={`w-12 shrink-0 border px-1 py-0.5 text-center text-[0.6rem] leading-none ${t.cls}`}
    >
      {t.label}
    </span>
  );
}

/** Song exists in the archive but its lyric body is not yet published. */
export function NoLyricsBadge() {
  return (
    <span
      className="shrink-0 border border-ink/25 px-1 py-0.5 text-[0.6rem] leading-none text-muted"
      title="ግጥሙ በመብት ማጣራት ላይ ነው"
    >
      ግጥም በቅርቡ
    </span>
  );
}
