import { readJsonWithLimit } from "@/lib/api/body";
import { MAX_SUBMISSION_BYTES } from "@/lib/api/constants";
import { apiError, ERROR_CODES, invalidRequest } from "@/lib/api/errors";
import { parseSlug } from "@/lib/api/params";
import { clientIp } from "@/lib/api/ratelimit";
import { ok, withApi } from "@/lib/api/respond";
import { createSubmission, type SubmissionInput } from "@/lib/api/submissions";
import { verifyTurnstile } from "@/lib/api/turnstile";

export const POST = withApi(
  async (req) => {
    const raw = await readJsonWithLimit(req, MAX_SUBMISSION_BYTES);
    if (typeof raw !== "object" || raw === null) throw invalidRequest();
    const b = raw as Record<string, unknown>;
    const str = (k: string) => (typeof b[k] === "string" ? (b[k] as string) : "");

    // Honeypot: bots that fill the hidden field get a fake success and
    // nothing is written.
    if (str("website").trim() !== "") {
      return ok({ accepted: true }, { status: 201 });
    }

    // Bot check: a single-use Turnstile token issued to the app's widget.
    if (!(await verifyTurnstile(str("turnstileToken"), clientIp(req)))) {
      throw apiError(ERROR_CODES.botCheckFailed);
    }

    if (b.kind !== "NEW_SONG" && b.kind !== "CORRECTION") {
      throw apiError(ERROR_CODES.validationFailed, {
        fields: { kind: "errors.kindInvalid" },
      });
    }
    if (b.kind === "CORRECTION" && str("songSlug").trim() === "") {
      throw apiError(ERROR_CODES.validationFailed, {
        fields: { songSlug: "errors.songNotFound" },
      });
    }

    const input: SubmissionInput = {
      kind: b.kind,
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
