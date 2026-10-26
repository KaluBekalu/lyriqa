import type { AlbumDetail, ArtistAlbum } from "@lyriqa/core";
import { useQuery } from "@tanstack/react-query";
import { router, useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { getAlbum, getArtist } from "@/api/catalog";
import { qk } from "@/api/keys";
import { BackRow } from "@/components/BackRow";
import { DetailHero } from "@/components/DetailHero";
import { InitialTile } from "@/components/InitialTile";
import { QueryState } from "@/components/QueryState";
import { Rule } from "@/components/Rule";
import { ScriptText } from "@/components/ScriptText";
import { SectionHeading } from "@/components/SectionHeading";
import { SongRow } from "@/components/SongRow";
import { StatStrip } from "@/components/StatsRow";
import { albumCorrectionWebUrl } from "@/lib/links";
import { space, useTheme } from "@/theme/styles";

export function AlbumScreen() {
  const t = useTheme();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const album = useQuery({ queryKey: qk.album(slug), queryFn: () => getAlbum(slug) });
  return (
    <View style={t.layout.screen} testID="album-screen">
      <BackRow />
      <QueryState query={album}>{(data) => <AlbumBody album={data} />}</QueryState>
    </View>
  );
}

function AlbumBody({ album }: { album: AlbumDetail }) {
  const t = useTheme();
  const { t: tr } = useTranslation();
  // Other albums come from the artist detail, which is usually cached from the artist screen.
  const artist = useQuery({ queryKey: qk.artist(album.artist.slug), queryFn: () => getArtist(album.artist.slug) });
  const others = artist.data?.albums.filter((a) => a.slug !== album.slug) ?? [];
  const kicker = [tr("web:albumPage.label"), album.year].filter(Boolean).join(" · ");
  const count = album.songs.length;

  return (
    <ScrollView contentContainerStyle={local.content}>
      <DetailHero
        tile={<InitialTile slug={album.slug} name={album.title} imageUrl={album.coverUrl} size={96} band shadow testID="album-cover" />}
        kicker={kicker}
        title={album.title}
        sub={album.titleLatin}
      />
      <Pressable
        onPress={() => router.push(`/artists/${album.artist.slug}`)}
        accessibilityRole="link"
        style={({ pressed }) => [local.artist, pressed && local.pressed]}
      >
        <InitialTile slug={album.artist.slug} name={album.artist.name} size={32} />
        <ScriptText kind="uiMedium" style={t.text.label}>{album.artist.name}</ScriptText>
        <Text style={t.text.meta}>→</Text>
      </Pressable>
      <StatStrip align="start" cells={[{ value: count, label: tr("web:stats.songs", { count }) }]} />

      <View style={local.section}>
        <SectionHeading title={tr("web:albumPage.tracksTitle")} sub={tr("web:albumPage.tracksSub")} />
        {album.songs.map((song, i) => (
          <View key={song.slug}>
            {i > 0 ? <Rule /> : null}
            <SongRow
              song={song}
              showTrackNo
              showArtist={false}
              showLanguage={false}
              onPress={(s) => router.push(`/songs/${s.slug}`)}
            />
          </View>
        ))}
        <Pressable onPress={() => Linking.openURL(albumCorrectionWebUrl(album.slug))} accessibilityRole="link" style={local.correction}>
          <Text style={t.text.link}>{tr("web:albumPage.suggestCorrection")}</Text>
        </Pressable>
      </View>

      {others.length > 0 ? (
        <View style={local.section}>
          <SectionHeading title={tr("web:albumPage.moreFrom", { name: album.artist.name })} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={local.shelf}>
            {others.map((a) => (
              <AlbumCard key={a.slug} album={a} />
            ))}
          </ScrollView>
        </View>
      ) : null}
    </ScrollView>
  );
}

function AlbumCard({ album }: { album: ArtistAlbum }) {
  const t = useTheme();
  return (
    <Pressable onPress={() => router.push(`/albums/${album.slug}`)} accessibilityRole="link" style={local.card}>
      <InitialTile slug={album.slug} name={album.title} imageUrl={album.coverUrl} size={112} band shadow />
      <ScriptText kind="serifBold" style={[t.text.itemTitle, local.cardTitle]} numberOfLines={2}>
        {album.title}
      </ScriptText>
      {album.year ? <Text style={t.text.small}>{album.year}</Text> : null}
    </Pressable>
  );
}

const local = StyleSheet.create({
  content: { paddingBottom: space.xxl * 2 },
  artist: { flexDirection: "row", alignItems: "center", gap: space.md, marginHorizontal: space.lg, marginTop: space.lg, alignSelf: "flex-start" },
  pressed: { opacity: 0.6 },
  section: { marginTop: space.xxl },
  correction: { paddingHorizontal: space.lg, paddingTop: space.lg },
  shelf: { paddingHorizontal: space.lg, gap: space.lg },
  card: { width: 116 },
  cardTitle: { fontSize: 15, lineHeight: 21, marginTop: space.sm },
});
