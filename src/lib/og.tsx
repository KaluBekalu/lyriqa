import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

const PAPER = "#f6efe0";
const INK = "#241c12";
const ACCENT = "#96271a";
const GOLD = "#b9872c";

// Satori can't read woff2, so the Ethiopic face is fetched as TTF from Google
// Fonts once per server instance. If that fails the image still renders —
// callers pass a Latin fallback for the headline.
let fontPromise: Promise<ArrayBuffer | null> | null = null;
export function loadEthiopicFont(): Promise<ArrayBuffer | null> {
  if (!fontPromise) {
    fontPromise = (async () => {
      try {
        // No browser User-Agent on purpose: Google serves TTF to unknown
        // clients and woff2 (which Satori can't parse) to browsers.
        const css = await fetch(
          "https://fonts.googleapis.com/css2?family=Noto+Serif+Ethiopic:wght@700&display=swap",
          { headers: { "User-Agent": "lyriqa-og/1.0" } },
        ).then((r) => r.text());
        const url = css.match(/src:\s*url\(([^)]+)\)\s*format\('(?:truetype|opentype)'\)/)?.[1];
        if (!url) return null;
        return await fetch(url).then((r) => (r.ok ? r.arrayBuffer() : null));
      } catch {
        return null;
      }
    })();
  }
  return fontPromise;
}

const ETHIOPIC = /[ሀ-፿]/;

type Props = {
  /** Headline; may contain Ge'ez script. */
  title: string;
  /** Used instead of `title` when the Ethiopic font is unavailable. */
  titleLatin?: string | null;
  subtitle?: string | null;
  kicker?: string | null;
};

export async function renderOg({ title, titleLatin, subtitle, kicker }: Props) {
  const font = await loadEthiopicFont();
  const needsEthiopic = ETHIOPIC.test(`${title}${subtitle ?? ""}${kicker ?? ""}`);
  const headline = !font && needsEthiopic && titleLatin ? titleLatin : title;
  const sub = !font && subtitle && ETHIOPIC.test(subtitle) ? null : subtitle;
  const kick = !font && kicker && ETHIOPIC.test(kicker) ? null : kicker;
  const size = headline.length > 40 ? 56 : headline.length > 24 ? 72 : 88;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: PAPER,
          color: INK,
          padding: 64,
          fontFamily: font ? "Ethiopic, serif" : "serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 12,
              background: INK,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: PAPER,
              fontSize: 40,
              fontWeight: 700,
            }}
          >
            {font ? "ሊ" : "L"}
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 34, fontWeight: 700 }}>Lyriqa</div>
            {kick && (
              <div style={{ fontSize: 20, color: "#6b5d48", letterSpacing: 2 }}>{kick}</div>
            )}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ width: 120, height: 6, background: ACCENT }} />
          <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.15 }}>{headline}</div>
          {sub && <div style={{ fontSize: 32, color: "#6b5d48" }}>{sub}</div>}
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderTop: `3px solid ${GOLD}`,
            paddingTop: 20,
            fontSize: 22,
            color: "#6b5d48",
          }}
        >
          <span>lyriqa.tibeblabs.com</span>
          <span style={{ color: ACCENT }}>{font ? "፨ ፨ ፨" : "· · ·"}</span>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: font
        ? [{ name: "Ethiopic", data: font, weight: 700, style: "normal" }]
        : undefined,
    },
  );
}
