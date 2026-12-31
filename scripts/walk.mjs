import { readdir } from "node:fs/promises";
import { join } from "node:path";

/** Every file under `dir`, at any depth, whose name `matches`. */
export async function walk(dir, matches) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const e of entries) {
    const full = join(dir, e.name);
    if (e.isDirectory()) files.push(...(await walk(full, matches)));
    else if (matches(e.name)) files.push(full);
  }
  return files;
}
