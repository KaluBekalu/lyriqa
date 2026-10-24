import { beforeEach, describe, expect, it, vi } from "vitest";
import { resetRateLimits } from "@/lib/api/ratelimit";
import * as submissions from "@/lib/api/submissions";
import { apiReq, routeCtx } from "@/lib/api/test-utils";
import { OPTIONS, POST } from "./route";

vi.mock("@/lib/api/submissions", () => ({ createSubmission: vi.fn() }));
const createSubmission = vi.mocked(submissions.createSubmission);

const FIELDS = {
  kind: "NEW_SONG",
  title: "አዲስ",
  artistName: "ሀ",
  language: "am",
  body: "lyric text",
  rightsAffirmed: true,
};

function post(body: unknown, headers: Record<string, string> = {}) {
  const payload = JSON.stringify(body);
  return apiReq("/submissions", {
    method: "POST",
    body: payload,
    headers: {
      "content-type": "application/json",
      "content-length": String(Buffer.byteLength(payload)),
      "x-forwarded-for": "7.7.7.7",
      ...headers,
    },
  });
}

beforeEach(() => {
  vi.resetAllMocks();
  resetRateLimits();
  createSubmission.mockResolvedValue({ id: "sub1" });
});

describe("POST /api/v1/submissions", () => {
  it("creates a submission and returns 201 with no-store", async () => {
    const res = await POST(post(FIELDS), routeCtx());
    expect(res.status).toBe(201);
    expect(await res.json()).toEqual({ data: { id: "sub1", accepted: true } });
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    expect(createSubmission).toHaveBeenCalledWith(
      expect.objectContaining({ kind: "NEW_SONG", title: "አዲስ", website: "" })
    );
  });

  it("honeypot: fake success, nothing written", async () => {
    const res = await POST(post({ ...FIELDS, website: "spam.example" }), routeCtx());
    expect(res.status).toBe(201);
    expect(createSubmission).not.toHaveBeenCalled();
  });

  it("rejects an oversized body with 413 before parsing", async () => {
    const res = await POST(
      post(FIELDS, { "content-length": "100000" }),
      routeCtx()
    );
    expect(res.status).toBe(413);
    expect(createSubmission).not.toHaveBeenCalled();
  });

  it("rejects an unknown kind with 422 and a field error", async () => {
    const res = await POST(post({ ...FIELDS, kind: "new_song" }), routeCtx());
    expect(res.status).toBe(422);
    const body = await res.json();
    expect(body.error.code).toBe("validation_failed");
    expect(body.error.fields.kind).toBeDefined();
    expect(createSubmission).not.toHaveBeenCalled();
  });

  it("rejects a CORRECTION without songSlug with 422", async () => {
    const res = await POST(
      post({ ...FIELDS, kind: "CORRECTION" }),
      routeCtx()
    );
    expect(res.status).toBe(422);
    expect((await res.json()).error.fields.songSlug).toBeDefined();
    expect(createSubmission).not.toHaveBeenCalled();
  });

  it("answers CORS preflight", async () => {
    const res = OPTIONS();
    expect(res.status).toBe(204);
    expect(res.headers.get("Access-Control-Allow-Methods")).toContain("POST");
  });

  it("rejects malformed JSON with 400", async () => {
    const req = apiReq("/submissions", {
      method: "POST",
      body: "{not json",
      headers: { "x-forwarded-for": "7.7.7.8" },
    });
    const res = await POST(req, routeCtx());
    expect(res.status).toBe(400);
  });

  it("rate limits after 5 submissions per hour per IP with Retry-After", async () => {
    for (let i = 0; i < 5; i++) {
      expect((await POST(post(FIELDS), routeCtx())).status).toBe(201);
    }
    const sixth = await POST(post(FIELDS), routeCtx());
    expect(sixth.status).toBe(429);
    expect((await sixth.json()).error.code).toBe("rate_limited");
    expect(Number(sixth.headers.get("Retry-After"))).toBeGreaterThan(0);
  });
});
