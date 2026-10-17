/**
 * One-off section enrichment: label verse/chorus structure for songs where
 * deterministic detection (አዝ markers + repetition) found no chorus, using
 * the Claude Batches API (50% discount, model: claude-haiku-4-5).
 *
 * Usage:
 *   npx tsx scripts/enrich-sections.ts submit            # create the batch
 *   npx tsx scripts/enrich-sections.ts apply             # poll, validate, write back
 *   npx tsx scripts/enrich-sections.ts apply --dry-run   # validate only, no DB writes
 *
 * Requires ANTHROPIC_API_KEY in the environment / .env.
 *
 * Safety: the model only *labels line ranges* — lyric text is never
 * regenerated. Invalid or low-confidence labelings are skipped and reported.
 */

import "dotenv/config";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import Anthropic from "@anthropic-ai/sdk";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { parseLyrics, stripSectionHeaders } from "../src/lib/lyrics";
import { buildSearchText } from "../src/lib/translit";

const MODEL = "claude-haiku-4-5";
const STATE_FILE = "scraped/enrich-batch.json";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});
const client = new Anthropic();

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["has_chorus", "confidence", "sections"],
  properties: {
    has_chorus: { type: "boolean" },
    confidence: { type: "string", enum: ["high", "low"] },
    sections: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["kind", "start_line", "end_line"],
        properties: {
          kind: { type: "string", enum: ["verse", "chorus"] },
          start_line: { type: "integer" },
          end_line: { type: "integer" },
        },
      },
    },
  },
} as const;

type Labeling = {
  has_chorus: boolean;
  confidence: "high" | "low";
  sections: { kind: "verse" | "chorus"; start_line: number; end_line: number }[];
};

function songLines(body: string): string[] {
  return body
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
}

function prompt(lines: string[]): string {
  const numbered = lines.map((l, i) => `${i + 1}: ${l}`).join("\n");
  return `Below are the lyrics of an Ethiopian Christian mezmur (hymn), one numbered line per row. Segment them into contiguous sections and label each section "verse" or "chorus".

Guidance:
- The chorus (አዝማች) is the refrain — typically a block that repeats verbatim or near-verbatim later in the song, or a block addressed as a communal refrain. Repeat markers like (2x) or (፪x) often end a chorus.
- Every line must belong to exactly one section; sections must be contiguous and in order (cover lines 1 through ${lines.length} with no gaps or overlaps).
- If the song has no refrain structure, set has_chorus=false and label everything as verse sections.
- Set confidence="low" if the structure is genuinely ambiguous.

Lyrics:
${numbered}`;
}

async function candidates() {
  const songs = await prisma.song.findMany({
    include: { artist: { select: { name: true, nameLatin: true } } },
  });
  return songs.filter(
    (s) => !parseLyrics(s.body).some((st) => st.type === "chorus")
  );
}

async function submit() {
  const songs = await candidates();
  console.log(`candidates without detected chorus: ${songs.length}`);

  const requests = songs.map((s) => ({
    custom_id: s.slug.slice(0, 64),
    params: {
      model: MODEL,
      max_tokens: 1500,
      output_config: { format: { type: "json_schema" as const, schema: SCHEMA } },
      messages: [{ role: "user" as const, content: prompt(songLines(s.body)) }],
    },
  }));

  const batch = await client.messages.batches.create({ requests });
  mkdirSync("scraped", { recursive: true });
  writeFileSync(
    STATE_FILE,
    JSON.stringify({ batchId: batch.id, submitted: requests.length, model: MODEL }, null, 2)
  );
  console.log(`batch ${batch.id} submitted (${requests.length} requests, model ${MODEL})`);
  console.log(`poll + apply with: npx tsx scripts/enrich-sections.ts apply`);
}

