import Ionicons from "@expo/vector-icons/Ionicons";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, TextInput, View } from "react-native";

import { useTheme } from "@/theme/styles";

type Props = { value: string; onChangeText: (v: string) => void; placeholder: string; autoFocus?: boolean };

/** The website's InstantSearch box: a ruled field with a search glyph and a clear button. */
export function SearchField({ value, onChangeText, placeholder, autoFocus }: Props) {
  const t = useTheme();
  const { t: tr } = useTranslation();
  return (
    <View style={t.control.field}>
      <Ionicons name="search" size={18} color={t.colors.muted} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={t.colors.muted}
        autoFocus={autoFocus}
        autoCorrect={false}
        returnKeyType="search"
        style={[t.text.input, local.input]}
        accessibilityLabel={tr("tabs.search")}
      />
      {value.length > 0 ? (
        <Pressable onPress={() => onChangeText("")} hitSlop={8} accessibilityRole="button" accessibilityLabel={tr("common.back")}>
          <Ionicons name="close-circle" size={18} color={t.colors.muted} />
        </Pressable>
      ) : null}
    </View>
  );
}

const local = StyleSheet.create({ input: { flex: 1 } });
