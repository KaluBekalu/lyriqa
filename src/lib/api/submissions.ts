// PROTOTYPE — submissions write path. Payload shape is byte-compatible with
// the website's contribute action (src/lib/actions/submit.ts) so the existing
// moderation flow consumes API submissions unchanged. Production adds a
// Turnstile bot check in front of this.
import { apiPrisma as prisma } from "@/lib/api/db";
import { getApprovedLanguages } from "@/lib/languages";
import { type SubmissionFields, validateSubmission } from "@/lib/validate";
import { PUBLIC_SONG_WHERE } from "./dto";
import { apiError, ERROR_CODES, notFound } from "./errors";

export type SubmissionInput = SubmissionFields & { songSlug?: string };

export async function createSubmission(
  input: SubmissionInput
): Promise<{ id: string }> {
  const approvedCodes = (await getApprovedLanguages()).map((l) => l.code);
  const result = validateSubmission(input, approvedCodes);
  if (!result.ok) {
    throw apiError(ERROR_CODES.validationFailed, { fields: result.errors });
  }

  let songId: string | null = null;
  if (input.kind === "CORRECTION" && input.songSlug) {
    const song = await prisma.song.findFirst({
      where: { slug: input.songSlug, ...PUBLIC_SONG_WHERE },
      select: { id: true },
    });
    if (!song) throw notFound();
    songId = song.id;
  }

  const created = await prisma.submission.create({
    data: {
      kind: input.kind,
      songId,
      contributorName: input.contributorName?.trim() || null,
      contributorEmail: input.contributorEmail?.trim() || null,
      payload: {
        title: input.title.trim(),
        artistName: input.artistName.trim(),
        albumTitle: input.albumTitle?.trim() || null,
        language: input.language,
        newLanguage:
          input.language === "__new__"
            ? input.newLanguage?.trim() || null
            : null,
        body: input.body.trim(),
        youtubeUrl: input.youtubeUrl?.trim() || null,
      },
    },
    select: { id: true },
  });
  return { id: created.id };
}
