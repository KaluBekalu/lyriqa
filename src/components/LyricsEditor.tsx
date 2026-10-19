"use client";

import { useRef, useState, useMemo } from "react";
import { useTranslations } from "next-intl";
import { parseLyrics, numberVerses, type SectionTypeInfo } from "@/lib/lyrics";

export type EditorSection = {
  id: number;
  type: string; // SectionType slug, or "custom"
  label: string; // custom display label when type === "custom"
  text: string;
  repeat: number;
  ordinal?: number;
};

let nextId = 1;
function makeSection(partial?: Partial<EditorSection>): EditorSection {
  return { id: nextId++, type: "verse", label: "", text: "", repeat: 1, ...partial };
}

const REPEAT_RE = /\s*\((\d+|[፩-፱])\s*[xX×]\)\s*$/;
const ETH_DIGITS: Record<string, number> = { "፩": 1, "፪": 2, "፫": 3, "፬": 4, "፭": 5, "፮": 6, "፯": 7, "፰": 8, "፱": 9 };

/** Prefill: split an existing body into editor sections. */
export function bodyToSections(
  body: string,
  types: SectionTypeInfo[]
): EditorSection[] {
  if (!body.trim()) return [makeSection()];
  return parseLyrics(body, types).map((st) => {
    let repeat = st.repeat ?? 1;
    const lines = [...st.lines];
    if (st.repeat === undefined) {
      const last = lines[lines.length - 1] ?? "";
      const m = last.match(REPEAT_RE);
      if (m) {
        const candidate = ETH_DIGITS[m[1]] ?? parseInt(m[1], 10);
        if (candidate >= 1) {
          repeat = candidate;
          lines[lines.length - 1] = last.replace(REPEAT_RE, "").trim();
        }
        // candidate === 0 (or NaN): leave the text untouched, repeat stays 1
      }
    }
    return makeSection({
      type: st.type,
      label: st.label ?? "",
      ordinal: st.ordinal,
      text: lines.join("\n"),
      repeat,
    });
  });
}

/** Compile editor sections into the canonical body format. */
export function sectionsToBody(sections: EditorSection[]): string {
  return sections
    .filter((s) => s.text.trim() || s.type !== "verse")
    .map((s) => {
      const text = s.text
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean)
        .join("\n");
      let header = "";
      if (s.type === "custom") {
        header = `[: ${s.label.trim() || "ክፍል"}]`;
      } else if (s.type !== "verse" || s.ordinal || s.repeat > 1) {
        const bits = [s.type];
        if (s.ordinal) bits.push(String(s.ordinal));
        header = `[${bits.join(" ")}${s.repeat > 1 ? ` x${s.repeat}` : ""}]`;
      }
      return header ? (text ? `${header}\n${text}` : header) : text;
    })
    .join("\n\n");
}

