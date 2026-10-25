import { normalizeForSearch } from "@lyriqa/core";

/**
 * Local list narrowing in Ge'ez or Latin: Latin input is compared against the
 * transliterated field, Ge'ez input against the raw field.
 */
export function matchesQuery(q: string, ...fields: (string | null | undefined)[]): boolean {
  const raw = q.trim();
  if (!raw) return true;
  const norm = normalizeForSearch(raw);
  return fields.some((f) => {
    if (!f) return false;
    if (f.includes(raw)) return true;
    return norm.length > 0 && normalizeForSearch(f).includes(norm);
  });
}
