import { fireEvent, screen } from "@testing-library/react-native";

import * as catalog from "@/api/catalog";
import { categoryGroups } from "@/api/fixtures";
import webEn from "@/i18n/web/en.json";
import { renderWithProviders } from "@/test-utils";

import { CategoriesScreen } from "./CategoriesScreen";

jest.mock("@/api/catalog", () => ({ listCategoryGroups: jest.fn() }));
jest.mock("expo-localization", () => ({
  getLocales: () => [{ languageCode: "en", languageTag: "en-US" }],
}));
const mockPush = jest.fn();
jest.mock("expo-router", () => ({
  router: { push: (...a: unknown[]) => mockPush(...a), back: jest.fn(), canGoBack: () => true, replace: jest.fn() },
}));

const listCategoryGroups = jest.mocked(catalog.listCategoryGroups);

beforeEach(() => {
  listCategoryGroups.mockResolvedValue(categoryGroups);
  mockPush.mockReset();
});

describe("CategoriesScreen", () => {
  it("renders group headings and cards with Latin kicker and song counts", async () => {
    await renderWithProviders(<CategoriesScreen />);
    expect(screen.getByText(webEn.categoriesPage.heading)).toBeTruthy();
    expect(screen.getByText(webEn.categoriesPage.subtitleGrouped)).toBeTruthy();
    expect(await screen.findByText(categoryGroups[0].name)).toBeTruthy();
    expect(screen.getByText(categoryGroups[0].nameLatin)).toBeTruthy();
    expect(screen.getByText("ምስጋና")).toBeTruthy();
    expect(screen.getByText("Praise")).toBeTruthy();
    expect(screen.getByText("8 songs")).toBeTruthy();
  });

  it("skips groups with no categories", async () => {
    listCategoryGroups.mockResolvedValue([
      { slug: "rhythm", name: "ምት", nameLatin: "Rhythm", singleChoice: true, categories: [] },
      ...categoryGroups,
    ]);
    await renderWithProviders(<CategoriesScreen />);
    await screen.findByText(categoryGroups[0].name);
    expect(screen.queryByText("Rhythm")).toBeNull();
  });

  it("opens a category on tap", async () => {
    await renderWithProviders(<CategoriesScreen />);
    await fireEvent.press(await screen.findByText("ጸሎት"));
    expect(mockPush).toHaveBeenCalledWith("/categories/prayer");
  });
});
