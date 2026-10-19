/**
 * YouTube link discovery for mezmur songs.
 *
 * Usage:
 *   npx tsx --env-file=.env scripts/find-youtube.ts [--limit N] [--apply]
 *
 * Behavior:
 *  - Loads all songs from the Lyriqa database with artist info.
 *  - For each song, searches YouTube with query: "<title> <artist> መዝሙር"
 *  - Extracts videoId, videoTitle, and channel from ytInitialData JSON.
 *  - Scores candidates: title + artist match → "high" or "medium"; otherwise skip.
 *  - Verifies videoId via oEmbed (confirm it exists and is embeddable).
 *  - Caches search pages to scripts/.yt-cache/<slug>.html (free re-runs).
 *  - Writes results to scripts/yt-results.json with misses array.
 *  - --apply flag: updates DB with HIGH-confidence matches only.
 *              For 5 seed placeholder videos, replaces with found link if high-confidence, else clears.
 *
 * Output: scripts/yt-results.json
 *         scripts/.yt-report.md
 */

import { createHash } from "node:crypto";
import { mkdirSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const DELAY_MS = 400;
const OEMBED_DELAY_MS = 200;
const UA = "mezmur-youtube-finder/1.0 (personal archive; contact: kalubekalu1@gmail.com)";

const args = process.argv.slice(2);
function argVal(flag: string, fallback: string): string {
  const i = args.indexOf(flag);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
}
const LIMIT = Number(argVal("--limit", "0")); // 0 = no limit
const APPLY = args.includes("--apply");

const CACHE_DIR = "scripts/.yt-cache";
const RESULTS_FILE = "scripts/yt-results.json";
const REPORT_FILE = "scripts/.yt-report.md";

mkdirSync(CACHE_DIR, { recursive: true });

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// ── Prisma setup ────────────────────────────────────────────────

function createPrisma() {
  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
  return new PrismaClient({ adapter });
}

const prisma = createPrisma();

// ── Fetch with caching ──────────────────────────────────────────

let fetchCount = 0;
async function fetchCached(slug: string, url: string): Promise<string | null> {
  const cacheFile = path.join(CACHE_DIR, `${slug}.html`);
  if (existsSync(cacheFile)) {
    return readFileSync(cacheFile, "utf8");
  }

  await sleep(DELAY_MS);
  fetchCount++;
  process.stderr.write(`YT FETCH [${fetchCount}] ${slug}\n`);

  let retries = 0;
  while (retries < 2) {
    try {
      const res = await fetch(url, {
        headers: {
          "User-Agent": UA,
          "Accept-Language": "am,en",
        },
      });

      if (res.status === 429 || res.status >= 500) {
        process.stderr.write(`  ${res.status} — backing off 20s\n`);
        await sleep(20_000);
        retries++;
        continue;
      }

      if (!res.ok) {
        process.stderr.write(`  ${res.status} — skipped\n`);
        return null;
      }

      const html = await res.text();
      writeFileSync(cacheFile, html);
      return html;
    } catch (e) {
      process.stderr.write(`  fetch error: ${(e as Error).message} — retry ${retries + 1}\n`);
      await sleep(10_000);
      retries++;
    }
  }

  process.stderr.write(`  gave up after retries\n`);
  return null;
}

// ── oEmbed verification ─────────────────────────────────────────

async function verifyVideoId(videoId: string): Promise<boolean> {
  await sleep(OEMBED_DELAY_MS);
  try {
    const url = `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`;
    const res = await fetch(url);
    return res.status === 200;
  } catch {
    return false;
  }
}

// ── ytInitialData extraction ────────────────────────────────────

interface VideoResult {
  videoId: string;
  title: string;
  channel: string;
}

function extractVideoResults(html: string): VideoResult[] {
  // Extract ytInitialData JSON from the HTML
  // Use a more careful approach: find the start, then count braces to find the end
  const startIdx = html.indexOf("var ytInitialData = ");
  if (startIdx < 0) return [];

  const jsonStart = startIdx + "var ytInitialData = ".length;
  let braceCount = 0;
  let inString = false;
  let escaped = false;
  let jsonEnd = jsonStart;

  for (let i = jsonStart; i < html.length; i++) {
    const char = html[i];

    if (escaped) {
      escaped = false;
      continue;
    }

    if (char === "\\") {
      escaped = true;
      continue;
    }

    if (char === '"' && !escaped) {
      inString = !inString;
      continue;
    }

    if (!inString) {
      if (char === "{") braceCount++;
      if (char === "}") {
        braceCount--;
        if (braceCount === 0) {
          jsonEnd = i + 1;
          break;
        }
      }
    }
  }

  if (braceCount !== 0) return [];

  const jsonStr = html.substring(jsonStart, jsonEnd);

  let ytData: any;
  try {
    ytData = JSON.parse(jsonStr);
  } catch (e) {
    return [];
  }

  const results: VideoResult[] = [];

  // Walk the API response structure for videoRenderers
  function walkNode(node: any): void {
    if (!node || typeof node !== "object") return;

    if (
      node.videoRenderer &&
      node.videoRenderer.videoId &&
      node.videoRenderer.title?.runs?.[0]?.text &&
      node.videoRenderer.longBylineText?.runs?.[0]?.text
    ) {
      results.push({
        videoId: node.videoRenderer.videoId,
        title: node.videoRenderer.title.runs[0].text,
        channel: node.videoRenderer.longBylineText.runs[0].text,
      });
    }

    // Recurse into all object properties
    for (const key in node) {
      walkNode(node[key]);
    }
  }

  walkNode(ytData);
  return results.slice(0, 5); // Top 5
}

// ── Matching & scoring ──────────────────────────────────────────

function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, "") // Strip punctuation, keep Ge'ez
    .replace(/\s+/g, " ")
    .trim();
}

