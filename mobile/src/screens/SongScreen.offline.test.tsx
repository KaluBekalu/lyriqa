import { screen } from "@testing-library/react-native";

import * as catalog from "@/api/catalog";
import { ApiError } from "@/api/client";
import { songDetail } from "@/api/fixtures";
import appEn from "@/i18n/app/en.json";
import { useFavorites } from "@/store/favorites";
import { renderWithProviders } from "@/test-utils";

import { SongScreen } from "./SongScreen";

jest.mock("@/api/catalog", () => ({ getSong: jest.fn() }));
jest.mock("expo-localization", () => ({
  getLocales: () => [{ languageCode: "en", languageTag: "en-US" }],
}));
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), back: jest.fn(), canGoBack: () => true, replace: jest.fn() },
  useLocalSearchParams: () => ({ slug: "eyulign" }),
}));
jest.mock("expo-keep-awake", () => ({ useKeepAwake: () => {} }));

const getSong = jest.mocked(catalog.getSong);

describe("SongScreen offline", () => {
  it("renders a favorited song from its pinned copy when the network fails", async () => {
    useFavorites.setState({ items: { [songDetail.slug]: songDetail }, order: [songDetail.slug] });
    getSong.mockRejectedValue(new ApiError(0, "network", "Network request failed"));
    await renderWithProviders(<SongScreen />);
    expect(await screen.findByText("ሃሌ ሉያ ሃሌ ሉያ")).toBeTruthy();
    expect(screen.queryByText(appEn.search.offline)).toBeNull();
    expect(screen.queryByText(appEn.common.error)).toBeNull();
  });
});
