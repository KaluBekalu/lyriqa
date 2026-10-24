// Integration test for the lyriqa_api_ro grants (scripts/db-grants.sql).
// Runs only when both connection strings are configured; CI provides them
// when the grants job is enabled.
import { describe, expect, it } from "vitest";
import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const apiUrl = process.env.DATABASE_URL_API;
const ownerUrl = process.env.DATABASE_URL;

function clientFor(connectionString: string) {
  return new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
}

describe.skipIf(!apiUrl || !ownerUrl)("lyriqa_api_ro grants", () => {
  it("enforces least privilege", async () => {
    const api = clientFor(apiUrl as string);
    const owner = clientFor(ownerUrl as string);
    try {
      // Can read the public catalog.
      await expect(api.song.count()).resolves.toBeGreaterThanOrEqual(0);
      await expect(api.artist.count()).resolves.toBeGreaterThanOrEqual(0);

      // Cannot read admin users at all.
      await expect(api.adminUser.findMany()).rejects.toThrow(/permission denied/i);

      // Cannot read submissions back (column grant is id-only).
      await expect(
        api.submission.findMany({ select: { payload: true } })
      ).rejects.toThrow(/permission denied/i);

      // Cannot write the catalog.
      await expect(
        api.language.create({
          data: { code: "zzz", name: "z", nameLatin: "z" },
        })
      ).rejects.toThrow(/permission denied/i);

      // CAN insert a submission and get its id back (INSERT ... RETURNING id).
      const created = await api.submission.create({
        data: {
          kind: "NEW_SONG",
          payload: { probe: "grants-test" },
        },
        select: { id: true },
      });
      expect(created.id).toBeTruthy();

      // Cleanup with the owner client (the API role can't delete).
      await owner.submission.delete({ where: { id: created.id } });
    } finally {
      await Promise.all([api.$disconnect(), owner.$disconnect()]);
    }
  }, 30_000);
});
