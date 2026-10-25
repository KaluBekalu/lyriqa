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
import { space, useTheme } from "@/theme/styles";

import { ScriptText } from "./ScriptText";
import { type as typeScale, type ReaderFont } from "@/theme/tokens";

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
  const t = useTheme();
  const sections = useMemo(() => {
    const byType = byTypeMap(types);
    return numberVerses(parseLyrics(body, types)).map((s) => ({ s, d: sectionDisplay(s, byType) }));
  }, [body, types]);

  const fontSize = typeScale.body * 1.15 * textScale;

  return (
    <View style={local.root}>
      {sections.map(({ s, d }, i) => {
        if (s.lines.length === 0 && !d.label) return null;
        const lineStyle = {
          fontSize,
          lineHeight: fontSize * LINE_HEIGHT,
          color: t.colors.ink,
          fontStyle: d.italic ? ("italic" as const) : ("normal" as const),
          textDecorationLine: d.underline ? ("underline" as const) : ("none" as const),
        };
        return (
          <View
            key={i}
            testID={`section-${s.type}`}
            style={[d.highlight && t.control.highlight, d.indent > 0 && { marginLeft: d.indent * INDENT_STEP }]}
          >
            {d.label ? (
              <Text testID="section-label" style={[t.text.kicker, local.label, { color: d.color ? t.colors[d.color] : t.colors.muted }]}>
                {d.label}
              </Text>
            ) : null}
            {s.lines.map((line, j) => (
              <ScriptText key={j} kind={d.bold ? "serifBold" : "serif"} face={readerFontFamily(font, d.bold)} testID="lyric-line" style={lineStyle} maxFontSizeMultiplier={MAX_FONT_SCALE}>
                {line}
              </ScriptText>
            ))}
          </View>
        );
      })}
    </View>
  );
}

const local = StyleSheet.create({
  root: { gap: space.xl },
  label: { paddingBottom: space.sm },
});
