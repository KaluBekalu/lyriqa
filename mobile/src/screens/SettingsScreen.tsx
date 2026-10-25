import { useQueryClient } from "@tanstack/react-query";
import Constants from "expo-constants";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Linking, Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";

import { clearPersistedCache } from "@/api/persist";
import { Kicker } from "@/components/Kicker";
import { Rule } from "@/components/Rule";
import { Screen } from "@/components/Screen";
import { SegmentedRow } from "@/components/SegmentedRow";
import i18n, { resolveLocale } from "@/i18n";
import { WEB_ORIGIN } from "@/lib/links";
import { type Locale, type ThemeSetting, useSettings } from "@/store/settings";
import { READER_FONTS, readerFontFamily } from "@/theme/fonts";
import { space, useTheme } from "@/theme/styles";

/** Appearance, language, typeface, text size, keep-awake, cache, about. */
export function SettingsScreen() {
  const t = useTheme();
  const { t: tr } = useTranslation();
  const s = useSettings();
  const qc = useQueryClient();
  const [cleared, setCleared] = useState(false);

  const setLocale = (locale: Locale) => {
    s.set({ locale });
    i18n.changeLanguage(resolveLocale(locale));
  };

  const clearCache = async () => {
    qc.clear();
    await clearPersistedCache();
    setCleared(true);
  };

  return (
    <Screen title={tr("tabs.settings")} testID="settings-screen">
      <ScrollView contentContainerStyle={local.scroll}>
        <Kicker>{tr("settings.theme")}</Kicker>
        <SegmentedRow<ThemeSetting>
          options={[
            { key: "system", label: tr("settings.system") },
            { key: "light", label: tr("settings.themeLight") },
            { key: "dark", label: tr("settings.themeDark") },
          ]}
          value={s.theme}
          onChange={(theme) => s.set({ theme })}
        />

        <Kicker>{tr("settings.language")}</Kicker>
        <SegmentedRow<Locale>
          options={[
            { key: "system", label: tr("settings.system") },
            { key: "am", label: "አማርኛ" },
            { key: "en", label: "English" },
          ]}
          value={s.locale}
          onChange={setLocale}
        />

        <Kicker>{tr("settings.font")}</Kicker>
        <View style={[t.layout.chips, local.fonts]}>
          {READER_FONTS.map((f) => {
            const active = s.font === f.id;
            return (
              <Pressable key={f.id} onPress={() => s.set({ font: f.id })} accessibilityRole="tab" accessibilityState={{ selected: active }} style={[t.control.pill, active && t.control.pillActive]}>
                <Text style={[t.control.pillText, active && t.control.pillTextActive, { fontFamily: readerFontFamily(f.id), fontSize: 16 }]}>{f.label}</Text>
                <Text style={[t.text.small, active && t.control.pillTextActive]}>{f.sub}</Text>
              </Pressable>
            );
          })}
        </View>

        <Kicker>{tr("settings.textSize")}</Kicker>
        <View style={[t.layout.row, local.sizeRow]}>
          <Pressable onPress={() => s.bumpTextScale(-1)} accessibilityRole="button" accessibilityLabel={tr("reader.smaller")} style={t.control.outline}>
            <Text style={t.control.outlineText}>A−</Text>
          </Pressable>
          <Text style={[t.text.serif, { fontSize: 17 * s.textScale, flex: 1, textAlign: "center" }]}>እዩልኝ ጌታዬን</Text>
          <Pressable onPress={() => s.bumpTextScale(1)} accessibilityRole="button" accessibilityLabel={tr("reader.larger")} style={t.control.outline}>
            <Text style={t.control.outlineText}>A+</Text>
          </Pressable>
        </View>

        <Rule />
        <View style={t.layout.row}>
          <Text style={[t.text.body, local.grow]}>{tr("settings.keepAwake")}</Text>
          <Switch
            value={s.keepAwake}
            onValueChange={(keepAwake) => s.set({ keepAwake })}
            accessibilityLabel={tr("settings.keepAwake")}
            trackColor={{ true: t.colors.accent, false: t.colors.rule }}
          />
        </View>
        <Rule />
        <Pressable onPress={clearCache} accessibilityRole="button" style={t.layout.row}>
          <Text style={[t.text.body, local.grow]}>{tr("settings.clearCache")}</Text>
        </Pressable>
        {cleared ? <Text style={[t.text.small, local.note]}>{tr("settings.clearCacheDone")}</Text> : null}
        <Rule />

        <Kicker>{tr("settings.about")}</Kicker>
        <View style={local.about}>
          <Text style={t.text.meta}>{tr("settings.version", { version: Constants.expoConfig?.version ?? "dev" })}</Text>
          <Pressable onPress={() => Linking.openURL(WEB_ORIGIN)} accessibilityRole="link">
            <Text style={t.text.link}>{tr("settings.website")}</Text>
          </Pressable>
          <Text style={t.text.small}>{tr("settings.license")}</Text>
        </View>
      </ScrollView>
    </Screen>
  );
}

const local = StyleSheet.create({
  scroll: { paddingBottom: space.xxl * 2 },
  fonts: { paddingBottom: space.md },
  sizeRow: { gap: space.lg },
  grow: { flex: 1 },
  note: { paddingHorizontal: space.lg, paddingBottom: space.md },
  about: { paddingHorizontal: space.lg, gap: space.sm },
});
