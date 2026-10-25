import { cache } from "react";
import {
  sectionDisplay as neutralDisplay,
  STATIC_SECTION_TYPES,
  type SectionTypeRow,
} from "@lyriqa/core";
import type { Section } from "@/lib/lyrics";

export { STATIC_SECTION_TYPES, COLOR_TOKENS, type SectionTypeRow } from "@lyriqa/core";

// TODO(Task 1): replace with prisma.sectionType.findMany once the SectionType
// table lands — this static list mirrors prisma/seed-data SECTION_TYPES.
export const getSectionTypes = cache(
  async (): Promise<SectionTypeRow[]> => STATIC_SECTION_TYPES
);

/** Web adapter: turns the platform-neutral display into Tailwind classes + CSS vars. */
export function sectionDisplay(s: Section, byType: Map<string, SectionTypeRow>) {
  const d = neutralDisplay(s, byType);
  const classes = [
    "stanza",
    d.highlight ? "highlight" : "",
    d.chorus ? "chorus" : "", // back-compat hook for CSS/tests
    d.italic ? "italic" : "",
    d.bold ? "font-bold" : "",
    d.underline ? "underline" : "",
  ]
    .filter(Boolean)
    .join(" ");
  const style = d.indent > 0 ? { paddingLeft: `${d.indent * 1.4}rem` } : undefined;
  const labelStyle = d.color ? { color: `var(--${d.color})` } : undefined;
  return { label: d.label, classes, style, labelStyle };
}
