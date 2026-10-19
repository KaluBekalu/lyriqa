/**
 * Import scraped wikimezmur JSON into the mezmur database.
 *
 * Usage:
 *   npx tsx scripts/import-scraped.ts [--file scraped/wikimezmur.json] [--dry-run]
 *
 * Deliberately separate from the scraper: the lyrics' copyright belongs to
 * their authors — run this only for content you have the right to publish.
 *
 * Upserts by slug, so re-imports are idempotent. Existing songs with the same
 * slug are updated, not duplicated.
 */

import "dotenv/config";
import { readFileSync } from "node:fs";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { buildSearchText } from "../src/lib/translit";
import { slugify } from "../src/lib/review";

const args = process.argv.slice(2);
const FILE = args.includes("--file")
  ? args[args.indexOf("--file") + 1]
  : "scraped/wikimezmur.json";
const DRY = args.includes("--dry-run");
// Imported lyrics default to hidden (metadata-only) until cleared.
// Pass --visible to publish lyric bodies immediately (explicit policy choice).
const VISIBLE = args.includes("--visible");

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

type Scraped = {
  artists: Array<{
    name: string;
    nameLatin: string | null;
    albums: Array<{
      title: string;
      year: number | null;
      songs: Array<{
        title: string;
        titleLatin: string | null;
        language: "AM" | "TI" | "OM";
        trackNo: number | null;
        durationSec: number | null;
        body: string;
        sourceUrl: string;
      }>;
    }>;
  }>;
};

async function main() {
  const data: Scraped = JSON.parse(readFileSync(FILE, "utf8"));
  let nArtists = 0, nAlbums = 0, nSongs = 0, skipped = 0;

  // Build a code→id map for languages (codes are lowercase in DB: am, ti, om)
  const langRows = await prisma.language.findMany({ select: { id: true, code: true } });
  const langMap = new Map(langRows.map((l) => [l.code, l.id]));

  for (const a of data.artists) {
    const artistSlug = slugify(a.nameLatin ?? a.name);
    if (DRY) {
      nArtists++;
      for (const al of a.albums) { nAlbums++; nSongs += al.songs.length; }
      continue;
    }
    const artist = await prisma.artist.upsert({
      where: { slug: artistSlug },
      update: {},
      create: {
        slug: artistSlug,
        name: a.name,
        nameLatin: a.nameLatin ?? a.name,
        type: /choir|መዘምራን/i.test(a.name) ? "CHOIR" : "SINGER",
      },
    });
    nArtists++;

    for (const al of a.albums) {
      const albumSlug = slugify(`${a.nameLatin ?? a.name} ${al.title}`);
      const album = await prisma.album.upsert({
        where: { slug: albumSlug },
        update: { year: al.year ?? undefined },
        create: { slug: albumSlug, title: al.title, year: al.year, artistId: artist.id },
      });
      nAlbums++;

      for (const s of al.songs) {
        if (!s.body || s.body.split("\n").filter(Boolean).length < 2) {
          skipped++;
          continue;
        }
        const base = slugify(s.titleLatin ?? s.title);
        // keep slugs stable per artist to avoid cross-artist collisions
        const slug = `${base}-${artistSlug}`.slice(0, 80);
        const languageId = langMap.get(s.language.toLowerCase());
        if (!languageId) {
          console.warn(`Unknown language code "${s.language}" for song "${s.title}" — skipping`);
          skipped++;
          continue;
        }
        await prisma.song.upsert({
          where: { slug },
          update: {
            body: s.body,
            durationSec: s.durationSec,
            trackNo: s.trackNo,
            sourceUrl: s.sourceUrl,
            searchText: buildSearchText(s.title, s.titleLatin, a.name, a.nameLatin, s.body),
          },
          create: {
            slug,
            title: s.title,
            titleLatin: s.titleLatin,
            languageId,
            body: s.body,
            trackNo: s.trackNo,
            durationSec: s.durationSec,
            searchText: buildSearchText(s.title, s.titleLatin, a.name, a.nameLatin, s.body),
            lyricsVisible: VISIBLE,
            sourceUrl: s.sourceUrl,
            artistId: artist.id,
            albumId: album.id,
          },
        });
        nSongs++;
      }
    }
  }

  console.log(
    `${DRY ? "[dry-run] would import" : "Imported"}: ${nArtists} artists, ${nAlbums} albums, ${nSongs} songs (${skipped} skipped — empty lyrics)`
  );
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
