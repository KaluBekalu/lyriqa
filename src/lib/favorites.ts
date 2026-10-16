"use client";

// localStorage-backed favorites & collections. No accounts in v1.

const FAV_KEY = "lyriqa:favorites";
const COL_KEY = "lyriqa:collections";

export type Collection = { name: string; slugs: string[] };

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new Event("lyriqa:favorites-changed"));
}

export function getFavorites(): string[] {
  return read<string[]>(FAV_KEY, []);
}

export function isFavorite(slug: string): boolean {
  return getFavorites().includes(slug);
}

export function toggleFavorite(slug: string): boolean {
  const favs = getFavorites();
  const i = favs.indexOf(slug);
  if (i >= 0) {
    favs.splice(i, 1);
    write(FAV_KEY, favs);
    return false;
  }
  favs.unshift(slug);
  write(FAV_KEY, favs);
  return true;
}

export function getCollections(): Collection[] {
  return read<Collection[]>(COL_KEY, []);
}

export function saveCollection(col: Collection) {
  const cols = getCollections().filter((c) => c.name !== col.name);
  cols.unshift(col);
  write(COL_KEY, cols);
}

export function deleteCollection(name: string) {
  write(COL_KEY, getCollections().filter((c) => c.name !== name));
}

// Shareable collections: base64url-encoded comma-joined slugs.
export function encodeShare(slugs: string[]): string {
  return btoa(slugs.join(","))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

export function decodeShare(param: string): string[] {
  try {
    const b64 = param.replace(/-/g, "+").replace(/_/g, "/");
    return atob(b64).split(",").filter(Boolean);
  } catch {
    return [];
  }
}
