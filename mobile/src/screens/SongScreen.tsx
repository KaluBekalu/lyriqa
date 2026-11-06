import type { SongDetail } from "@lyriqa/core";
import { useKeepAwake } from "expo-keep-awake";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { EVENTS, track } from "@/analytics";
import { BackRow } from "@/components/BackRow";
import { Chip } from "@/components/Chip";
import { LyricsView } from "@/components/LyricsView";
import { QueryState } from "@/components/QueryState";
import { ReaderToolbar } from "@/components/ReaderToolbar";
import { Rule } from "@/components/Rule";
import { ScriptText } from "@/components/ScriptText";
import { useSong } from "@/hooks/useSong";
import { correctionWebUrl, hostOf } from "@/lib/links";
import { useRecents } from "@/store/recents";
import { useSettings } from "@/store/settings";
import { space, useTheme } from "@/theme/styles";

export function SongScreen() {
  const t = useTheme();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const query = useSong(slug);
  const { data } = query;
  const keepAwake = useSettings((s) => s.keepAwake);
  const pushRecent = useRecents((s) => s.push);

  useEffect(() => {
    if (data) pushRecent(data);
  }, [data, pushRecent]);

  // Once per slug, not per refetch.
  useEffect(() => {
    if (!data) return;
    track(EVENTS.songViewed, {
      slug: data.slug,
      artist: data.artist.slug,
      language: data.language.code,
      lyrics_visible: data.lyricsVisible,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- fire on slug change only
  }, [data?.slug]);

  return (
    <View style={t.layout.screen} testID="song-screen">
      {keepAwake && data ? <KeepAwake /> : null}
      <BackRow right={data ? <ReaderToolbar song={data} /> : undefined} />
      <QueryState query={query}>{(song) => <SongBody song={song} />}</QueryState>
    </View>
  );
}

/** Hooks can't be conditional; mount this only while the user wants the screen on. */
function KeepAwake() {
  useKeepAwake();
  return null;
}

function SongBody({ song }: { song: SongDetail }) {
  const t = useTheme();
  const { t: tr } = useTranslation();
  const font = useSettings((s) => s.font);
  const textScale = useSettings((s) => s.textScale);
  return (
    <ScrollView contentContainerStyle={local.content}>
      <ScriptText kind="serifBold" style={t.text.pageTitle} maxFontSizeMultiplier={1.5}>
        {song.title}
      </ScriptText>
      {song.titleLatin ? <ScriptText kind="ui" style={t.text.bodyMuted}>{song.titleLatin}</ScriptText> : null}
      <View style={[t.layout.titleLine, local.metaRow]}>
        <Pressable onPress={() => router.push(`/artists/${song.artist.slug}`)} accessibilityRole="link">
          <ScriptText kind="uiMedium" style={t.text.link}>{song.artist.name}</ScriptText>
        </Pressable>
        {song.album ? (
          <Pressable onPress={() => router.push(`/albums/${song.album!.slug}`)} accessibilityRole="link">
            <ScriptText kind="ui" style={t.text.meta}>{` · ${song.album.title}`}</ScriptText>
          </Pressable>
        ) : null}
      </View>
      <View style={[t.layout.chips, local.chips]}>
        <Chip label={song.language.name} />
        {song.categories.map((c) => (
          <Chip key={c.slug} label={c.name} onPress={() => router.push(`/categories/${c.slug}`)} />
        ))}
      </View>
      <Rule inset={0} />
      <View style={local.lyrics}>
        {song.body !== undefined ? (
          <LyricsView body={song.body} font={font} textScale={textScale} />
        ) : (
          <Text style={t.text.bodyMuted}>{tr("song.lyricsUnavailable")}</Text>
        )}
      </View>
      <Rule inset={0} />
      <View style={local.footer}>
        {song.youtubeUrl ? <FooterLink label={tr("song.watchOnYouTube")} onPress={() => Linking.openURL(song.youtubeUrl!)} /> : null}
        {song.sourceUrl ? (
          <FooterLink label={`${tr("song.source")}: ${hostOf(song.sourceUrl)}`} onPress={() => Linking.openURL(song.sourceUrl!)} />
        ) : null}
        <FooterLink label={tr("song.suggestCorrection")} onPress={() => Linking.openURL(correctionWebUrl(song.slug))} />
      </View>
    </ScrollView>
  );
}

function FooterLink({ label, onPress }: { label: string; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="link" style={local.footerLink}>
      <Text style={t.text.link}>{label}</Text>
    </Pressable>
  );
}

const local = StyleSheet.create({
  content: { paddingHorizontal: space.lg, paddingBottom: space.xxl * 2 },
  metaRow: { marginTop: space.md },
  chips: { paddingHorizontal: 0, marginTop: space.md, marginBottom: space.lg },
  lyrics: { paddingVertical: space.xl },
  footer: { paddingTop: space.lg, gap: space.md },
  footerLink: { paddingVertical: space.xs },
});
