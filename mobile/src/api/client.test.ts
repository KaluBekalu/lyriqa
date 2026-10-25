import { API_BASE, ApiError, apiGet } from "./client";

const fetchMock = jest.fn();
global.fetch = fetchMock as unknown as typeof fetch;

function jsonResponse(body: unknown, status = 200, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", ...headers },
  });
}

beforeEach(() => fetchMock.mockReset());

describe("apiGet", () => {
  it("unwraps the data envelope and passes meta", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ data: { ok: true }, meta: { nextCursor: "c" } }));
    await expect(apiGet("/x")).resolves.toEqual({ data: { ok: true }, meta: { nextCursor: "c" } });
  });

  it("sends the client header and drops undefined and null params", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ data: [] }));
    await apiGet("/songs", { limit: 20, artist: undefined, cursor: null });
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(`${API_BASE}/songs?limit=20`);
    const headers = new Headers(init.headers);
    expect(headers.get("X-Lyriqa-Client")).toMatch(/^mobile\//);
    expect(headers.get("Accept")).toBe("application/json");
  });

  it("throws ApiError with the server code on 404", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({ error: { code: "not_found", message: "Not found." } }, 404),
    );
    const err = await apiGet("/songs/nope").catch((e) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err.status).toBe(404);
    expect(err.code).toBe("not_found");
  });

  it("parses Retry-After on 429", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({ error: { code: "rate_limited", message: "Slow down." } }, 429, {
        "Retry-After": "7",
      }),
    );
    const err = await apiGet("/search", { q: "ab" }).catch((e) => e);
    expect(err.status).toBe(429);
    expect(err.retryAfterMs).toBe(7000);
  });

  it("turns a fetch failure into code network", async () => {
    fetchMock.mockRejectedValue(new TypeError("Network request failed"));
    const err = await apiGet("/health").catch((e) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err.code).toBe("network");
    expect(err.status).toBe(0);
  });

  it("maps a non-JSON error body to http_error", async () => {
    fetchMock.mockResolvedValue(new Response("<html>Bad gateway</html>", { status: 502 }));
    const err = await apiGet("/songs").catch((e) => e);
    expect(err.status).toBe(502);
    expect(err.code).toBe("http_error");
  });
});
