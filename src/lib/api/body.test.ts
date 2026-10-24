import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { readJsonWithLimit } from "./body";
import { ApiError } from "./errors";

function streamReq(chunks: string[], headers: Record<string, string> = {}) {
  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      for (const c of chunks) controller.enqueue(encoder.encode(c));
      controller.close();
    },
  });
  return new NextRequest("http://localhost/api/v1/submissions", {
    method: "POST",
    body,
    headers,
    // duplex is required for stream bodies at runtime.
    duplex: "half",
  } as unknown as ConstructorParameters<typeof NextRequest>[1]);
}

describe("readJsonWithLimit", () => {
  it("parses a body within the limit", async () => {
    const result = await readJsonWithLimit(streamReq(['{"a":', "1}"]), 1024);
    expect(result).toEqual({ a: 1 });
  });

  it("rejects via the declared Content-Length fast path", async () => {
    const req = streamReq(["{}"], { "content-length": "99999" });
    await expect(readJsonWithLimit(req, 1024)).rejects.toMatchObject({
      status: 413,
    });
  });

  it("rejects an oversized body even without a Content-Length header", async () => {
    // The real defense: actual bytes exceed the cap mid-stream.
    const big = "x".repeat(600);
    const req = streamReq([`{"pad":"`, big, big, `"}`]);
    await expect(readJsonWithLimit(req, 1024)).rejects.toMatchObject({
      status: 413,
    });
  });

  it("rejects a forged small Content-Length when the body is bigger", async () => {
    const big = "x".repeat(2048);
    const req = streamReq([`{"pad":"${big}"}`], { "content-length": "10" });
    await expect(readJsonWithLimit(req, 1024)).rejects.toMatchObject({
      status: 413,
    });
  });

  it("rejects malformed JSON with a 400 ApiError", async () => {
    await expect(readJsonWithLimit(streamReq(["{not json"]), 1024)).rejects.toBeInstanceOf(
      ApiError
    );
  });
});
