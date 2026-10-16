/**
 * wikimezmur.org scraper — discovers pages via the published sitemap,
 * fetches song pages politely, and organizes lyrics into structured JSON.
 *
 * Usage:
 *   npx tsx scripts/scrape-wikimezmur.ts [--limit N] [--delay MS] [--out FILE]
 *
 * Output: scraped/wikimezmur.json  { artists: [{ name, nameLatin, albums: [...], songs: [...] }] }
 *
 * Behavior:
 *  - Uses the sitemap index the site publishes for crawlers (NS_0 = content).
 *  - Respects robots.txt disallows (/wiki/Special:, /w/, index.php actions).
 *  - One request at a time with a delay (default 1200ms) and an honest UA.
 *  - Caches every fetched page under scraped/cache/ so re-runs are free.
 *
 * NOTE ON RIGHTS: this collects lyric texts whose copyright belongs to their
 * authors. Scraping for personal/archival use is one thing; republishing on a
 * public site needs permission from rights holders. The importer is a
 * separate, deliberate step for that reason.
 */

import { createHash } from "node:crypto";
import { mkdirSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import path from "node:path";

const BASE = "https://wikimezmur.org";
const SITEMAP_INDEX = `${BASE}/sitemaps/sitemap-index-wikimezmur-wiki_.xml`;
const UA =
  "mezmur-archiver/1.0 (personal archive script; contact: kalubekalu1@gmail.com)";

const args = process.argv.slice(2);
function argVal(flag: string, fallback: string): string {
  const i = args.indexOf(flag);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
}
const LIMIT = Number(argVal("--limit", "0")); // 0 = no limit
const DELAY_MS = Number(argVal("--delay", "1200"));
const OUT = argVal("--out", "scraped/wikimezmur.json");

const CACHE_DIR = "scraped/cache";
mkdirSync(CACHE_DIR, { recursive: true });

// Pages under /am/ that are site chrome, not catalog content.
const NON_CONTENT = new Set([
  "Home", "About", "Contact", "Submit", "SubmitList", "Volunteer", "Donate",
  "How", "Store", "Church_Directory", "Gospel_Singers", "Choirs", "Classics",
  "Privacy_Policy", "Terms",
]);

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

let requestCount = 0;
async function fetchCached(url: string): Promise<string | null> {
  const key = createHash("sha1").update(url).digest("hex");
  const file = path.join(CACHE_DIR, `${key}${url.endsWith(".gz") ? ".gz" : ".html"}`);
  if (existsSync(file)) {
    const buf = readFileSync(file);
    return url.endsWith(".gz") ? gunzipSync(buf).toString("utf8") : buf.toString("utf8");
  }
  await sleep(DELAY_MS);
  requestCount++;
  process.stderr.write(`GET [${requestCount}] ${url}\n`);
  let res: Response;
  try {
    res = await fetch(url, { headers: { "User-Agent": UA } });
  } catch (e) {
    // transient network/socket error — back off and retry indefinitely;
    // the page cache makes restarts cheap so patience beats crashing
    process.stderr.write(`  network error (${(e as Error).message}) — retrying in 20s\n`);
    await sleep(20_000);
    return fetchCached(url);
  }
  if (res.status === 429 || res.status >= 500) {
    process.stderr.write(`  ${res.status} — backing off 30s\n`);
    await sleep(30_000);
    return fetchCached(url);
  }
  if (!res.ok) {
    process.stderr.write(`  ${res.status} — skipped\n`);
    return null;
  }
  const buf = Buffer.from(await res.arrayBuffer());
  writeFileSync(file, buf);
  return url.endsWith(".gz") ? gunzipSync(buf).toString("utf8") : buf.toString("utf8");
}

// ── Parsing helpers ─────────────────────────────────────────────

function extractTag(html: string, re: RegExp): string | null {
  const m = html.match(re);
  return m ? m[1] : null;
}

/** Extract inner HTML of the first <div class="poem">, handling nested divs. */
function extractPoem(html: string): string | null {
  const start = html.search(/<div class="poem">/);
  if (start < 0) return null;
  let i = start + '<div class="poem">'.length;
  let depth = 1;
  const re = /<div\b|<\/div>/g;
  re.lastIndex = i;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    depth += m[0] === "</div>" ? -1 : 1;
    if (depth === 0) return html.slice(i, m.index);
  }
  return null;
}

