import Ionicons from "@expo/vector-icons/Ionicons";
import type { SongDetail } from "@lyriqa/core";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Share, StyleSheet, Text, View } from "react-native";

import { songWebUrl } from "@/lib/links";
import { EVENTS, track } from "@/analytics";
import { useFavorites } from "@/store/favorites";
import { useSettings } from "@/store/settings";
import { space, useTheme } from "@/theme/styles";
import { useScheme } from "@/theme/theme";

import { FontMenu } from "./FontMenu";

type IconName = keyof typeof Ionicons.glyphMap;

function ToolButton({ icon, label, onPress, active, text }: {
  icon?: IconName;
  text?: string;
  label: string;
  onPress: () => void;
  active?: boolean;
}) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} hitSlop={6} style={t.control.tool}>
      {icon ? (
        <Ionicons name={icon} size={22} color={active ? t.colors.accent : t.colors.ink} />
      ) : (
        <Text style={[t.control.toolText, active && t.control.toolActive]}>{text}</Text>
      )}
    </Pressable>
  );
}

/** Reading controls for the song screen: size, face, light/dark, favorite, share. */
export function ReaderToolbar({ song }: { song: SongDetail }) {
  const { t: tr } = useTranslation();
  const [fontMenu, setFontMenu] = useState(false);
  const scheme = useScheme();
  const bump = useSettings((s) => s.bumpTextScale);
  const set = useSettings((s) => s.set);
  const isFav = useFavorites((s) => Boolean(s.items[song.slug]));
  const toggleFav = useFavorites((s) => s.toggle);

  const share = () => {
    track(EVENTS.songShared, { slug: song.slug });
    return Share.share({ message: `${song.title} — ${song.artist.name}`, url: songWebUrl(song.slug) });
  };
  const onToggleFav = () => {
    track(EVENTS.favoriteToggled, { slug: song.slug, on: !isFav });
    toggleFav(song);
  };

  return (
    <View style={local.row}>
      <ToolButton text="A−" label={tr("reader.smaller")} onPress={() => bump(-1)} />
      <ToolButton text="A+" label={tr("reader.larger")} onPress={() => bump(1)} />
      <ToolButton text="ፊደል" label={tr("reader.font")} onPress={() => setFontMenu(true)} />
      <ToolButton
        icon={scheme === "dark" ? "sunny-outline" : "moon-outline"}
        label={scheme === "dark" ? tr("reader.lightMode") : tr("reader.darkMode")}
        onPress={() => set({ theme: scheme === "dark" ? "light" : "dark" })}
      />
      <ToolButton
        icon={isFav ? "bookmark" : "bookmark-outline"}
        label={isFav ? tr("reader.unfavorite") : tr("reader.favorite")}
        active={isFav}
        onPress={onToggleFav}
      />
      <ToolButton icon="share-outline" label={tr("song.share")} onPress={share} />
      <FontMenu visible={fontMenu} onClose={() => setFontMenu(false)} />
    </View>
  );
}

const local = StyleSheet.create({ row: { flexDirection: "row", alignItems: "center", gap: space.xs } });
