import type { SongSummary } from "@lyriqa/core";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { useTheme } from "@/theme/styles";

import { ScriptText } from "./ScriptText";

type Props = {
  song: SongSummary;
  onPress: (song: SongSummary) => void;
  /** 1-based position shown in the accent gutter (web's numbered lists). */
  index?: number;
  /** Track number prefix (album pages). */
  showTrackNo?: boolean;
  showLanguage?: boolean;
  showArtist?: boolean;
};

/** The web's SongRow: bold Ge'ez title, Latin beside it, badges, artist on the right. */
export function SongRow({ song, onPress, index, showTrackNo, showLanguage = true, showArtist = true }: Props) {
  const t = useTheme();
  const { t: tr } = useTranslation();
  const gutter = showTrackNo && song.trackNo != null ? `${song.trackNo}.` : index !== undefined ? String(index) : null;
  return (
    <Pressable
      onPress={() => onPress(song)}
      style={({ pressed }) => [t.layout.row, t.layout.rowTop, pressed && t.layout.rowPressed]}
      accessibilityRole="button"
    >
      {gutter !== null ? (
        <Text style={[t.text.gutter, local.gutter]} testID="row-index">
          {gutter}
        </Text>
      ) : null}
      <View style={[t.layout.titleLine, local.main]}>
        <ScriptText kind="serifBold" style={t.text.itemTitle}>{song.title}</ScriptText>
        {song.titleLatin ? <Text style={t.text.latin}>{song.titleLatin}</Text> : null}
        {showLanguage ? <Text style={t.text.badge}>{song.language.name}</Text> : null}
        {!song.lyricsVisible ? <Text style={[t.text.badge, t.text.badgeGold]}>{tr("web:badges.noLyrics")}</Text> : null}
      </View>
      {showArtist ? (
        <ScriptText kind="ui" style={[t.text.meta, local.artist]} numberOfLines={1}>
          {song.artist.name}
        </ScriptText>
      ) : null}
    </Pressable>
  );
}

const local = StyleSheet.create({
  gutter: { paddingTop: 4 },
  main: { flex: 1 },
  artist: { maxWidth: "38%", paddingTop: 5, textAlign: "right" },
});
