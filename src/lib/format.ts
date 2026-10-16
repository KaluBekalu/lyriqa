export function formatDuration(sec: number | null | undefined): string {
  if (!sec) return "";
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export const LANGUAGE_LABEL: Record<string, string> = {
  AM: "አማርኛ",
  TI: "ትግርኛ",
  OM: "Afaan Oromoo",
};

export function languageLabel(code: string): string {
  return LANGUAGE_LABEL[code] ?? code;
}

/** Compact per-row language tag labels (full labels stay in filters). */
export const LANGUAGE_TAG: Record<string, string> = {
  AM: "አማርኛ",
  TI: "ትግርኛ",
  OM: "Oromoo",
};

export function languageTag(code: string): string {
  return LANGUAGE_TAG[code] ?? code;
}