export function LyricsEditor({
  name,
  initialBody = "",
  error,
  types,
}: {
  name: string; // hidden form field name carrying the compiled body
  initialBody?: string;
  error?: string;
  types: SectionTypeInfo[];
}) {
  const t = useTranslations("song");
  const [sections, setSections] = useState<EditorSection[]>(() =>
    bodyToSections(initialBody, types)
  );
  const dragFrom = useRef<number | null>(null);
  const [dragOver, setDragOver] = useState<number | null>(null);

  const compiled = useMemo(() => sectionsToBody(sections), [sections]);

  function update(id: number, patch: Partial<EditorSection>) {
    setSections((ss) => ss.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  }
  function remove(id: number) {
    setSections((ss) => (ss.length > 1 ? ss.filter((s) => s.id !== id) : ss));
  }
  function add(type: string) {
    setSections((ss) => [...ss, makeSection({ type, ...(type === "custom" ? { label: "ክፍል" } : {}) })]);
  }
  function duplicate(id: number) {
    setSections((ss) => {
      const i = ss.findIndex((s) => s.id === id);
      const copy = makeSection({ ...ss[i], id: undefined as never });
      return [...ss.slice(0, i + 1), copy, ...ss.slice(i + 1)];
    });
  }
  function move(from: number, to: number) {
    setSections((ss) => {
      if (to < 0 || to >= ss.length) return ss;
      const next = [...ss];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
  }

  // verse/chorus have dedicated add buttons; the rest go in the "+" menu
  const extraTypes = types.filter(
    (t) => t.slug !== "verse" && t.slug !== "chorus"
  );

  // display numbers for verses — delegate to numberVerses for single source of truth
  const verseNumbers = useMemo(() => {
    const minimal = sections.map((s) => ({
      type: s.type,
      ordinal: s.ordinal,
      lines: [] as string[],
    }));
    const numbered = numberVerses(minimal);
    const nums = new Map<number, number>();
    sections.forEach((s, idx) => {
      const ordinal = numbered[idx].ordinal;
      if (ordinal !== undefined) nums.set(s.id, ordinal);
    });
    return nums;
  }, [sections]);

  return (
    <div>
      {/* clear writing instructions */}
      <div className="mb-4 border-l-2 border-gold bg-paper-deep/40 p-4 text-sm leading-6">
        <p className="font-medium">{t("howToHeading")}</p>
        <ul className="mt-1 list-inside list-disc text-muted">
          <li>{t("howTo1")}</li>
          <li>{t("howTo2")}</li>
          <li>{t("howTo3")}</li>
          <li>{t("howTo4")}</li>
        </ul>
      </div>

      <input type="hidden" name={name} value={compiled} />

      <div className="flex flex-col gap-3">
        {sections.map((s, i) => (
          <div
            key={s.id}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(i);
            }}
            onDragLeave={() => setDragOver(null)}
            onDrop={(e) => {
              e.preventDefault();
              if (dragFrom.current !== null) move(dragFrom.current, i);
              dragFrom.current = null;
              setDragOver(null);
            }}
            className={`border-[1.5px] bg-paper ${
              s.type === "chorus" ? "border-accent" : "border-ink"
            } ${dragOver === i ? "outline outline-2 outline-gold" : ""}`}
          >
            {/* only the header bar initiates a drag — the textarea below must
                keep normal text selection */}
            <div
              draggable
              onDragStart={(e) => {
                dragFrom.current = i;
                // drag ghost = the whole section card, not just this bar
                const card = e.currentTarget.parentElement;
                if (card) e.dataTransfer.setDragImage(card, 24, 16);
              }}
              className={`cursor-grab flex flex-wrap items-center gap-2 border-b px-3 py-1.5 ${
                s.type === "chorus"
                  ? "border-accent/40 bg-accent/5"
                  : "border-rule bg-paper-deep/40"
              }`}
            >
              <span
                className="cursor-grab select-none text-muted"
                title={t("dragToReorder")}
                aria-hidden
              >
                ⠿
              </span>
              <select
                value={s.type}
                onChange={(e) => {
                  const v = e.target.value;
                  update(s.id, { type: v, ...(v === "custom" && !s.label.trim() ? { label: "ክፍል" } : {}) });
                }}
                className="border border-rule bg-paper px-2 py-0.5 text-sm"
                aria-label={t("sectionTypeAria")}
              >
                {types.map((tp) => (
                  <option key={tp.slug} value={tp.slug}>
                    {tp.name} · {tp.nameLatin}
                  </option>
                ))}
                <option value="custom">{t("customOption")}</option>
              </select>
              {s.type === "custom" && (
                <input
                  type="text"
                  value={s.label}
                  onChange={(e) => update(s.id, { label: e.target.value })}
                  placeholder={t("sectionNamePlaceholder")}
                  className="w-28 border border-rule bg-paper px-2 py-0.5 text-sm"
                  aria-label={t("sectionNameAria")}
                />
              )}
              {verseNumbers.has(s.id) && (
                <span className="text-sm font-medium text-muted" aria-label={`Verse ${verseNumbers.get(s.id)}`}>
                  {verseNumbers.get(s.id)}
                </span>
              )}
              <select
                value={s.repeat}
                onChange={(e) => update(s.id, { repeat: Number(e.target.value) })}
                className="border border-rule bg-paper px-2 py-0.5 text-sm"
                aria-label={t("repeatCountAria")}
                title={t("repeatTitle")}
              >
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>
                    {n === 1 ? "×1" : `×${n}`}
                  </option>
                ))}
              </select>
              <span className="ml-auto flex items-center gap-1 text-sm">
                <button type="button" onClick={() => move(i, i - 1)} className="px-1.5 py-0.5 text-muted hover:text-accent" aria-label={t("moveUp")} title={t("moveUp")}>↑</button>
                <button type="button" onClick={() => move(i, i + 1)} className="px-1.5 py-0.5 text-muted hover:text-accent" aria-label={t("moveDown")} title={t("moveDown")}>↓</button>
                <button type="button" onClick={() => duplicate(s.id)} className="px-1.5 py-0.5 text-muted hover:text-accent" aria-label={t("duplicate")} title={t("duplicate")}>⧉</button>
                <button type="button" onClick={() => remove(s.id)} className="px-1.5 py-0.5 text-muted hover:text-accent disabled:opacity-30" disabled={sections.length === 1} aria-label={t("delete")} title={t("delete")}>✕</button>
              </span>
            </div>
            <textarea
              value={s.text}
              onChange={(e) => update(s.id, { text: e.target.value })}
              rows={Math.max(3, s.text.split("\n").length)}
              placeholder={
                s.type === "chorus"
                  ? t("chorusPlaceholder")
                  : s.type === "verse"
                    ? t("versePlaceholder")
                    : t("sectionPlaceholder")
              }
              className="w-full resize-y bg-transparent px-3 py-2 font-serif leading-7 focus:outline-none"
            />
          </div>
        ))}
      </div>

      {error && <p className="mt-2 text-xs text-accent">{error}</p>}

      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => add("verse")} className="btn text-sm">
          {t("addVerse")}
        </button>
        <button type="button" onClick={() => add("chorus")} className="btn text-sm">
          {t("addChorus")}
        </button>
        <select
          value=""
          onChange={(e) => {
            if (e.target.value) add(e.target.value);
          }}
          className="btn cursor-pointer text-sm"
          aria-label="Add another section type"
        >
          <option value="">{t("addSection")}</option>
          {extraTypes.map((tp) => (
            <option key={tp.slug} value={tp.slug}>
              {tp.name} · {tp.nameLatin}
            </option>
          ))}
          <option value="custom">{t("customOption")}</option>
        </select>
      </div>
    </div>
  );
}
