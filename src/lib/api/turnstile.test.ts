import { afterEach, describe, expect, it, vi } from "vitest";
import { TEST_TOKEN, verifyTurnstile } from "./turnstile";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("verifyTurnstile without a secret (dev/CI)", () => {
  it("accepts only the literal test token", async () => {
    vi.stubEnv("TURNSTILE_SECRET", "");
    await expect(verifyTurnstile(TEST_TOKEN, "1.2.3.4")).resolves.toBe(true);
    await expect(verifyTurnstile("other", "1.2.3.4")).resolves.toBe(false);
    await expect(verifyTurnstile("", "1.2.3.4")).resolves.toBe(false);
  });

  it("throws in production — missing secret is misconfiguration, not an open gate", async () => {
    vi.stubEnv("TURNSTILE_SECRET", "");
    vi.stubEnv("NODE_ENV", "production");
    await expect(verifyTurnstile(TEST_TOKEN, "1.2.3.4")).rejects.toThrow(
      /TURNSTILE_SECRET/
    );
  });
});

describe("verifyTurnstile with a secret", () => {
  function stubFetch(response: Partial<Response> | Error) {
    const impl =
      response instanceof Error
        ? vi.fn().mockRejectedValue(response)
        : vi.fn().mockResolvedValue({ ok: true, json: async () => ({}), ...response });
    vi.stubGlobal("fetch", impl);
    return impl;
  }

  it("passes the secret, token, and ip to siteverify and accepts success", async () => {
    vi.stubEnv("TURNSTILE_SECRET", "s3cret");
    const fetchMock = stubFetch({ json: async () => ({ success: true }) });
    await expect(verifyTurnstile("tok", "1.2.3.4")).resolves.toBe(true);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toContain("challenges.cloudflare.com");
    const body = init.body as URLSearchParams;
    expect(body.get("secret")).toBe("s3cret");
    expect(body.get("response")).toBe("tok");
    expect(body.get("remoteip")).toBe("1.2.3.4");
  });

  it("rejects when cloudflare says no", async () => {
    vi.stubEnv("TURNSTILE_SECRET", "s3cret");
    stubFetch({ json: async () => ({ success: false }) });
    await expect(verifyTurnstile("tok", "1.2.3.4")).resolves.toBe(false);
  });

  it("fails closed on a non-ok response and on network errors", async () => {
    vi.stubEnv("TURNSTILE_SECRET", "s3cret");
    stubFetch({ ok: false });
    await expect(verifyTurnstile("tok", "1.2.3.4")).resolves.toBe(false);
    stubFetch(new Error("network down"));
    await expect(verifyTurnstile("tok", "1.2.3.4")).resolves.toBe(false);
  });

  it("rejects an empty token without calling the network", async () => {
    vi.stubEnv("TURNSTILE_SECRET", "s3cret");
    const fetchMock = stubFetch({});
    await expect(verifyTurnstile("", "1.2.3.4")).resolves.toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
