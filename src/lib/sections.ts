import { cache } from "react";

// TODO(Task 1): replace with prisma.sectionType.findMany once the SectionType
// table lands — this static list mirrors prisma/seed-data SECTION_TYPES.
export type SectionTypeRow = {
  slug: string;
  name: string;
  nameLatin: string;
  labelShown: boolean;
  highlight: boolean;
  italic: boolean;
  bold: boolean;
  underline: boolean;
  color: string | null;
  indent: number;
  builtin: boolean;
};

const d = {
  labelShown: true,
  highlight: false,
  italic: false,
  bold: false,
  underline: false,
  color: null as string | null,
  indent: 0,
  builtin: false,
};

export const STATIC_SECTION_TYPES: SectionTypeRow[] = [
  { ...d, slug: "intro", name: "መግቢያ", nameLatin: "Intro" },
  { ...d, slug: "verse", name: "ቁጥር", nameLatin: "Verse", labelShown: false, builtin: true },
  { ...d, slug: "pre-chorus", name: "ቅድመ አዝማች", nameLatin: "Pre-Chorus" },
  { ...d, slug: "chorus", name: "አዝማች", nameLatin: "Chorus", highlight: true, italic: true, color: "accent", builtin: true },
  { ...d, slug: "post-chorus", name: "ድኅረ አዝማች", nameLatin: "Post-Chorus" },
  { ...d, slug: "refrain", name: "ምላሽ", nameLatin: "Refrain" },
  { ...d, slug: "bridge", name: "ድልድይ", nameLatin: "Bridge" },
  { ...d, slug: "instrumental", name: "የሙዚቃ ክፍል", nameLatin: "Instrumental" },
  { ...d, slug: "interlude", name: "መሸጋገሪያ", nameLatin: "Interlude" },
  { ...d, slug: "solo", name: "ሶሎ", nameLatin: "Solo" },
  { ...d, slug: "vamp", name: "ቫምፕ", nameLatin: "Vamp" },
  { ...d, slug: "tag", name: "መደምደሚያ", nameLatin: "Tag" },
  { ...d, slug: "outro", name: "መዝጊያ", nameLatin: "Outro" },
];

export const getSectionTypes = cache(
  async (): Promise<SectionTypeRow[]> => STATIC_SECTION_TYPES
);
