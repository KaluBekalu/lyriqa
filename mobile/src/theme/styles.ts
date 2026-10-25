// The app's one stylesheet. Every colour and typeface decision lives here;
// components compose these and keep only layout numbers of their own.
//
//   const t = useTheme();
//   <Text style={t.text.itemTitle}>…</Text>
//
// `t` is rebuilt only when the palette (light/dark) or the reader face changes.
import { useMemo } from "react";
import { StyleSheet } from "react-native";

import { useReaderFont } from "./fonts";
import { type Palette, useColors } from "./theme";
import { fontFamilies, space } from "./tokens";

export { space };

function build(c: Palette, serif: string, serifBold: string) {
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
    body: { fontFamily: fontFamilies.ui, fontSize: 17, lineHeight: 24, color: c.ink },
    bodyMuted: { fontFamily: fontFamilies.ui, fontSize: 17, lineHeight: 24, color: c.muted },
    latin: { fontFamily: fontFamilies.ui, fontSize: 13, color: c.muted },
    meta: { fontFamily: fontFamilies.ui, fontSize: 13, color: c.muted },
    small: { fontFamily: fontFamilies.ui, fontSize: 12, color: c.muted },
    label: { fontFamily: fontFamilies.uiMedium, fontSize: 15, color: c.ink },
    link: { fontFamily: fontFamilies.uiMedium, fontSize: 14, color: c.accent },
    linkSmall: { fontFamily: fontFamilies.uiMedium, fontSize: 12, color: c.accent },
    kicker: { fontFamily: fontFamilies.uiMedium, fontSize: 11, letterSpacing: 2, textTransform: "uppercase", color: c.muted },
    kickerSmall: { fontFamily: fontFamilies.ui, fontSize: 10, letterSpacing: 2, textTransform: "uppercase", color: c.muted },
    badge: {
      fontFamily: fontFamilies.ui,
      fontSize: 10,
      color: c.muted,
      borderWidth: 1,
      borderColor: c.muted,
      paddingHorizontal: 5,
      paddingVertical: 1,
    },
    badgeGold: { color: c.gold, borderColor: c.gold },
    input: { fontFamily: fontFamilies.ui, fontSize: 17, color: c.ink, paddingVertical: 4 },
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
    outlineText: { fontFamily: fontFamilies.uiMedium, fontSize: 13, color: c.ink },
    /** Square filter pill; active is inverted. */
    pill: { borderWidth: 1.5, borderColor: c.ink, paddingHorizontal: space.md, paddingVertical: space.xs, backgroundColor: c.paper },
    pillActive: { backgroundColor: c.ink },
    pillText: { fontFamily: fontFamilies.uiMedium, fontSize: 13, color: c.ink },
    pillTextActive: { color: c.paper },
    /** Soft tag with a hairline rule border (web `.chip`). */
    chip: { flexDirection: "row", alignItems: "baseline", gap: 6, borderWidth: 1, borderColor: c.rule, paddingHorizontal: space.sm, paddingVertical: 4 },
    chipText: { fontFamily: fontFamilies.ui, fontSize: 13, color: c.ink },
    /** Ruled text field (web InstantSearch). */
    field: { flexDirection: "row", alignItems: "center", gap: space.sm, borderWidth: 1.5, borderColor: c.ink, backgroundColor: c.paper, paddingHorizontal: space.md, paddingVertical: space.sm },
    /** Icon/text button in toolbars. */
    tool: { paddingHorizontal: space.sm, paddingVertical: space.xs },
    toolText: { fontFamily: fontFamilies.uiMedium, fontSize: 15, color: c.ink },
    toolActive: { color: c.accent },
    /** Boxed card with the web's hard offset shadow. */
    card: { borderWidth: 1.5, borderColor: c.ink, backgroundColor: c.paper, padding: space.md, shadowColor: c.ink, shadowOffset: { width: 4, height: 4 }, shadowOpacity: 1, shadowRadius: 0 },
    /** Chorus block: accent bar on deep paper. */
    highlight: { borderLeftWidth: 3, borderLeftColor: c.accent, backgroundColor: c.paperDeep, paddingVertical: space.md, paddingLeft: space.lg, paddingRight: space.md },
  });

  return { colors: c, serif, serifBold, text, layout, control };
}

export type Theme = ReturnType<typeof build>;

export function useTheme(): Theme {
  const colors = useColors();
  const rf = useReaderFont();
  return useMemo(() => build(colors, rf.regular, rf.bold), [colors, rf.regular, rf.bold]);
}

/** Masthead inks are brand, not theme: fixed in both modes. */
export const brand = { band: "#2a1e14", paper: "#f6efe0", gold: "#b9872c", red: "#96271a", ink: "#241c12", green: "#44603c" } as const;
