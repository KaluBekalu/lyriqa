import { MAX_SUBMISSION_BYTES } from "@/lib/api/constants";
import { apiError, ERROR_CODES, invalidRequest } from "@/lib/api/errors";
import { parseSlug } from "@/lib/api/params";
import { ok, withApi } from "@/lib/api/respond";
import { createSubmission, type SubmissionInput } from "@/lib/api/submissions";

export const POST = withApi(
  async (req) => {
    const length = Number(req.headers.get("content-length") ?? 0);
    if (length > MAX_SUBMISSION_BYTES) {
      throw apiError(ERROR_CODES.payloadTooLarge);
    }

    let raw: unknown;
    try {
      raw = await req.json();
    } catch {
      throw invalidRequest();
    }
    if (typeof raw !== "object" || raw === null) throw invalidRequest();
    const b = raw as Record<string, unknown>;
    const str = (k: string) => (typeof b[k] === "string" ? (b[k] as string) : "");

    // Honeypot: bots that fill the hidden field get a fake success and
    // nothing is written.
    if (str("website").trim() !== "") return ok({ accepted: true }, { status: 201 });

    const input: SubmissionInput = {
      kind: b.kind === "CORRECTION" ? "CORRECTION" : "NEW_SONG",
      title: str("title"),
      artistName: str("artistName"),
      albumTitle: str("albumTitle"),
      language: str("language"),
      newLanguage: str("newLanguage"),
      body: str("body"),
      youtubeUrl: str("youtubeUrl"),
      contributorName: str("contributorName"),
      contributorEmail: str("contributorEmail"),
      rightsAffirmed: b.rightsAffirmed === true,
      website: "",
      songSlug: str("songSlug") ? parseSlug(str("songSlug")) : undefined,
    };

    const { id } = await createSubmission(input);
    return ok({ id, accepted: true }, { status: 201 });
  },
  { bucket: "submit" }
);
