// Line-level side-by-side diff for correction review. Simple LCS-free
// approach: align by line index, mark lines that differ. Good enough for
// lyrics where corrections are usually small edits.

function splitLines(s: string): string[] {
  return s.replace(/\r\n/g, "\n").split("\n");
}

export function DiffView({
  before,
  after,
  beforeLabel = "Current",
  afterLabel = "Proposed",
}: {
  before: string;
  after: string;
  beforeLabel?: string;
  afterLabel?: string;
}) {
  const a = splitLines(before);
  const b = splitLines(after);
  const len = Math.max(a.length, b.length);
  const rows = Array.from({ length: len }, (_, i) => ({
    left: a[i] ?? "",
    right: b[i] ?? "",
    changed: (a[i] ?? "") !== (b[i] ?? ""),
  }));

  return (
    <div className="grid grid-cols-2 gap-px border border-rule bg-rule font-serif text-sm leading-7">
      <div className="bg-paper px-3 py-1 text-xs font-sans uppercase tracking-[0.15em] text-muted">
        {beforeLabel}
      </div>
      <div className="bg-paper px-3 py-1 text-xs font-sans uppercase tracking-[0.15em] text-muted">
        {afterLabel}
      </div>
      {rows.map((r, i) => (
        <Row key={i} {...r} />
      ))}
    </div>
  );
}

function Row({
  left,
  right,
  changed,
}: {
  left: string;
  right: string;
  changed: boolean;
}) {
  return (
    <>
      <div
        className={`px-3 ${
          changed ? "bg-[#f7e5e2] text-[#7a2a20]" : "bg-paper"
        }`}
      >
        {left || " "}
      </div>
      <div
        className={`px-3 ${
          changed ? "bg-[#e8efe3] text-[#2f5426]" : "bg-paper"
        }`}
      >
        {right || " "}
      </div>
    </>
  );
}