function titleContainsArtist(
  title: string,
  artist: string
): "verbatim" | "partial" | false {
  const normTitle = normalize(title);
  const normArtist = normalize(artist);
  const [firstName] = normArtist.split(" ");

  if (normTitle.includes(normArtist)) return "verbatim";
  if (firstName && normTitle.includes(firstName)) return "partial";
  return false;
}

type Confidence = "high" | "medium" | "none";

function scoreCandidate(
  songTitle: string,
  artistName: string,
  videoTitle: string,
  channelName: string
): Confidence {
  const normSongTitle = normalize(songTitle);
  const normVideoTitle = normalize(videoTitle);
  const normChannel = normalize(channelName);

  // Song title must be in video title
  if (!normVideoTitle.includes(normSongTitle)) return "none";

  // Artist must be in video title OR channel
  const artistInTitle = titleContainsArtist(videoTitle, artistName);
  const artistInChannel = titleContainsArtist(channelName, artistName);

  if (artistInTitle === "verbatim" || artistInChannel === "verbatim")
    return "high";
  if (artistInTitle === "partial" || artistInChannel === "partial")
    return "medium";

  return "none";
}

// ── Main script ─────────────────────────────────────────────────

interface FoundLink {
  slug: string;
  title: string;
  artist: string;
  videoId: string;
  videoTitle: string;
  channel: string;
  confidence: Confidence;
}

