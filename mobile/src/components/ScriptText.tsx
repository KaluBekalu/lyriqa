import { Text, type TextProps } from "react-native";

import { scriptRuns } from "@/theme/fonts";
import { type FaceKind, latinFaces, useTheme } from "@/theme/styles";

type Props = Omit<TextProps, "children"> & {
  children: string;
  /** Which theme face the Ge'ez runs use; Latin runs take its Latin counterpart. */
  kind: FaceKind;
  /** Explicit Ge'ez face instead of the theme's (LyricsView renders a given reader font). */
  face?: string;
};

/**
 * Text whose Latin runs (English titles, numbers, "Lyriqa") render in the
 * Latin pair while Ge'ez keeps the reader/UI face — the mobile stand-in for
 * the web's unicode-range font stack. Use it for any content string that may
 * carry either script. Pass the base style as usual; only fontFamily is overridden.
 */
export function ScriptText({ children, kind, face, ...rest }: Props) {
  const t = useTheme();
  const runs = scriptRuns(children);
  const base = face ?? t.faces[kind];
  if (runs.length === 1) {
    return (
      <Text {...rest} style={[rest.style, { fontFamily: runs[0].latin ? latinFaces[kind] : base }]}>
        {children}
      </Text>
    );
  }
  return (
    <Text {...rest} style={[rest.style, { fontFamily: base }]}>
      {runs.map((r, i) =>
        r.latin ? (
          <Text key={i} style={{ fontFamily: latinFaces[kind] }}>
            {r.text}
          </Text>
        ) : (
          r.text
        ),
      )}
    </Text>
  );
}
