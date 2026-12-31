#!/usr/bin/env node
/**
 * GitHub Pages serves files without extension as `application/octet-stream`,
 * which strict OG validators (X.com, Bluesky, …) reject. Next.js generates
 * each route's OG image as `opengraph-image` (no extension), in `out/` and in
 * `out/2026/`, so we rename them to `.png` and patch every emitted HTML file
 * to reference the new URLs.
 */

import { readFile, rename, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { walk } from "./walk.mjs";

const OUT = "out";
const SRC_NAME = "opengraph-image";
const DST_NAME = "opengraph-image.png";

async function main() {
  const images = await walk(OUT, (name) => name === SRC_NAME);
  if (!images.length) {
    console.log(`[postbuild-og] no ${SRC_NAME} in ${OUT} — skipping.`);
    return;
  }
  for (const src of images) {
    const dst = join(dirname(src), DST_NAME);
    await rename(src, dst);
    console.log(`[postbuild-og] Renamed ${src} → ${dst}`);
  }

  const htmlFiles = await walk(OUT, (name) => name.endsWith(".html"));
  let patched = 0;
  for (const file of htmlFiles) {
    const content = await readFile(file, "utf8");
    const updated = content
      .replaceAll(`/${SRC_NAME}?`, `/${DST_NAME}?`)
      .replaceAll(`/${SRC_NAME}"`, `/${DST_NAME}"`);
    if (updated !== content) {
      await writeFile(file, updated, "utf8");
      patched += 1;
    }
  }
  console.log(`[postbuild-og] Patched ${patched} HTML file(s).`);
}

main().catch((err) => {
  console.error("[postbuild-og] Failed:", err);
  process.exit(1);
});
