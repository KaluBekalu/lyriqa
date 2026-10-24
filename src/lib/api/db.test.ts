import { afterEach, describe, expect, it, vi } from "vitest";

// Fresh module per test so the cached client and global don't leak between
// env scenarios.
async function freshApiPrisma() {
  vi.resetModules();
  (globalThis as { apiPrisma?: unknown }).apiPrisma = undefined;
  const mod = await import("./db");
  return mod.apiPrisma;
}

afterEach(() => {
  vi.unstubAllEnvs();
  (globalThis as { apiPrisma?: unknown }).apiPrisma = undefined;
});

describe("apiPrisma", () => {
  it("importing without any database env does not throw", async () => {
    vi.stubEnv("DATABASE_URL_API", "");
    vi.stubEnv("DATABASE_URL", "");
    await expect(freshApiPrisma()).resolves.toBeDefined();
  });

  it("first use without DATABASE_URL_API throws in production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("DATABASE_URL_API", "");
    vi.stubEnv("DATABASE_URL", "postgresql://full-access@example/db");
    const client = await freshApiPrisma();
    expect(() => client.song).toThrowError(/DATABASE_URL_API/);
  });

  it("first use with no env at all names the missing variables", async () => {
    vi.stubEnv("DATABASE_URL_API", "");
    vi.stubEnv("DATABASE_URL", "");
    const client = await freshApiPrisma();
    expect(() => client.song).toThrowError(/DATABASE_URL_API nor DATABASE_URL/);
  });

  it("falls back to DATABASE_URL outside production, with a warning", async () => {
    vi.stubEnv("DATABASE_URL_API", "");
    vi.stubEnv("DATABASE_URL", "postgresql://dev@localhost:5432/dev");
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const client = await freshApiPrisma();
    expect(client.song).toBeDefined();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("falling back"));
    warn.mockRestore();
  });
});
