import type {
  AlbumDetail,
  AlbumSummary,
  ArtistDetail,
  ArtistSummary,
  ArtistType,
  CategoryGroup,
  Language,
  SearchResult,
  SongDetail,
  SongSummary,
  Stats,
} from "@lyriqa/core";

import { apiGet } from "./client";

export type Page<T> = { items: T[]; nextCursor: string | null };

async function page<T>(path: string, params: Record<string, string | number | undefined>) {
  const { data, meta } = await apiGet<T[]>(path, params);
  return { items: data, nextCursor: meta?.nextCursor ?? null } satisfies Page<T>;
}

export const getSong = (slug: string) =>
  apiGet<SongDetail>(`/songs/${encodeURIComponent(slug)}`).then((r) => r.data);

export const search = (q: string) => apiGet<SearchResult>("/search", { q }).then((r) => r.data);

export type ListSongsParams = {
  cursor?: string;
  limit?: number;
  artist?: string;
  album?: string;
  category?: string;
  language?: string;
};

export const listSongs = (p: ListSongsParams = {}) => page<SongSummary>("/songs", p);

export type ArtistSort = "name" | "songs";

export const listArtists = (p: { cursor?: string; type?: ArtistType; sort?: ArtistSort; limit?: number } = {}) =>
  page<ArtistSummary>("/artists", p);

export const getStats = () => apiGet<Stats>("/stats").then((r) => r.data);

export const getArtist = (slug: string) =>
  apiGet<ArtistDetail>(`/artists/${encodeURIComponent(slug)}`).then((r) => r.data);

export const listAlbums = (p: { cursor?: string } = {}) => page<AlbumSummary>("/albums", p);

export const getAlbum = (slug: string) =>
  apiGet<AlbumDetail>(`/albums/${encodeURIComponent(slug)}`).then((r) => r.data);

export const listCategoryGroups = () =>
  apiGet<CategoryGroup[]>("/categories").then((r) => r.data);

export const listLanguages = () => apiGet<Language[]>("/languages").then((r) => r.data);
