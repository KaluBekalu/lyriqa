// Ethiopic (Ge'ez script) → Latin transliteration for search purposes.
// Not a scholarly romanization — tuned to match how people type mezmur
// titles in Latin letters ("eyulign", "mezmur", "selam").

// Each family is 8 codepoints from its base: orders ä,u,i,a,ē,ə,o,wa.
const VOWELS = ["e", "u", "i", "a", "e", "", "o", "we"] as const;
// The glottal/pharyngeal families carry only vowels.
const GLOTTAL_VOWELS = ["a", "u", "i", "a", "e", "e", "o", "wa"] as const;

// [base codepoint, consonant, isVowelCarrier?]
const FAMILIES: Array<[number, string, boolean?]> = [
  [0x1200, "h"],
  [0x1208, "l"],
  [0x1210, "h"],
  [0x1218, "m"],
  [0x1220, "s"],
  [0x1228, "r"],
  [0x1230, "s"],
  [0x1238, "sh"],
  [0x1240, "q"],
  [0x1248, "qw"],
  [0x1250, "q"],
  [0x1258, "qw"],
  [0x1260, "b"],
  [0x1268, "v"],
  [0x1270, "t"],
  [0x1278, "ch"],
  [0x1280, "h"],
  [0x1288, "hw"],
  [0x1290, "n"],
  [0x1298, "ny"],
  [0x12a0, "", true],
  [0x12a8, "k"],
  [0x12b0, "kw"],
  [0x12b8, "h"],
  [0x12c0, "hw"],
  [0x12c8, "w"],
  [0x12d0, "", true],
  [0x12d8, "z"],
  [0x12e0, "zh"],
  [0x12e8, "y"],
  [0x12f0, "d"],
  [0x12f8, "d"],
  [0x1300, "j"],
  [0x1308, "g"],
  [0x1310, "gw"],
  [0x1318, "g"],
  [0x1320, "t"],
  [0x1328, "ch"],
  [0x1330, "p"],
  [0x1338, "ts"],
  [0x1340, "ts"],
  [0x1348, "f"],
  [0x1350, "p"],
];

const MAP: Map<number, string> = (() => {
  const m = new Map<number, string>();
  for (const [base, consonant, isVowelCarrier] of FAMILIES) {
    for (let order = 0; order < 8; order++) {
      const latin = isVowelCarrier
        ? GLOTTAL_VOWELS[order]
        : consonant + VOWELS[order];
      m.set(base + order, latin);
    }
  }
  // Ethiopic wordspace and punctuation → plain space.
  for (let cp = 0x1360; cp <= 0x1368; cp++) m.set(cp, " ");
  return m;
})();

/** Transliterate Ethiopic script to Latin; other characters pass through. */
export function translit(s: string): string {
  let out = "";
  for (const ch of s) {
    const mapped = MAP.get(ch.codePointAt(0)!);
    out += mapped !== undefined ? mapped : ch;
  }
  return out;
}

/**
 * Normalize text (Ge'ez or Latin) for search matching:
 * transliterate, lowercase, fold common spelling variants, strip punctuation.
 */
export function normalizeForSearch(s: string): string {
  return translit(s)
    .toLowerCase()
    .replace(/gn/g, "ny")
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Consonant skeleton: normalized text with vowels removed. Latin spellings
 * of Amharic words vary mostly in vowels ("eyulign" vs "eyulny"), so the
 * skeleton is a forgiving fallback match.
 */
export function skeleton(s: string): string {
  return normalizeForSearch(s).replace(/[aeiou]/g, "");
}

/** The stored searchable text for a song: full normalization + skeleton. */
export function buildSearchText(...parts: Array<string | null | undefined>) {
  const joined = parts.filter(Boolean).join(" ");
  return `${normalizeForSearch(joined)} | ${skeleton(joined)}`;
}
