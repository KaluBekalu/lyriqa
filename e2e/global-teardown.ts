// Runs after every Playwright session: remove the e2e fixtures the
// contribute→approve test creates, so test data never lingers in the catalog.
import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

export default async function globalTeardown() {
  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
  });
  try {
    await prisma.submission.deleteMany({
      where: { contributorName: null, payload: { path: ["title"], string_contains: "e2e-" } },
    });
    await prisma.song.deleteMany({ where: { title: { contains: "e2e-" } } });
    await prisma.artist.deleteMany({ where: { name: { contains: "e2e-" } } });
  } finally {
    await prisma.$disconnect();
  }
}
