/**
 * Set `<html lang="it">` on every page under /it/.
 *
 * The root layout renders the single `<html>` element for every route, and an
 * App Router layout cannot vary that attribute per page without moving the
 * whole site under a `[lang]` segment. Until then this is one exact string
 * swap a file, after the export — and it fails loudly if the markup it
 * expects is not there, because a silently skipped swap leaves the Italian
 * page declaring itself English, which is the bug it exists to fix.
 */
import { readFile, writeFile } from "node:fs/promises";
import { walk } from "./walk.mjs";

const ROOT = "out/it";
const FROM = '<html lang="en"';
const TO = '<html lang="it"';

async function main() {
  const files = await walk(ROOT, (name) => name.endsWith(".html"));
  if (!files.length) throw new Error(`no pages in ${ROOT}`);
  for (const file of files) {
    const html = await readFile(file, "utf8");
    const hits = html.split(FROM).length - 1;
    if (hits !== 1) {
      throw new Error(`expected exactly one \`${FROM}\` in ${file}, found ${hits}`);
    }
    await writeFile(file, html.replace(FROM, TO), "utf8");
    console.log(`[postbuild-lang] ${file} → ${TO}`);
  }
}

main().catch((err) => {
  console.error("[postbuild-lang] Failed:", err.message);
  process.exit(1);
});
