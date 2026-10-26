import { COVER_PALETTE, coverColors } from "@lyriqa/core";
import { Image, StyleSheet, View } from "react-native";

import { useTheme } from "@/theme/styles";

import { ScriptText } from "./ScriptText";

type Props = {
  slug: string;
  name: string;
  size?: number;
  /** Real artwork; falls back to the initial when absent. */
  imageUrl?: string | null;
  /** Woven tilet strip along the bottom (album covers). */
  band?: boolean;
  /** Letterpress offset shadow, drawn as a View so it matches on Android. */
  shadow?: boolean;
  testID?: string;
};

// Web's .band-telet: red / gold / green blocks split by thin ink lines.
const BAND = [COVER_PALETTE[0].bg, COVER_PALETTE[1].bg, COVER_PALETTE[2].bg];

/** Square tile with the first letter in a deterministic palette ink (web's artist/album initials). */
export function InitialTile({ slug, name, size = 36, imageUrl, band, shadow, testID }: Props) {
  const t = useTheme();
  const { bg, fg } = coverColors(slug);
  const offset = shadow ? Math.max(2, Math.round(size / 32)) : 0;
  const bandH = Math.max(3, Math.round(size / 24));
  const block = Math.max(8, Math.round(size / 8));
  return (
    <View testID={testID} style={{ width: size + offset, height: size + offset }}>
      {shadow ? (
        <View style={[local.shadow, { width: size, height: size, top: offset, left: offset, backgroundColor: t.colors.ink }]} />
      ) : null}
      <View style={[local.tile, { width: size, height: size, backgroundColor: bg, borderColor: t.colors.ink }]}>
        {imageUrl ? (
          <Image source={{ uri: imageUrl }} style={StyleSheet.absoluteFill} accessibilityIgnoresInvertColors />
        ) : (
          <ScriptText kind="serifBold" style={{ color: fg, fontSize: size * 0.5 }}>
            {name.slice(0, 1)}
          </ScriptText>
        )}
        {band ? (
          <View style={[local.band, { height: bandH }]}>
            {Array.from({ length: Math.ceil(size / block) }, (_, i) => (
              <View key={i} style={{ width: block, backgroundColor: BAND[i % BAND.length], borderRightWidth: 1, borderRightColor: t.colors.ink }} />
            ))}
          </View>
        ) : null}
      </View>
    </View>
  );
}

const local = StyleSheet.create({
  tile: { alignItems: "center", justifyContent: "center", borderWidth: 1.5, overflow: "hidden" },
  shadow: { position: "absolute" },
  band: { position: "absolute", left: 0, right: 0, bottom: 0, flexDirection: "row", opacity: 0.9 },
});