function htmlToLyrics(fragment: string): string {
  return fragment
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&#039;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&nbsp;/g, " ")
    .replace(/[ \t]*፡[ \t]*/g, " ")       // ethiopic wordspace → plain space
    .replace(/።/g, "")
    .split("\n").map((l) => l.trim()).join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** Normalize Ethiopic wordspace and whitespace in names/titles. */
function clean(s: string): string {
  return s.replace(/\s*፡\s*/g, " ").replace(/\s+/g, " ").trim();
}

/** Split "ገለባ (Geleba) - ዘማሪ (Singer) - ቁ. ፪ (Vol. 2)" into dash segments,
 * each segment giving { geez, latin }. */
function headingSegments(h1: string) {
  const text = clean(h1.replace(/<[^>]+>/g, ""));
  return text.split(/\s[-–—]\s/).map((seg) => {
    const m = seg.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
    return m
      ? { geez: m[1].trim(), latin: m[2].trim() }
      : { geez: seg.trim(), latin: null as string | null };
  });
}

/** Song heading: "እዩልኝ (Eyulign) - ቃልኪዳን ጥላሁን" */
function parseHeading(h1: string) {
  const segs = headingSegments(h1);
  return {
    title: segs[0]?.geez ?? "",
    titleLatin: segs[0]?.latin ?? null,
    artistName: segs.length > 1 ? segs[segs.length - 1].geez : null,
  };
}

/** Album heading: "Artist (Latin) - Album (Latin) [- ቁ. ፪ (Vol. 2)]" */
function parseAlbumHeading(h1: string) {
  const segs = headingSegments(h1);
  const album = segs[1] ?? segs[0];
  return { title: album?.geez ?? "", titleLatin: album?.latin ?? null };
}

function urlParts(u: string) {
  // /am/Artist | /am/Artist/Album | /am/Artist/Album/Song
  // language sections: /am/Tigrinya/… /am/Oromiffa/…
  const p = decodeURIComponent(new URL(u).pathname).replace(/^\/am\//, "");
  let language: "AM" | "TI" | "OM" = "AM";
  let rest = p;
  if (p.startsWith("Tigrinya/")) { language = "TI"; rest = p.slice("Tigrinya/".length); }
  else if (p.startsWith("Oromiffa/")) { language = "OM"; rest = p.slice("Oromiffa/".length); }
  const segs = rest.split("/").filter(Boolean);
  return { language, segs };
}

// ── Data model ──────────────────────────────────────────────────

type ScrapedSong = {
  url: string;
  title: string;
  titleLatin: string | null;
  language: "AM" | "TI" | "OM";
  body: string;
  albumKey: string | null;   // "Artist/Album" url key
  durationSec: number | null;
};

type ScrapedAlbum = { key: string; title: string; titleLatin: string | null; year: number | null; trackOrder: string[] };
type ScrapedArtist = { key: string; name: string; nameLatin: string | null };

// ── Main ────────────────────────────────────────────────────────

async function main() {
  // 1. Discover URLs from the sitemap index (NS_0 = content namespace).
  const index = await fetchCached(SITEMAP_INDEX);
  if (!index) throw new Error("Could not fetch sitemap index");
  const sitemapUrls = [...index.matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map((m) => m[1])
    .filter((u) => u.includes("-NS_0-"));

  const pageUrls: string[] = [];
  for (const sm of sitemapUrls) {
    const xml = await fetchCached(sm);
    if (!xml) continue;
    for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) pageUrls.push(m[1]);
  }

  // 2. Classify. Songs are 3 path segments (artist/album/song) after language.
  const songUrls: string[] = [];
  const albumUrls = new Map<string, string>(); // key → url
  for (const u of pageUrls) {
    if (!u.includes("/am/")) continue;
    const { segs } = urlParts(u);
    if (segs.length === 0 || NON_CONTENT.has(segs[0])) continue;
    if (segs.length === 3) {
      songUrls.push(u);
      albumUrls.set(segs.slice(0, 2).join("/"), u.slice(0, u.lastIndexOf("/")));
    }
  }
  process.stderr.write(
    `Discovered ${pageUrls.length} pages → ${songUrls.length} songs, ${albumUrls.size} albums\n`
  );

  const songsToFetch = LIMIT > 0 ? songUrls.slice(0, LIMIT) : songUrls;

  // 3. Fetch + parse songs.
  const songs: ScrapedSong[] = [];
  const artists = new Map<string, ScrapedArtist>();
  for (const u of songsToFetch) {
    const html = await fetchCached(u);
    if (!html) continue;
    const h1 = extractTag(html, /<h1[^>]*id="firstHeading"[^>]*>(.*?)<\/h1>/s);
    const poem = extractPoem(html);
    if (!h1 || !poem) {
      process.stderr.write(`  no lyrics found: ${u}\n`);
      continue;
    }
    const { title, titleLatin, artistName } = parseHeading(h1);
    const { language, segs } = urlParts(u);
    const [artistKey, albumSeg] = segs;

    const durText = extractTag(html, /ርዝመት[^0-9]*([0-9]+:[0-9]{2})/);
    const durationSec = durText
      ? Number(durText.split(":")[0]) * 60 + Number(durText.split(":")[1])
      : null;

    if (!artists.has(artistKey)) {
      artists.set(artistKey, {
        key: artistKey,
        name: clean(artistName ?? artistKey.replace(/_/g, " ")),
        nameLatin: artistKey.replace(/_/g, " "),
      });
    }
    songs.push({
      url: u,
      title,
      titleLatin,
      language,
      body: htmlToLyrics(poem),
      albumKey: albumSeg ? `${artistKey}/${albumSeg}` : null,
      durationSec,
    });
  }

  // 4. Fetch album pages (year + track order) for albums we saw songs from.
  const albums: ScrapedAlbum[] = [];
  const neededAlbums = new Set(songs.map((s) => s.albumKey).filter(Boolean) as string[]);
  for (const key of neededAlbums) {
    const url = albumUrls.get(key);
    if (!url) continue;
    const html = await fetchCached(url);
    if (!html) continue;
    const h1 = extractTag(html, /<h1[^>]*id="firstHeading"[^>]*>(.*?)<\/h1>/s) ?? "";
    const { title, titleLatin } = parseAlbumHeading(h1);
    const year = extractTag(html, /\((19|20)\d{2}\)/)
      ? Number(html.match(/\(((?:19|20)\d{2})\)/)?.[1])
      : null;
    const trackOrder = [
      ...html.matchAll(new RegExp(`<a href="/am/${key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}/([^"#]+)"`, "g")),
    ].map((m) => decodeURIComponent(m[1]));
    albums.push({ key, title: title || key.split("/")[1].replace(/_/g, " "), titleLatin, year, trackOrder: [...new Set(trackOrder)] });
  }

  // 5. Organize: artist → albums → songs (with track numbers from album order).
  const albumByKey = new Map(albums.map((a) => [a.key, a]));
  const out = {
    scrapedFrom: BASE,
    note: "Lyrics are copyright of their respective authors. Do not republish without permission.",
    counts: { artists: artists.size, albums: albums.length, songs: songs.length },
    artists: [...artists.values()].map((artist) => {
      const artistSongs = songs.filter((s) => urlParts(s.url).segs[0] === artist.key);
      const artistAlbumKeys = [...new Set(artistSongs.map((s) => s.albumKey).filter(Boolean))] as string[];
      return {
        name: artist.name,
        nameLatin: artist.nameLatin,
        sourceKey: artist.key,
        albums: artistAlbumKeys.map((ak) => {
          const album = albumByKey.get(ak);
          const tracks = artistSongs.filter((s) => s.albumKey === ak);
          const order = album?.trackOrder ?? [];
          return {
            title: album?.title ?? ak.split("/")[1].replace(/_/g, " "),
            titleLatin: album?.titleLatin ?? null,
            year: album?.year ?? null,
            songs: tracks
              .map((s) => ({
                title: s.title,
                titleLatin: s.titleLatin,
                language: s.language,
                trackNo: (() => {
                  const slug = decodeURIComponent(s.url.split("/").pop()!);
                  const i = order.indexOf(slug);
                  return i >= 0 ? i + 1 : null;
                })(),
                durationSec: s.durationSec,
                body: s.body,
                sourceUrl: s.url,
              }))
              .sort((a, b) => (a.trackNo ?? 999) - (b.trackNo ?? 999)),
          };
        }),
      };
    }),
  };

  mkdirSync(path.dirname(OUT), { recursive: true });
  writeFileSync(OUT, JSON.stringify(out, null, 2));
  process.stderr.write(
    `\nWrote ${OUT}: ${out.counts.songs} songs, ${out.counts.albums} albums, ${out.counts.artists} artists (${requestCount} live requests)\n`
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
