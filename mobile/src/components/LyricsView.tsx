import {
  byTypeMap,
  numberVerses,
  parseLyrics,
  sectionDisplay,
  STATIC_SECTION_TYPES,
  type SectionTypeRow,
} from "@lyriqa/core";
import { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";

import { readerFontFamily } from "@/theme/fonts";
import { colorForToken, colors, space, type, type ReaderFont } from "@/theme/tokens";

import { Kicker } from "./Kicker";

type Props = {
  body: string;
  font: ReaderFont;
  textScale: number;
  /** Section registry; defaults to the bundled static list (an API overlay can replace it). */
  types?: SectionTypeRow[];
};

const INDENT_STEP = 22;
const LINE_HEIGHT = 1.7;
export const MAX_FONT_SCALE = 1.5;

/** Renders a lyric body with the website's section semantics and styling. */
export function LyricsView({ body, font, textScale, types = STATIC_SECTION_TYPES }: Props) {
  const sections = useMemo(() => {
    const byType = byTypeMap(types);
    return numberVerses(parseLyrics(body, types)).map((s) => ({ s, d: sectionDisplay(s, byType) }));
  }, [body, types]);

  const fontSize = type.body * 1.15 * textScale;

  return (
    <View style={styles.root}>
      {sections.map(({ s, d }, i) => {
        if (s.lines.length === 0 && !d.label) return null;
        const lineStyle = {
          fontFamily: readerFontFamily(font, d.bold),
          fontSize,
          lineHeight: fontSize * LINE_HEIGHT,
          fontStyle: d.italic ? ("italic" as const) : ("normal" as const),
          textDecorationLine: d.underline ? ("underline" as const) : ("none" as const),
        };
        return (
          <View
            key={i}
            testID={`section-${s.type}`}
            style={[
              styles.section,
              d.highlight && styles.highlight,
              d.indent > 0 && { marginLeft: d.indent * INDENT_STEP },
            ]}
          >
            {d.label ? (
              <Kicker testID="section-label" style={[styles.label, { color: colorForToken(d.color) ?? colors.muted }]}>
                {d.label}
              </Kicker>
            ) : null}
            {s.lines.map((line, j) => (
              <Text
                key={j}
                testID="lyric-line"
                style={[styles.line, lineStyle]}
                maxFontSizeMultiplier={MAX_FONT_SCALE}
              >
                {line}
              </Text>
            ))}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: space.xl },
  section: {},
  highlight: {
    borderLeftWidth: 3,
    borderLeftColor: colors.accent,
    backgroundColor: colors.paperDeep,
    paddingVertical: space.md,
    paddingLeft: space.lg,
    paddingRight: space.md,
  },
  label: { paddingHorizontal: 0, paddingTop: 0, paddingBottom: space.sm },
  line: { color: colors.ink },
});
