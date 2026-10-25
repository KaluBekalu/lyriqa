import type { ArtistSummary } from "@lyriqa/core";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { useTheme } from "@/theme/styles";

import { InitialTile } from "./InitialTile";
import { ScriptText } from "./ScriptText";

type Props = {
  artist: ArtistSummary;
  onPress: (artist: ArtistSummary) => void;
  /** Home page variant: initial tile + song count only. */
  tile?: boolean;
};

/** The web's artist row: Ge'ez name, Latin beside, choir badge, counts on the right. */
export function ArtistRow({ artist, onPress, tile }: Props) {
  const t = useTheme();
  const { t: tr } = useTranslation();
  const counts = tile
    ? tr("web:home.artistSongCount", { count: artist.songCount })
    : tr("web:artistsPage.songAlbumCount", { songs: artist.songCount, albums: artist.albumCount });
  return (
    <Pressable
      onPress={() => onPress(artist)}
      style={({ pressed }) => [t.layout.row, pressed && t.layout.rowPressed]}
      accessibilityRole="button"
    >
      {tile ? <InitialTile slug={artist.slug} name={artist.name} testID={`tile-${artist.slug}`} /> : null}
      <View style={[t.layout.titleLine, local.main]}>
        <ScriptText kind="serifBold" style={t.text.itemTitle}>{artist.name}</ScriptText>
        {!tile && artist.nameLatin !== artist.name ? <Text style={t.text.latin}>{artist.nameLatin}</Text> : null}
        {!tile && artist.type === "CHOIR" ? <Text style={t.text.badge}>{tr("web:artistsPage.choirBadge")}</Text> : null}
      </View>
      <Text style={[t.text.small, local.counts]}>{counts}</Text>
    </Pressable>
  );
}

const local = StyleSheet.create({
  main: { flex: 1 },
  counts: { textAlign: "right" },
});
