// Applies scripts/db-grants.sql with the owner connection (DATABASE_URL).
// The role password comes from LYRIQA_API_DB_PASSWORD; on first provisioning
// generate one (e.g. openssl rand -hex 24) and keep it with your secrets.
// Run: npm run db:grants
import "dotenv/config";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Client } from "pg";

const ownerUrl = process.env.DATABASE_URL;
const password = process.env.LYRIQA_API_DB_PASSWORD;
if (!ownerUrl) throw new Error("DATABASE_URL is not set.");
if (!password) throw new Error("LYRIQA_API_DB_PASSWORD is not set.");
if (password.includes("'")) {
  throw new Error("LYRIQA_API_DB_PASSWORD must not contain single quotes.");
}

const sqlPath = join(dirname(fileURLToPath(import.meta.url)), "db-grants.sql");
const sql = readFileSync(sqlPath, "utf8").replaceAll("__API_PASSWORD__", password);

async function main() {
  const client = new Client({ connectionString: ownerUrl });
  await client.connect();
  try {
    await client.query(sql);
    console.log("db-grants: lyriqa_api_ro role and grants applied.");
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
