export function SectionHeading({
  title,
  sub,
}: {
  title: string;
  sub?: string;
}) {
  return (
    <div className="mb-4 flex items-baseline gap-3 border-b border-rule pb-2">
      <h2 className="font-serif text-lg font-semibold">{title}</h2>
      {sub && (
        <span className="text-xs uppercase tracking-[0.2em] text-muted">
          {sub}
        </span>
      )}
    </div>
  );
}
