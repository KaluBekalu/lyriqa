import type { ArtistAlbum, ArtistDetail, SongSummary } from "@lyriqa/core";
import { useQuery } from "@tanstack/react-query";
import { router, useLocalSearchParams } from "expo-router";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, SectionList, StyleSheet, Text, View } from "react-native";

import { getArtist } from "@/api/catalog";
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
import { space, useTheme } from "@/theme/styles";

type Section = { album: ArtistAlbum | null; data: SongSummary[] };

/** Albums newest first, each with its tracks in order; songs without an album last. */
export function groupByAlbum(artist: ArtistDetail): Section[] {
  const bySlug = new Map<string, SongSummary[]>();
  const singles: SongSummary[] = [];
  for (const s of artist.songs) {
    if (!s.album) singles.push(s);
    else bySlug.set(s.album.slug, [...(bySlug.get(s.album.slug) ?? []), s]);
  }
  const order = (a: SongSummary, b: SongSummary) => (a.trackNo ?? Infinity) - (b.trackNo ?? Infinity);
  const albums = [...artist.albums]
    .sort((a, b) => (b.year ?? 0) - (a.year ?? 0))
    .map((album) => ({ album, data: (bySlug.get(album.slug) ?? []).sort(order) }))
    .filter((s) => s.data.length > 0);
  return singles.length ? [...albums, { album: null, data: singles }] : albums;
}

export function ArtistScreen() {
  const t = useTheme();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const artist = useQuery({ queryKey: qk.artist(slug), queryFn: () => getArtist(slug) });
  return (
    <View style={t.layout.screen} testID="artist-screen">
      <BackRow />
      <QueryState query={artist}>{(data) => <ArtistBody artist={data} />}</QueryState>
    </View>
  );
}

function ArtistBody({ artist }: { artist: ArtistDetail }) {
  const t = useTheme();
  const { t: tr } = useTranslation();
  const sections = useMemo(() => groupByAlbum(artist), [artist]);
  const songs = artist.songs.length;
  const albums = artist.albums.length;

  return (
    <SectionList
      sections={sections}
      keyExtractor={(s) => s.slug}
      stickySectionHeadersEnabled={false}
      contentContainerStyle={local.content}
      ListHeaderComponent={
        <View>
          <DetailHero
            tile={<InitialTile slug={artist.slug} name={artist.name} imageUrl={artist.imageUrl} size={88} shadow testID="artist-portrait" />}
            kicker={tr(artist.type === "CHOIR" ? "web:artistPage.choir" : "web:artistPage.singer")}
            title={artist.name}
            sub={artist.nameLatin}
          />
          {artist.bio ? <ScriptText kind="serif" style={[t.text.serif, local.bio]}>{artist.bio}</ScriptText> : null}
          <StatStrip
            align="start"
            cells={[
              { value: songs, label: tr("web:stats.songs", { count: songs }) },
              ...(albums > 0 ? [{ value: albums, label: tr("web:stats.albums", { count: albums }) }] : []),
            ]}
          />
          {albums > 0 ? (
            <View style={local.section}>
              <SectionHeading title={tr("web:artistPage.albumsTitle")} sub={tr("web:artistPage.albumsSub")} />
            </View>
          ) : null}
        </View>
      }
      renderSectionHeader={({ section }) =>
        section.album ? (
          <AlbumHeader album={section.album} count={section.data.length} />
        ) : (
          <View style={local.section}>
            <SectionHeading title={tr("web:artistPage.singlesTitle")} sub={tr("web:artistPage.singlesSub")} />
          </View>
        )
      }
      ItemSeparatorComponent={Rule}
      renderItem={({ item, section }) => (
        <SongRow
          song={item}
          showTrackNo={section.album !== null}
          showArtist={false}
          showLanguage={false}
          onPress={(s) => router.push(`/songs/${s.slug}`)}
        />
      )}
    />
  );
}

function AlbumHeader({ album, count }: { album: ArtistAlbum; count: number }) {
  const t = useTheme();
  const { t: tr } = useTranslation();
  const meta = [album.year, tr("web:stats.songCount", { count })].filter(Boolean).join(" · ");
  return (
    <Pressable
      onPress={() => router.push(`/albums/${album.slug}`)}
      accessibilityRole="link"
      style={({ pressed }) => [local.albumHead, { borderBottomColor: t.colors.ink }, pressed && t.layout.rowPressed]}
    >
      <InitialTile slug={album.slug} name={album.title} imageUrl={album.coverUrl} size={56} band shadow />
      <View style={local.albumText}>
        <ScriptText kind="serifBold" style={t.text.itemTitle} numberOfLines={2}>
          {album.title}
        </ScriptText>
        <Text style={t.text.small}>{meta}</Text>
      </View>
      <Text style={t.text.linkSmall}>{tr("web:artistPage.openAlbum")} →</Text>
    </Pressable>
  );
}

const local = StyleSheet.create({
  content: { paddingBottom: space.xxl * 2 },
  bio: { paddingHorizontal: space.lg, marginTop: space.lg },
  section: { marginTop: space.xxl },
  albumHead: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
    marginTop: space.xl,
    marginHorizontal: space.lg,
    paddingBottom: space.md,
    borderBottomWidth: 1.5,
  },
  albumText: { flex: 1, minWidth: 0 },
});
