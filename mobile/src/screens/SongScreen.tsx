import type { SongDetail } from "@lyriqa/core";
import { useKeepAwake } from "expo-keep-awake";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { ApiError } from "@/api/client";
import { BackRow } from "@/components/BackRow";
import { Chip } from "@/components/Chip";
import { ErrorState } from "@/components/ErrorState";
import { LyricsView } from "@/components/LyricsView";
import { ReaderToolbar } from "@/components/ReaderToolbar";
import { Rule } from "@/components/Rule";
import { useSong } from "@/hooks/useSong";
import { hostOf, songWebUrl } from "@/lib/links";
import { useRecents } from "@/store/recents";
import { useSettings } from "@/store/settings";
import { readerFontFamily } from "@/theme/fonts";
import { colors, fontFamilies, space, type } from "@/theme/tokens";

export function SongScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { t } = useTranslation();
  const { data, error, isPending, refetch } = useSong(slug);
  const font = useSettings((s) => s.font);
  const textScale = useSettings((s) => s.textScale);
  const pushRecent = useRecents((s) => s.push);

  useEffect(() => {
    if (data) pushRecent(data);
  }, [data, pushRecent]);

  const keepAwake = useSettings((s) => s.keepAwake);

  return (
    <View style={styles.root} testID="song-screen">
      {keepAwake && data ? <KeepAwake /> : null}
      <BackRow right={data ? <ReaderToolbar song={data} /> : undefined} />
      {isPending ? (
        <ActivityIndicator color={colors.accent} style={styles.spinner} />
      ) : error && !data ? (
        error instanceof ApiError && error.status === 404 ? (
          <Text style={styles.notFound}>{t("common.notFound")}</Text>
        ) : (
          <ErrorState error={error} onRetry={() => refetch()} />
        )
      ) : data ? (
        <SongBody song={data} font={font} textScale={textScale} />
      ) : null}
    </View>
  );
}

/** Hooks can't be conditional; mount this only while the user wants the screen on. */
function KeepAwake() {
  useKeepAwake();
  return null;
}

function SongBody({ song, font, textScale }: { song: SongDetail; font: ReturnType<typeof useSettings.getState>["font"]; textScale: number }) {
  const { t } = useTranslation();
  const metaLine = [song.album?.title].filter(Boolean).join(" · ");
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={[styles.title, { fontFamily: readerFontFamily(font, true) }]} maxFontSizeMultiplier={1.5}>
        {song.title}
      </Text>
      {song.titleLatin ? <Text style={styles.titleLatin}>{song.titleLatin}</Text> : null}
      <View style={styles.metaRow}>
        <Pressable onPress={() => router.push(`/artists/${song.artist.slug}`)} accessibilityRole="link">
          <Text style={styles.artist}>{song.artist.name}</Text>
        </Pressable>
        {song.album ? (
          <Pressable onPress={() => router.push(`/albums/${song.album!.slug}`)} accessibilityRole="link">
            <Text style={styles.meta}> · {metaLine}</Text>
          </Pressable>
        ) : null}
      </View>
      <View style={styles.chips}>
        <Chip label={song.language.name} />
        {song.categories.map((c) => (
          <Chip key={c.slug} label={c.name} onPress={() => router.push(`/categories/${c.slug}`)} />
        ))}
      </View>
      <Rule inset={0} />
      <View style={styles.lyrics}>
        {song.body !== undefined ? (
          <LyricsView body={song.body} font={font} textScale={textScale} />
        ) : (
          <Text style={styles.notice}>{t("song.lyricsUnavailable")}</Text>
        )}
      </View>
      <Rule inset={0} />
      <View style={styles.footer}>
        {song.youtubeUrl ? (
          <FooterLink label={t("song.watchOnYouTube")} onPress={() => Linking.openURL(song.youtubeUrl!)} />
        ) : null}
        {song.sourceUrl ? (
          <FooterLink
            label={`${t("song.source")}: ${hostOf(song.sourceUrl)}`}
            onPress={() => Linking.openURL(song.sourceUrl!)}
          />
        ) : null}
        <FooterLink label={t("song.suggestCorrection")} onPress={() => Linking.openURL(songWebUrl(song.slug))} />
      </View>
    </ScrollView>
  );
}

function FooterLink({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="link" style={styles.footerLink}>
      <Text style={styles.footerText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.paper },
  spinner: { marginTop: space.xxl },
  notFound: {
    fontFamily: fontFamilies.menbere,
    fontSize: type.title,
    color: colors.ink,
    textAlign: "center",
    marginTop: space.xxl,
  },
  content: { paddingHorizontal: space.lg, paddingBottom: space.xxl * 2 },
  title: { fontFamily: fontFamilies.menbere, fontSize: type.display, color: colors.ink, lineHeight: 40 },
  titleLatin: { fontFamily: fontFamilies.ui, fontSize: type.body, color: colors.muted, marginTop: 2 },
  metaRow: { flexDirection: "row", flexWrap: "wrap", alignItems: "baseline", marginTop: space.md },
  artist: { fontFamily: fontFamilies.uiMedium, fontSize: 15, color: colors.accent },
  meta: { fontFamily: fontFamilies.ui, fontSize: 15, color: colors.muted },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: space.sm, marginTop: space.md, marginBottom: space.lg },
  lyrics: { paddingVertical: space.xl },
  notice: { fontFamily: fontFamilies.ui, fontSize: type.body, color: colors.muted, lineHeight: 26 },
  footer: { paddingTop: space.lg, gap: space.md },
  footerLink: { paddingVertical: space.xs },
  footerText: { fontFamily: fontFamilies.uiMedium, fontSize: 14, color: colors.accent },
});
