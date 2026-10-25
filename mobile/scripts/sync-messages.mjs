// Copies the web app's translation catalogs into the app bundle. The web files
// are the source of truth for shared strings; never edit the copies by hand.
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, "..", "..", "messages");
const dest = join(here, "..", "src", "i18n", "web");

mkdirSync(dest, { recursive: true });
for (const locale of ["am", "en"]) {
  const from = join(src, `${locale}.json`);
  if (!existsSync(from)) {
    console.error(`sync-messages: missing ${from}`);
    process.exit(1);
  }
  copyFileSync(from, join(dest, `${locale}.json`));
}
console.log("sync-messages: copied am.json, en.json from ../messages");
