import { useTranslation } from "react-i18next";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";

import { useSettings } from "@/store/settings";
import { READER_FONTS, readerFontFamily } from "@/theme/fonts";
import { space, useTheme } from "@/theme/styles";

/** Typeface picker popover (the web's "ፊደል Aa" menu). Writes settings.font. */
export function FontMenu({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const t = useTheme();
  const { t: tr } = useTranslation();
  const font = useSettings((s) => s.font);
  const set = useSettings((s) => s.set);
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={local.backdrop} onPress={onClose}>
        <View style={[t.layout.menu, local.menu]}>
          <Text style={[t.text.kicker, t.layout.menuHeading]}>{tr("web:settings.fontHeading")}</Text>
          {READER_FONTS.map((f) => (
            <Pressable
              key={f.id}
              onPress={() => {
                set({ font: f.id });
                onClose();
              }}
              accessibilityRole="button"
              style={local.item}
            >
              <Text style={[t.text.serif, { fontFamily: readerFontFamily(f.id), fontSize: 20 }]}>{f.label}</Text>
              <Text style={[t.text.small, local.sub]}>{f.sub}</Text>
              {font === f.id ? <Text style={t.text.link}>✓</Text> : null}
            </Pressable>
          ))}
        </View>
      </Pressable>
    </Modal>
  );
}

const local = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: "flex-start", alignItems: "flex-end", padding: space.lg, paddingTop: 90 },
  menu: { width: 200 },
  item: { flexDirection: "row", alignItems: "baseline", gap: space.sm, paddingHorizontal: space.md, paddingVertical: space.sm },
  sub: { flex: 1 },
});
