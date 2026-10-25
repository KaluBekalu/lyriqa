import { fireEvent, screen } from "@testing-library/react-native";

import { songDetail } from "@/api/fixtures";
import i18n from "@/i18n";
import appEn from "@/i18n/app/en.json";
import { useFavorites } from "@/store/favorites";
import { DEFAULT_SETTINGS, useSettings } from "@/store/settings";
import { renderWithProviders } from "@/test-utils";
import { dark } from "@/theme/theme";

import { SettingsScreen } from "./SettingsScreen";

jest.mock("expo-localization", () => ({
  getLocales: () => [{ languageCode: "en", languageTag: "en-US" }],
}));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));

beforeEach(() => {
  useSettings.setState({ ...DEFAULT_SETTINGS, locale: "en" });
  useFavorites.setState({ items: {}, order: [] });
});

describe("SettingsScreen", () => {
  it("appearance: Dark sets the theme and the screen re-renders in the dark palette", async () => {
    await renderWithProviders(<SettingsScreen />);
    await fireEvent.press(screen.getByText(appEn.settings.themeDark));
    expect(useSettings.getState().theme).toBe("dark");
    const root = screen.getByTestId("settings-screen");
    const style = Object.assign({}, ...[root.props.style].flat(Infinity).filter(Boolean));
    expect(style.backgroundColor).toBe(dark.paper);
    await fireEvent.press(screen.getByText(appEn.settings.themeLight));
    expect(useSettings.getState().theme).toBe("light");
  });

  it("language: choosing Amharic switches i18n", async () => {
    await renderWithProviders(<SettingsScreen />);
    await fireEvent.press(screen.getByText("አማርኛ"));
    expect(useSettings.getState().locale).toBe("am");
    expect(i18n.language).toBe("am");
    await i18n.changeLanguage("en");
  });

  it("typeface and text size controls write the settings", async () => {
    await renderWithProviders(<SettingsScreen />);
    await fireEvent.press(screen.getByText("ሳድስ"));
    expect(useSettings.getState().font).toBe("sadiss");
    await fireEvent.press(screen.getByLabelText(appEn.reader.larger));
    expect(useSettings.getState().textScale).toBeCloseTo(1.1, 3);
  });

  it("keep-awake switch flips the setting", async () => {
    await renderWithProviders(<SettingsScreen />);
    await fireEvent(screen.getByLabelText(appEn.settings.keepAwake), "valueChange", false);
    expect(useSettings.getState().keepAwake).toBe(false);
  });

  it("clear cache empties the query cache but keeps favorites and settings", async () => {
    useFavorites.getState().toggle(songDetail);
    useSettings.getState().set({ font: "brana" });
    const { client } = await renderWithProviders(<SettingsScreen />);
    client.setQueryData(["song", "x"], { slug: "x" });
    await fireEvent.press(screen.getByText(appEn.settings.clearCache));
    expect(client.getQueryCache().getAll()).toHaveLength(0);
    expect(useFavorites.getState().has(songDetail.slug)).toBe(true);
    expect(useSettings.getState().font).toBe("brana");
    expect(await screen.findByText(appEn.settings.clearCacheDone)).toBeTruthy();
  });

  it("shows the version and website link", async () => {
    await renderWithProviders(<SettingsScreen />);
    expect(screen.getByText(/Version/)).toBeTruthy();
    expect(screen.getByText(appEn.settings.website)).toBeTruthy();
  });
});
