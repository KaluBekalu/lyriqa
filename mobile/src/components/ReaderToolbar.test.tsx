import { fireEvent, screen } from "@testing-library/react-native";
import { Share } from "react-native";

import { songDetail } from "@/api/fixtures";
import appEn from "@/i18n/app/en.json";
import { useFavorites } from "@/store/favorites";
import { DEFAULT_SETTINGS, useSettings } from "@/store/settings";
import { renderWithProviders } from "@/test-utils";

import { ReaderToolbar } from "./ReaderToolbar";

jest.mock("expo-localization", () => ({
  getLocales: () => [{ languageCode: "en", languageTag: "en-US" }],
}));

const share = jest
  .spyOn(Share, "share")
  .mockResolvedValue({ action: Share.sharedAction, activityType: undefined });

beforeEach(() => {
  useSettings.setState({ ...DEFAULT_SETTINGS });
  useFavorites.setState({ items: {}, order: [] });
  share.mockClear();
});

describe("ReaderToolbar", () => {
  it("A+ raises the text scale by one step", async () => {
    await renderWithProviders(<ReaderToolbar song={songDetail} />);
    await fireEvent.press(screen.getByLabelText(appEn.reader.larger));
    expect(useSettings.getState().textScale).toBeCloseTo(1.1, 3);
    await fireEvent.press(screen.getByLabelText(appEn.reader.smaller));
    expect(useSettings.getState().textScale).toBeCloseTo(1.0, 3);
  });

  it("favorite toggles the pinned song", async () => {
    await renderWithProviders(<ReaderToolbar song={songDetail} />);
    await fireEvent.press(screen.getByLabelText(appEn.reader.favorite));
    expect(useFavorites.getState().has(songDetail.slug)).toBe(true);
    await fireEvent.press(screen.getByLabelText(appEn.reader.unfavorite));
    expect(useFavorites.getState().has(songDetail.slug)).toBe(false);
  });

  it("font menu switches the reader face", async () => {
    await renderWithProviders(<ReaderToolbar song={songDetail} />);
    await fireEvent.press(screen.getByLabelText(appEn.reader.font));
    await fireEvent.press(screen.getByText("ሳድስ"));
    expect(useSettings.getState().font).toBe("sadiss");
  });

  it("theme toggle switches to the opposite of the current appearance", async () => {
    await renderWithProviders(<ReaderToolbar song={songDetail} />);
    // "system" resolves to light in tests, so the first tap goes dark.
    await fireEvent.press(screen.getByLabelText(appEn.reader.darkMode));
    expect(useSettings.getState().theme).toBe("dark");
    await fireEvent.press(screen.getByLabelText(appEn.reader.lightMode));
    expect(useSettings.getState().theme).toBe("light");
  });

  it("share sends the web URL", async () => {
    await renderWithProviders(<ReaderToolbar song={songDetail} />);
    await fireEvent.press(screen.getByLabelText(appEn.song.share));
    expect(share).toHaveBeenCalledWith(
      expect.objectContaining({ url: `https://lyriqa.tibeblabs.com/songs/${songDetail.slug}` }),
    );
    expect(share.mock.calls[0][0].message).toContain(songDetail.title);
  });
});