function validate(labeling: Labeling, lineCount: number): string | null {
  const secs = labeling.sections;
  if (!secs.length) return "no sections";
  let expect = 1;
  let chorusLines = 0;
  for (const s of secs) {
    if (s.start_line !== expect) return `gap/overlap at line ${s.start_line}`;
    if (s.end_line < s.start_line) return "inverted section";
    if (s.kind === "chorus") chorusLines += s.end_line - s.start_line + 1;
    expect = s.end_line + 1;
  }
  if (expect !== lineCount + 1) return `coverage ends at ${expect - 1}, want ${lineCount}`;
  if (labeling.has_chorus && chorusLines === 0) return "has_chorus but no chorus section";
  if (chorusLines > lineCount * 0.6) return "chorus suspiciously large";
  return null;
}

function rebuild(lines: string[], labeling: Labeling): string {
  return labeling.sections
    .map((s) => {
      const text = lines.slice(s.start_line - 1, s.end_line).join("\n");
      return s.kind === "chorus" ? `[chorus]\n${text}` : text;
    })
    .join("\n\n");
}

async function apply(dryRun: boolean) {
  const state = JSON.parse(readFileSync(STATE_FILE, "utf8"));
  console.log(`polling batch ${state.batchId}…`);

  // poll until ended (batches usually finish well under an hour)
  for (;;) {
    const batch = await client.messages.batches.retrieve(state.batchId);
    if (batch.processing_status === "ended") break;
    console.log(
      `  ${batch.processing_status} — processing: ${batch.request_counts.processing}, done: ${batch.request_counts.succeeded + batch.request_counts.errored}`
    );
    await new Promise((r) => setTimeout(r, 30_000));
  }

  const songs = await prisma.song.findMany({
    include: { artist: { select: { name: true, nameLatin: true } } },
  });
  const bySlug = new Map(songs.map((s) => [s.slug.slice(0, 64), s]));

  const report = { applied: 0, noChorus: 0, lowConfidence: 0, invalid: 0, errored: 0 };
  const skipped: Record<string, string> = {};

  for await (const result of await client.messages.batches.results(state.batchId)) {
    const song = bySlug.get(result.custom_id);
    if (!song) continue;

    if (result.result.type !== "succeeded") {
      report.errored++;
      skipped[song.slug] = result.result.type;
      continue;
    }
    if (result.result.message.stop_reason === "refusal") {
      report.errored++;
      skipped[song.slug] = "refusal";
      continue;
    }

    const textBlock = result.result.message.content.find((b) => b.type === "text");
    if (!textBlock || textBlock.type !== "text") {
      report.invalid++;
      continue;
    }
    let labeling: Labeling;
    try {
      labeling = JSON.parse(textBlock.text);
    } catch {
      report.invalid++;
      skipped[song.slug] = "unparseable";
      continue;
    }

    if (!labeling.has_chorus) {
      report.noChorus++;
      continue; // genuinely through-composed — leave untouched
    }
    if (labeling.confidence === "low") {
      report.lowConfidence++;
      skipped[song.slug] = "low confidence";
      continue;
    }
    const lines = songLines(song.body);
    const problem = validate(labeling, lines.length);
    if (problem) {
      report.invalid++;
      skipped[song.slug] = problem;
      continue;
    }

    const newBody = rebuild(lines, labeling);
    if (!dryRun) {
      await prisma.song.update({
        where: { id: song.id },
        data: {
          body: newBody,
          searchText: buildSearchText(
            song.title,
            song.titleLatin,
            song.artist.name,
            song.artist.nameLatin,
            stripSectionHeaders(newBody)
          ),
        },
      });
    }
    report.applied++;
  }

  writeFileSync(
    "scraped/enrich-report.json",
    JSON.stringify({ ...report, dryRun, skipped }, null, 2)
  );
  console.log(dryRun ? "[dry-run] " : "", report);
  console.log("details: scraped/enrich-report.json");
}

const cmd = process.argv[2];
const dry = process.argv.includes("--dry-run");
(cmd === "submit" ? submit() : cmd === "apply" ? apply(dry) : Promise.reject(new Error("usage: submit | apply [--dry-run]")))
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
