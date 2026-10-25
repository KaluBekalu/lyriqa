import { useTranslation } from "react-i18next";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";

import { useSettings } from "@/store/settings";
import { READER_FONTS, readerFontFamily } from "@/theme/fonts";
import { colors, fontFamilies, space } from "@/theme/tokens";

/** Typeface picker popover (the web's "ፊደል Aa" menu). Writes settings.font. */
export function FontMenu({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { t } = useTranslation();
  const font = useSettings((s) => s.font);
  const set = useSettings((s) => s.set);
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <View style={styles.menu}>
          <Text style={styles.heading}>{t("web:settings.fontHeading")}</Text>
          {READER_FONTS.map((f) => (
            <Pressable
              key={f.id}
              onPress={() => {
                set({ font: f.id });
                onClose();
              }}
              accessibilityRole="button"
              style={styles.item}
            >
              <Text style={[styles.label, { fontFamily: readerFontFamily(f.id) }]}>{f.label}</Text>
              <Text style={styles.sub}>{f.sub}</Text>
              {font === f.id ? <Text style={styles.check}>✓</Text> : null}
            </Pressable>
          ))}
        </View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: "flex-start", alignItems: "flex-end", padding: space.lg, paddingTop: 90 },
  menu: { width: 200, backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.rule },
  heading: {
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
  item: { flexDirection: "row", alignItems: "baseline", gap: space.sm, paddingHorizontal: space.md, paddingVertical: space.sm },
  label: { fontSize: 20, color: colors.ink },
  sub: { fontFamily: fontFamilies.ui, fontSize: 12, color: colors.muted, flex: 1 },
  check: { color: colors.accent },
});
