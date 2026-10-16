export function SectionHeading({
  title,
  sub,
}: {
  title: string;
  sub?: string;
}) {
  return (
    <div className="rule-double mb-6 flex items-baseline gap-3">
      <span aria-hidden className="font-serif text-accent">
        ፨
      </span>
      <h2 className="font-serif text-xl font-bold">{title}</h2>
      {sub && (
        <span className="text-xs uppercase tracking-[0.2em] text-muted">
          {sub}
        </span>
      )}
    </div>
  );
}
