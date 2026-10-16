// Playwright's config loader can't parse the generated Prisma client, so the
// actual cleanup runs under tsx in a child process.
import { execSync } from "node:child_process";

export default async function globalTeardown() {
  execSync("npx tsx e2e/cleanup-fixtures.ts", { stdio: "inherit" });
}
