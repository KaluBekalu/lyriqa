import Ionicons from "@expo/vector-icons/Ionicons";
import type { SongDetail } from "@lyriqa/core";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Modal, Pressable, Share, StyleSheet, Text, View } from "react-native";

import { songWebUrl } from "@/lib/links";
import { useFavorites } from "@/store/favorites";
import { useSettings } from "@/store/settings";
import { READER_FONTS, readerFontFamily } from "@/theme/fonts";
import { colors, fontFamilies, space } from "@/theme/tokens";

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
  const font = useSettings((s) => s.font);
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

      <Modal visible={fontMenu} transparent animationType="fade" onRequestClose={() => setFontMenu(false)}>
        <Pressable style={styles.backdrop} onPress={() => setFontMenu(false)}>
          <View style={styles.menu}>
            <Text style={styles.menuHeading}>{t("reader.font")}</Text>
            {READER_FONTS.map((f) => (
              <Pressable
                key={f.id}
                onPress={() => {
                  set({ font: f.id });
                  setFontMenu(false);
                }}
                accessibilityRole="button"
                style={styles.menuItem}
              >
                <Text style={[styles.menuLabel, { fontFamily: readerFontFamily(f.id) }]}>{f.label}</Text>
                <Text style={styles.menuSub}>{f.sub}</Text>
                {font === f.id ? <Text style={styles.check}>✓</Text> : null}
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: space.xs },
  btn: { paddingHorizontal: space.sm, paddingVertical: space.xs },
  btnText: { fontFamily: fontFamilies.uiMedium, fontSize: 15, color: colors.ink },
  active: { color: colors.accent },
  backdrop: { flex: 1, justifyContent: "flex-start", alignItems: "flex-end", padding: space.lg, paddingTop: 90 },
  menu: { width: 200, backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.rule },
  menuHeading: {
    fontFamily: fontFamilies.uiMedium,
    fontSize: 11,
    letterSpacing: 2,
    textTransform: "uppercase",
    color: colors.muted,
    paddingHorizontal: space.md,
    paddingTop: space.sm,
    paddingBottom: space.xs,
    borderBottomWidth: 1,
    borderBottomColor: colors.rule,
  },
  menuItem: { flexDirection: "row", alignItems: "baseline", gap: space.sm, paddingHorizontal: space.md, paddingVertical: space.sm },
  menuLabel: { fontSize: 20, color: colors.ink },
  menuSub: { fontFamily: fontFamilies.ui, fontSize: 12, color: colors.muted, flex: 1 },
  check: { color: colors.accent },
});
