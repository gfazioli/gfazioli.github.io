#!/usr/bin/env node
/**
 * Builds `src/data/year-2026.json` and `public/2026/year-card.svg`, the data
 * of the /2026/ page: the year's releases of every project with a repository
 * (the list is `projects.json`, so run it after `fetch:github`) and the
 * year-in-review card glancecard draws for the profile.
 *
 * It runs with the daily refresh and stops by itself. While the year runs the
 * card is `year-dark.svg`, "so far"; once it is over glancecard also writes
 * `year-2026-dark.svg`, the finished one. The run that finds it takes a last
 * count, marks the data `final`, and every later run leaves both files alone.
 *
 * Nothing is written unless everything was read: on any failure yesterday's
 * page stays, and the workflow goes on without this step.
 */

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { Octokit } from "@octokit/rest";

const YEAR = 2026;
// The card's own time zone (glancecard.yml in the profile repository), so the
// two count the same days.
const TIME_ZONE = "Europe/Rome";
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PROJECTS = resolve(ROOT, "src/data/projects.json");
const OUTPUT = resolve(ROOT, `src/data/year-${YEAR}.json`);
const CARD = resolve(ROOT, `public/${YEAR}/year-card.svg`);
// Overridden only to rehearse the finished card before the year is over.
const CARD_BASE =
  process.env.YEAR_CARD_BASE ??
  "https://raw.githubusercontent.com/gfazioli/gfazioli/master/glancecard";

const auth = process.env.GITHUB_TOKEN;
const octokit = new Octokit(auth ? { auth } : {});

const dayFormat = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE });
/** YYYY-MM-DD in the card's time zone. */
const localDay = (date) => dayFormat.format(new Date(date));

async function readJson(file) {
  try {
    return JSON.parse(await readFile(file, "utf8"));
  } catch (err) {
    if (err.code === "ENOENT") return null;
    throw err;
  }
}

/** The SVG, or null when the profile has no such file. */
async function fetchCard(name) {
  const res = await fetch(`${CARD_BASE}/${name}`, { signal: AbortSignal.timeout(20_000) });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`${name}: HTTP ${res.status}`);
  return res.text();
}

// glancecard's own description of the card, the source of the page's text
// alternative: "30,567 contributions in 2026 so far: 11,058 commits, …".
const DESC_RE = new RegExp(
  `<desc[^>]*>(?<contributions>[\\d,]+) contributions in ${YEAR}(?<soFar> so far)?: ` +
    `(?<commits>[\\d,]+) commits?, (?<pullRequests>[\\d,]+) pull requests?, ` +
    `(?<releases>[\\d,]+) releases?, (?<stars>[\\d,]+) stars? earned; ` +
    `(?<activeDays>[\\d,]+) active days?, a longest streak of (?<streak>[\\d,]+) days?`
);
const SIZE_RE = /^<svg[^>]* width="(?<width>\d+)" height="(?<height>\d+)"/;

function parseCard(svg, final) {
  const size = SIZE_RE.exec(svg)?.groups;
  const desc = DESC_RE.exec(svg)?.groups;
  if (!size || !desc) throw new Error(`the card is not the ${YEAR} one`);
  const { soFar, ...figures } = desc;
  if (Boolean(soFar) === final) throw new Error(`the card is ${final ? "not finished" : "finished"}`);
  return Object.fromEntries(
    Object.entries({ ...size, ...figures }).map(([k, n]) => [k, Number(n.replaceAll(",", ""))])
  );
}

/** The project's releases of the year, or null when it had none. */
async function yearOf(project) {
  const [owner, repo] = project.githubRepo.fullName.split("/");
  const all = await octokit.paginate(octokit.rest.repos.listReleases, {
    owner, repo, per_page: 100,
  });
  const releases = all
    .filter((r) => !r.draft && localDay(r.published_at).startsWith(`${YEAR}-`))
    .sort((a, b) => (a.published_at < b.published_at ? -1 : 1));
  if (!releases.length) return null;
  return {
    name: project.displayName,
    url: project.url,
    releases: releases.length,
    first: releases[0].tag_name,
    last: releases.at(-1).tag_name,
  };
}

async function main() {
  const previous = await readJson(OUTPUT);
  if (previous?.final) {
    console.log(`[fetch-year] ${YEAR} is final: nothing to do.`);
    return;
  }

  const finished = await fetchCard(`year-${YEAR}-dark.svg`);
  const final = finished !== null;
  const svg = finished ?? (await fetchCard("year-dark.svg"));
  if (!svg) throw new Error("the profile has no year card");
  const card = parseCard(svg, final);

  const { sections } = await readJson(PROJECTS);
  const groups = (
    await Promise.all(
      sections.map(async ({ id, title, titleIt, projects }) => {
        const found = await Promise.all(projects.filter((p) => p.githubRepo).map(yearOf));
        const list = found.filter(Boolean).sort((a, b) => b.releases - a.releases);
        return { id, title, titleIt, projects: list };
      })
    )
  ).filter((g) => g.projects.length);

  const today = localDay(Date.now());
  const lastDay = `${YEAR}-12-31`;
  const payload = {
    year: YEAR,
    final,
    through: final || today > lastDay ? lastDay : today,
    card,
    groups,
  };

  await mkdir(dirname(CARD), { recursive: true });
  await writeFile(CARD, svg, "utf8");
  await writeFile(OUTPUT, JSON.stringify(payload, null, 2) + "\n", "utf8");

  const all = groups.flatMap((g) => g.projects);
  console.log(
    `[fetch-year] ${YEAR}${final ? ", final" : ` through ${payload.through}`}: ` +
      `${all.reduce((n, p) => n + p.releases, 0)} releases of ${all.length} projects.`
  );
}

main().catch((err) => {
  console.error("[fetch-year] Failed, the page keeps its previous data:", err.message);
  process.exit(1);
});
