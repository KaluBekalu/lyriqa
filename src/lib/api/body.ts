// PROTOTYPE — body reading with a real byte cap. The Content-Length header is
// client-supplied, so it is only a fast-path check; the stream itself is
// capped while reading.
import type { NextRequest } from "next/server";
import { apiError, ERROR_CODES, invalidRequest } from "./errors";

export async function readJsonWithLimit(
  req: NextRequest,
  maxBytes: number
): Promise<unknown> {
  const declared = Number(req.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > maxBytes) {
    throw apiError(ERROR_CODES.payloadTooLarge);
  }

  const reader = req.body?.getReader();
  if (!reader) throw invalidRequest();

  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      throw apiError(ERROR_CODES.payloadTooLarge);
    }
    chunks.push(value);
  }

  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw invalidRequest();
  }
}