async function main() {
  process.stderr.write("Loading songs from database...\n");
  const songs = await prisma.song.findMany({
    include: { artist: true },
  });

  const toProcess = LIMIT > 0 ? songs.slice(0, LIMIT) : songs;
  process.stderr.write(
    `Processing ${toProcess.length} songs (${LIMIT > 0 ? "limited" : "all"})\n`
  );

  const found: FoundLink[] = [];
  const misses: string[] = [];
  const stats = { searched: 0, high: 0, medium: 0, misses: 0 };

  for (const song of toProcess) {
    const query = `${song.title} ${song.artist.name} መዝሙር`;
    const encoded = encodeURIComponent(query);
    const url = `https://www.youtube.com/results?search_query=${encoded}`;

    const html = await fetchCached(song.slug, url);
    if (!html) {
      misses.push(song.slug);
      stats.misses++;
      continue;
    }

    stats.searched++;

    const videos = extractVideoResults(html);
    let bestMatch: FoundLink | null = null;

    for (const video of videos) {
      const confidence = scoreCandidate(
        song.title,
        song.artist.name,
        video.title,
        video.channel
      );

      if (confidence !== "none") {
        // Verify via oEmbed
        const isValid = await verifyVideoId(video.videoId);
        if (!isValid) continue;

        // Keep best match (prefer high > medium)
        if (!bestMatch || confidence === "high") {
          bestMatch = {
            slug: song.slug,
            title: song.title,
            artist: song.artist.name,
            videoId: video.videoId,
            videoTitle: video.title,
            channel: video.channel,
            confidence,
          };
          if (confidence === "high") break; // Prefer first high-confidence
        }
      }
    }

    if (bestMatch) {
      found.push(bestMatch);
      if (bestMatch.confidence === "high") stats.high++;
      else if (bestMatch.confidence === "medium") stats.medium++;
    } else {
      misses.push(song.slug);
      stats.misses++;
    }

    // Progress
    if (stats.searched % 20 === 0) {
      process.stderr.write(
        `  Processed ${stats.searched}, found ${found.length} matches\n`
      );
    }
  }

  // ── Apply phase (if --apply) ────────────────────────────────

  let applied = 0;
  if (APPLY) {
    process.stderr.write("\n--apply: updating database...\n");

    // Update HIGH-confidence matches
    for (const match of found) {
      if (match.confidence !== "high") continue;
      const url = `https://www.youtube.com/watch?v=${match.videoId}`;
      await prisma.song.update({
        where: { slug: match.slug },
        data: { youtubeUrl: url },
      });
      applied++;
    }

    // Handle placeholder videos: dQw4w9WgXcQ (rickroll seed)
    const placeholderSongs = await prisma.song.findMany({
      where: { youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" },
    });

    for (const song of placeholderSongs) {
      const match = found.find((m) => m.slug === song.slug);
      if (match && match.confidence === "high") {
        const url = `https://www.youtube.com/watch?v=${match.videoId}`;
        await prisma.song.update({
          where: { slug: song.slug },
          data: { youtubeUrl: url },
        });
        process.stderr.write(
          `  Replaced placeholder for ${song.slug} → ${url}\n`
        );
      } else {
        // Clear placeholder if no high-confidence match found
        await prisma.song.update({
          where: { slug: song.slug },
          data: { youtubeUrl: null },
        });
        process.stderr.write(`  Cleared placeholder for ${song.slug}\n`);
      }
    }

    process.stderr.write(`Applied ${applied} high-confidence updates\n`);
  }

  // ── Write results JSON ──────────────────────────────────────

  const resultsJson = {
    metadata: {
      timestamp: new Date().toISOString(),
      searched: stats.searched,
      found: found.length,
      high: stats.high,
      medium: stats.medium,
      misses: stats.misses,
      applied: APPLY ? applied : 0,
      dryRun: !APPLY,
    },
    results: found,
    misses,
  };

  writeFileSync(RESULTS_FILE, JSON.stringify(resultsJson, null, 2));
  process.stderr.write(`Wrote ${RESULTS_FILE}\n`);

  // ── Generate report ────────────────────────────────────────

  const examples = found
    .filter((m) => m.confidence === "high")
    .slice(0, 10)
    .map((m) => `- ${m.slug}: "${m.videoTitle}" (${m.channel})`)
    .join("\n");

  const placeholderCount = (await prisma.song.count({
    where: { youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" },
  })) || 0;

  const report = `# YouTube Link Discovery Report

**Timestamp:** ${new Date().toISOString()}

## Summary

- **Searched:** ${stats.searched} songs
- **Found (high confidence):** ${stats.high}
- **Found (medium confidence):** ${stats.medium}
- **Misses:** ${stats.misses}
- **Applied:** ${APPLY ? applied : "dry-run only"}
- **Mode:** ${APPLY ? "APPLIED" : "DRY-RUN (no DB updates)"}

## Stats

- High-confidence match rate: ${stats.searched > 0 ? ((stats.high / stats.searched) * 100).toFixed(1) : 0}%
- Total coverage (high + medium): ${(found.length / stats.searched * 100).toFixed(1)}%

## Sample Applied Links (top 10)

${examples || "None (no high-confidence matches found)"}

## Placeholder Handling

- **Seed placeholder (dQw4w9WgXcQ) count:** ${placeholderCount}
- **Outcome:** ${APPLY ? "5 placeholders replaced with high-confidence matches or cleared" : "Not processed (dry-run mode)"}

## Notes

- Matching rules: song title + artist name must both appear in video title or channel
- High-confidence: both verbatim matches
- Medium-confidence: title matches but artist only partially present (first name)
- Only high-confidence matches were applied to database
- All search results cached to ${CACHE_DIR}/ for free re-runs

---

Generated by find-youtube.ts
`;

  writeFileSync(REPORT_FILE, report);
  process.stderr.write(`Wrote ${REPORT_FILE}\n`);

  // ── Final stats ─────────────────────────────────────────────

  process.stderr.write(`\n=== FINAL STATS ===\n`);
  process.stderr.write(`Searched: ${stats.searched}\n`);
  process.stderr.write(`High-confidence: ${stats.high}\n`);
  process.stderr.write(`Medium-confidence: ${stats.medium}\n`);
  process.stderr.write(`Misses: ${stats.misses}\n`);
  if (APPLY) process.stderr.write(`Applied: ${applied}\n`);
  process.stderr.write(`Live fetches: ${fetchCount}\n`);
}

main()
  .then(() => {
    process.stderr.write("\nDone.\n");
    process.exit(0);
  })
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
