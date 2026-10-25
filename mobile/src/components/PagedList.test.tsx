import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import { Text } from "react-native";

import type { Page } from "@/api/catalog";
import { renderWithProviders } from "@/test-utils";

import { PagedList } from "./PagedList";

jest.mock("expo-localization", () => ({
  getLocales: () => [{ languageCode: "en", languageTag: "en-US" }],
}));

type Item = { slug: string; title: string };

describe("PagedList", () => {
  it("loads the next page on end reached and stops at the last page", async () => {
    const fetchPage = jest.fn<Promise<Page<Item>>, [string | undefined]>(async (cursor) =>
      cursor === undefined
        ? { items: [{ slug: "a", title: "ሀ" }], nextCursor: "c2" }
        : { items: [{ slug: "b", title: "ለ" }], nextCursor: null },
    );
    await renderWithProviders(
      <PagedList
        queryKey={["test-list"]}
        fetchPage={fetchPage}
        keyExtractor={(i) => i.slug}
        renderItem={(i) => <Text>{i.title}</Text>}
        emptyText="nothing"
      />,
    );
    expect(await screen.findByText("ሀ")).toBeTruthy();
    expect(fetchPage).toHaveBeenCalledWith(undefined);

    await fireEvent(screen.getByTestId("paged-list"), "onEndReached");
    expect(await screen.findByText("ለ")).toBeTruthy();
    expect(fetchPage).toHaveBeenCalledWith("c2");

    await fireEvent(screen.getByTestId("paged-list"), "onEndReached");
    await waitFor(() => expect(fetchPage).toHaveBeenCalledTimes(2));
  });

  it("shows the empty text when the first page is empty", async () => {
    await renderWithProviders(
      <PagedList
        queryKey={["empty-list"]}
        fetchPage={async () => ({ items: [], nextCursor: null })}
        keyExtractor={(i: Item) => i.slug}
        renderItem={(i: Item) => <Text>{i.title}</Text>}
        emptyText="nothing here"
      />,
    );
    expect(await screen.findByText("nothing here")).toBeTruthy();
  });
});
