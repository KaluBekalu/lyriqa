/** Big-number strip divided by hairlines (home hero, artist and album heads). */
export function StatStrip({
  items,
  align = "center",
  className = "",
}: {
  items: { value: string | number; label: string }[];
  align?: "center" | "start";
  className?: string;
}) {
  const centered = align === "center";
  return (
    <div className={`flex items-stretch ${centered ? "justify-center" : ""} ${className}`}>
      {items.map(({ value, label }, i) => (
        <div
          key={label}
          className={`${centered ? "flex-1 px-6" : i === 0 ? "pr-5 sm:pr-7" : "px-5 sm:px-7"} py-3 ${
            i > 0 ? "border-l-[1.5px] border-ink/20" : ""
          }`}
        >
          <p className="font-serif text-3xl font-bold tabular-nums text-accent">{value}</p>
          <p className="mt-0.5 text-xs uppercase tracking-[0.2em] text-muted">{label}</p>
        </div>
      ))}
    </div>
  );
}
