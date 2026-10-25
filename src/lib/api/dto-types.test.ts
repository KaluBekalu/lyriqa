// Type-level contract: the API's DTO mappers and catalog functions produce
// exactly the shapes @lyriqa/core publishes to the mobile app. If a mapper
// changes, this fails at typecheck/test time before a client breaks.
//
// Mutual `toExtend` (A extends B and B extends A) is used instead of
// `toEqualTypeOf` because expect-type's identity check treats `X & Y` as
// different from the equivalent flattened object Prisma infers.
import { describe, expectTypeOf, it } from "vitest";
import type {
  AlbumDetail,
  ArtistDetail,
  ArtistSummary,
  CategoryGroup,
  Language,
  SearchResult,
  SongDetail,
  SongSummary,
  Stats,
} from "@lyriqa/core";
import {
  getAlbum,
  getArtist,
  getStats,
  listArtists,
  listCategoryGroups,
  listLanguages,
  listSongs,
  searchCatalog,
} from "./catalog";
import { songDetailDto, songSummaryDto } from "./dto";

type Resolved<F extends (...a: never[]) => unknown> = Awaited<ReturnType<F>>;

describe("API DTOs match @lyriqa/core types", () => {
  it("song mappers", () => {
    expectTypeOf(songSummaryDto).returns.toEqualTypeOf<SongSummary>();
    expectTypeOf(songDetailDto).returns.toEqualTypeOf<SongDetail>();
  });

  it("listSongs", () => {
    type Want = { items: SongSummary[]; nextCursor: string | null };
    expectTypeOf<Resolved<typeof listSongs>>().toExtend<Want>();
    expectTypeOf<Want>().toExtend<Resolved<typeof listSongs>>();
  });

  it("getArtist", () => {
    expectTypeOf<Resolved<typeof getArtist>>().toExtend<ArtistDetail | null>();
    expectTypeOf<ArtistDetail | null>().toExtend<Resolved<typeof getArtist>>();
  });

  it("getAlbum", () => {
    expectTypeOf<Resolved<typeof getAlbum>>().toExtend<AlbumDetail | null>();
    expectTypeOf<AlbumDetail | null>().toExtend<Resolved<typeof getAlbum>>();
  });

  it("searchCatalog", () => {
    expectTypeOf<Resolved<typeof searchCatalog>>().toExtend<SearchResult>();
    expectTypeOf<SearchResult>().toExtend<Resolved<typeof searchCatalog>>();
  });

  it("listCategoryGroups", () => {
    expectTypeOf<Resolved<typeof listCategoryGroups>>().toExtend<CategoryGroup[]>();
    expectTypeOf<CategoryGroup[]>().toExtend<Resolved<typeof listCategoryGroups>>();
  });

  it("listArtists carries songCount", () => {
    expectTypeOf<Resolved<typeof listArtists>>().toExtend<{ items: ArtistSummary[]; nextCursor: string | null }>();
    expectTypeOf<{ items: ArtistSummary[]; nextCursor: string | null }>().toExtend<Resolved<typeof listArtists>>();
  });

  it("getStats", () => {
    expectTypeOf<Resolved<typeof getStats>>().toEqualTypeOf<Stats>();
  });

  it("listLanguages", () => {
    expectTypeOf<Resolved<typeof listLanguages>>().toExtend<Language[]>();
    expectTypeOf<Language[]>().toExtend<Resolved<typeof listLanguages>>();
  });
});
