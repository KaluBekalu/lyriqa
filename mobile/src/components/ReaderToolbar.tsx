import Ionicons from "@expo/vector-icons/Ionicons";
import type { SongDetail } from "@lyriqa/core";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Share, StyleSheet, Text, View } from "react-native";

import { songWebUrl } from "@/lib/links";
import { useFavorites } from "@/store/favorites";
import { useSettings } from "@/store/settings";
import { colors, fontFamilies, space } from "@/theme/tokens";

import { FontMenu } from "./FontMenu";

type IconName = keyof typeof Ionicons.glyphMap;

function ToolButton({ icon, label, onPress, active, text }: {
  icon?: IconName;
  text?: string;
  label: string;
  onPress: () => void;
  active?: boolean;
}) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} hitSlop={6} style={styles.btn}>
      {icon ? (
        <Ionicons name={icon} size={22} color={active ? colors.accent : colors.ink} />
      ) : (
        <Text style={[styles.btnText, active && styles.active]}>{text}</Text>
      )}
    </Pressable>
  );
}

/** Reading controls for the song screen: size, face, keep-awake, favorite, share. */
export function ReaderToolbar({ song }: { song: SongDetail }) {
  const { t } = useTranslation();
  const [fontMenu, setFontMenu] = useState(false);
  const keepAwake = useSettings((s) => s.keepAwake);
  const bump = useSettings((s) => s.bumpTextScale);
  const set = useSettings((s) => s.set);
  const isFav = useFavorites((s) => Boolean(s.items[song.slug]));
  const toggleFav = useFavorites((s) => s.toggle);

  const share = () =>
    Share.share({ message: `${song.title} — ${song.artist.name}`, url: songWebUrl(song.slug) });

  return (
    <View style={styles.row}>
      <ToolButton text="A−" label={t("reader.smaller")} onPress={() => bump(-1)} />
      <ToolButton text="A+" label={t("reader.larger")} onPress={() => bump(1)} />
      <ToolButton text="ፊደል" label={t("reader.font")} onPress={() => setFontMenu(true)} />
      <ToolButton
        icon={keepAwake ? "sunny" : "sunny-outline"}
        label={t("reader.keepAwake")}
        active={keepAwake}
        onPress={() => set({ keepAwake: !keepAwake })}
      />
      <ToolButton
        icon={isFav ? "bookmark" : "bookmark-outline"}
        label={isFav ? t("reader.unfavorite") : t("reader.favorite")}
        active={isFav}
        onPress={() => toggleFav(song)}
      />
      <ToolButton icon="share-outline" label={t("song.share")} onPress={share} />
      <FontMenu visible={fontMenu} onClose={() => setFontMenu(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: space.xs },
  btn: { paddingHorizontal: space.sm, paddingVertical: space.xs },
  btnText: { fontFamily: fontFamilies.uiMedium, fontSize: 15, color: colors.ink },
  active: { color: colors.accent },
});
