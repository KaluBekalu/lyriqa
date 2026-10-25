// The app's one stylesheet. Every colour and typeface decision lives here;
// components compose these and keep only layout numbers of their own.
//
//   const t = useTheme();
//   <Text style={t.text.itemTitle}>…</Text>
//
// `t` is rebuilt only when the palette (light/dark), the reader face or the UI language changes.
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet } from "react-native";

import { useReaderFont } from "./fonts";
import { type Palette, useColors } from "./theme";
import { fontFamilies, space } from "./tokens";

export { space };

type Faces = {
  /** Reader face (user's Ethiopic pick). */
  serif: string;
  serifBold: string;
  /** UI face: Noto Sans Ethiopic, or Inter when the app language is English. */
  ui: string;
  uiMedium: string;
};

/** Which face a content string takes; the Latin counterpart is `latinFaces[kind]`. */
export type FaceKind = keyof Faces;

export const latinFaces: Record<FaceKind, string> = {
  serif: fontFamilies.latinSerif,
  serifBold: fontFamilies.latinSerifBold,
  ui: fontFamilies.latinSans,
  uiMedium: fontFamilies.latinSansMedium,
};

function build(c: Palette, f: Faces) {
  const { serif, serifBold, ui, uiMedium } = f;
  const text = StyleSheet.create({
    // ── serif (reader face) ──
    hero: { fontFamily: serifBold, fontSize: 44, lineHeight: 56, color: c.ink, textAlign: "center" },
    pageTitle: { fontFamily: serifBold, fontSize: 30, lineHeight: 40, color: c.ink },
    sectionTitle: { fontFamily: serifBold, fontSize: 22, color: c.ink },
    itemTitle: { fontFamily: serifBold, fontSize: 18, lineHeight: 26, color: c.ink },
    serif: { fontFamily: serif, fontSize: 17, lineHeight: 26, color: c.ink },
    serifMuted: { fontFamily: serif, fontSize: 15, lineHeight: 22, color: c.muted },
    ornament: { fontFamily: serif, fontSize: 14, color: c.accent },
    stat: { fontFamily: serifBold, fontSize: 30, color: c.accent },
    gutter: { fontFamily: serif, fontSize: 13, color: c.accentSoft, width: 18, textAlign: "right" },
    // ── sans (UI face) ──
    body: { fontFamily: ui, fontSize: 17, lineHeight: 24, color: c.ink },
    bodyMuted: { fontFamily: ui, fontSize: 17, lineHeight: 24, color: c.muted },
    latin: { fontFamily: fontFamilies.latinSans, fontSize: 13, color: c.muted },
    meta: { fontFamily: ui, fontSize: 13, color: c.muted },
    small: { fontFamily: ui, fontSize: 12, color: c.muted },
    label: { fontFamily: uiMedium, fontSize: 15, color: c.ink },
    link: { fontFamily: uiMedium, fontSize: 14, color: c.accent },
    linkSmall: { fontFamily: uiMedium, fontSize: 12, color: c.accent },
    kicker: { fontFamily: uiMedium, fontSize: 11, letterSpacing: 2, textTransform: "uppercase", color: c.muted },
    kickerSmall: { fontFamily: ui, fontSize: 10, letterSpacing: 2, textTransform: "uppercase", color: c.muted },
    badge: {
      fontFamily: ui,
      fontSize: 10,
      color: c.muted,
      borderWidth: 1,
      borderColor: c.muted,
      paddingHorizontal: 5,
      paddingVertical: 1,
    },
    badgeGold: { color: c.gold, borderColor: c.gold },
    input: { fontFamily: ui, fontSize: 17, color: c.ink, paddingVertical: 4 },
  });

  const layout = StyleSheet.create({
    screen: { flex: 1, backgroundColor: c.paper },
    row: { flexDirection: "row", alignItems: "center", paddingHorizontal: space.lg, paddingVertical: space.md, gap: space.md },
    rowTop: { alignItems: "flex-start" },
    rowPressed: { backgroundColor: c.paperDeep },
    /** Title + Latin + badges wrapping on one baseline. */
    titleLine: { flexDirection: "row", flexWrap: "wrap", alignItems: "baseline", gap: space.sm },
    chips: { flexDirection: "row", flexWrap: "wrap", gap: space.sm, paddingHorizontal: space.lg },
    rule: { height: StyleSheet.hairlineWidth, backgroundColor: c.rule },
    ruleInk: { height: 2, backgroundColor: c.ink },
    ruleAccent: { height: 1, backgroundColor: c.accent },
    centered: { padding: space.xl, alignItems: "center", gap: space.md },
    menu: { backgroundColor: c.paper, borderWidth: 1, borderColor: c.rule },
    menuHeading: { paddingHorizontal: space.md, paddingTop: space.sm, paddingBottom: space.xs, borderBottomWidth: 1, borderBottomColor: c.rule },
  });

  const control = StyleSheet.create({
    /** Thin ink-outlined button (web `.btn`). */
    outline: { alignSelf: "flex-start", borderWidth: 1.5, borderColor: c.ink, paddingHorizontal: space.md, paddingVertical: space.sm },
    outlineText: { fontFamily: uiMedium, fontSize: 13, color: c.ink },
    /** Square filter pill; active is inverted. */
    pill: { borderWidth: 1.5, borderColor: c.ink, paddingHorizontal: space.md, paddingVertical: space.xs, backgroundColor: c.paper },
    pillActive: { backgroundColor: c.ink },
    pillText: { fontFamily: uiMedium, fontSize: 13, color: c.ink },
    pillTextActive: { color: c.paper },
    /** Soft tag with a hairline rule border (web `.chip`). */
    chip: { flexDirection: "row", alignItems: "baseline", gap: 6, borderWidth: 1, borderColor: c.rule, paddingHorizontal: space.sm, paddingVertical: 4 },
    chipText: { fontFamily: ui, fontSize: 13, color: c.ink },
    /** Ruled text field (web InstantSearch). */
    field: { flexDirection: "row", alignItems: "center", gap: space.sm, borderWidth: 1.5, borderColor: c.ink, backgroundColor: c.paper, paddingHorizontal: space.md, paddingVertical: space.sm },
    /** Icon/text button in toolbars. */
    tool: { paddingHorizontal: space.sm, paddingVertical: space.xs },
    toolText: { fontFamily: uiMedium, fontSize: 15, color: c.ink },
    toolActive: { color: c.accent },
    /** Boxed card with the web's hard offset shadow. */
    card: { borderWidth: 1.5, borderColor: c.ink, backgroundColor: c.paper, padding: space.md, shadowColor: c.ink, shadowOffset: { width: 4, height: 4 }, shadowOpacity: 1, shadowRadius: 0 },
    /** Chorus block: accent bar on deep paper. */
    highlight: { borderLeftWidth: 3, borderLeftColor: c.accent, backgroundColor: c.paperDeep, paddingVertical: space.md, paddingLeft: space.lg, paddingRight: space.md },
  });

  return { colors: c, faces: f, serif, serifBold, ui, uiMedium, text, layout, control };
}

export type Theme = ReturnType<typeof build>;

export function useTheme(): Theme {
  const colors = useColors();
  const rf = useReaderFont();
  const { i18n } = useTranslation();
  const latinUi = i18n.language === "en";
  return useMemo(
    () =>
      build(colors, {
        serif: rf.regular,
        serifBold: rf.bold,
        ui: latinUi ? fontFamilies.latinSans : fontFamilies.ui,
        uiMedium: latinUi ? fontFamilies.latinSansMedium : fontFamilies.uiMedium,
      }),
    [colors, rf.regular, rf.bold, latinUi],
  );
}

/** Masthead inks are brand, not theme: fixed in both modes. */
export const brand = { band: "#2a1e14", paper: "#f6efe0", gold: "#b9872c", red: "#96271a", ink: "#241c12", green: "#44603c" } as const;
