import { renderHook } from "@testing-library/react-native";
import * as RN from "react-native";

import { initI18n } from "@/i18n";
import { DEFAULT_SETTINGS, useSettings } from "@/store/settings";
import { useTheme } from "@/theme/styles";
import { dark, useColors } from "@/theme/theme";
import { fontFamilies, colors as light } from "@/theme/tokens";

const scheme = jest.spyOn(RN, "useColorScheme");

beforeEach(() => useSettings.setState({ ...DEFAULT_SETTINGS }));
afterAll(() => scheme.mockRestore());

describe("useColors", () => {
  it("follows the system in System mode", async () => {
    scheme.mockReturnValue("dark");
    const { result } = await renderHook(() => useColors());
    expect(result.current).toBe(dark);
  });

  it("an explicit Light choice ignores a dark system", async () => {
    scheme.mockReturnValue("dark");
    useSettings.setState({ theme: "light" });
    const { result } = await renderHook(() => useColors());
    expect(result.current).toBe(light);
  });
});

describe("useTheme UI face", () => {
  it("uses Inter for UI text when the app language is English, Noto Sans Ethiopic otherwise", async () => {
    await initI18n("en");
    const en = await renderHook(() => useTheme());
    expect(en.result.current.ui).toBe(fontFamilies.latinSans);
    expect(en.result.current.text.body.fontFamily).toBe(fontFamilies.latinSans);
    await initI18n("am");
    const am = await renderHook(() => useTheme());
    expect(am.result.current.ui).toBe(fontFamilies.ui);
    expect(am.result.current.text.label.fontFamily).toBe(fontFamilies.uiMedium);
  });
});
