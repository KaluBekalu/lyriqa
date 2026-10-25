import Ionicons from "@expo/vector-icons/Ionicons";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, TextInput, View } from "react-native";

import { colors, fontFamilies, space, type } from "@/theme/tokens";

type Props = { value: string; onChangeText: (v: string) => void; placeholder: string; autoFocus?: boolean };

/** The website's InstantSearch box: a ruled field with a search glyph and a clear button. */
export function SearchField({ value, onChangeText, placeholder, autoFocus }: Props) {
  const { t } = useTranslation();
  return (
    <View style={styles.box}>
      <Ionicons name="search" size={18} color={colors.muted} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        autoFocus={autoFocus}
        autoCorrect={false}
        returnKeyType="search"
        style={styles.input}
        accessibilityLabel={t("tabs.search")}
      />
      {value.length > 0 ? (
        <Pressable onPress={() => onChangeText("")} hitSlop={8} accessibilityRole="button" accessibilityLabel={t("common.back")}>
          <Ionicons name="close-circle" size={18} color={colors.muted} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
    borderWidth: 1.5,
    borderColor: colors.ink,
    backgroundColor: colors.paper,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
  },
  input: { flex: 1, fontFamily: fontFamilies.ui, fontSize: type.body, color: colors.ink, paddingVertical: 4 },
});
