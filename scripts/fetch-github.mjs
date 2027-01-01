#!/usr/bin/env node
/**
 * Builds `src/data/projects.json` from the canonical project list in
 * https://github.com/gfazioli/gfazioli README.md.
 *
 * The README is the source of truth (categories, descriptions, ordering).
 * For every entry that maps to a `gfazioli/<repo>` GitHub project, the script
 * enriches the entry with live API data (stars, topics, latest release, etc.).
 * Entries that point to external sites stay as-is.
 */

import { readdir, unlink, writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, extname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { Octokit } from "@octokit/rest";
import { RASTER_SOURCE_EXTS, RASTER_TYPES, encodeCover } from "./cover-encode.mjs";

const USER = "gfazioli";
const __dirname = dirname(fileURLToPath(import.meta.url));
const OUTPUT = resolve(__dirname, "..", "src", "data", "projects.json");
// Local cache for external og:images — third-party URLs (vercel.com,
// raycast.com, …) can be signed/ephemeral or hotlink-hostile, so we
// download them once and serve them from our own domain.
const OG_DIR = resolve(__dirname, "..", "public", "og");
const OG_EXT_BY_TYPE = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/svg+xml": "svg",
};
// Where to look for a cover already cached: the WebP it is stored as (see
// cover-encode.mjs) first, so a twin made from an older original wins.
const OG_LOOKUP_EXTS = ["webp", ...Object.values(OG_EXT_BY_TYPE).filter((e) => e !== "webp")];

const auth = process.env.GITHUB_TOKEN;
const octokit = new Octokit(auth ? { auth } : {});

/**
 * Mapping from README headings to internal category ids.
 * The first "core" section has no subheading — items between
 * `⭐ Projects` and the first `####` belong there.
 */
const SECTION_MAP = {
  __core__: { id: "core", title: "Flagship", titleIt: "Progetti principali" },
  "MacOS": { id: "macos", title: "macOS apps", titleIt: "App macOS" },
  "CLI / Terminal": { id: "cli", title: "CLI & Terminal", titleIt: "CLI & Terminale" },
  "Mantine UI Components": {
    id: "mantine",
    title: "Mantine UI Components",
    titleIt: "Componenti Mantine UI",
  },
  "React Components": {
    id: "react",
    title: "React Components",
    titleIt: "Componenti React",
  },
  "Templates": { id: "templates", title: "Templates", titleIt: "Template" },
  "WordPress Plugins": {
    id: "wordpress",
    title: "WordPress Plugins",
    titleIt: "Plugin WordPress",
  },
  "Raycast Extensions I maintain or contribute to": {
    id: "raycast",
    title: "Raycast — maintain or contribute to",
    titleIt: "Raycast — manutenzione e contributi",
  },
  "Glaze": {
    id: "glaze",
    title: "Glaze",
    titleIt: "Glaze",
  },
};

/**
 * Manual overrides for entries whose URL can't be auto-mapped to a
 * `gfazioli/<repo>` slug. Keyed by the entry URL in the README.
 * - `repo`: full `owner/name` slug to enrich from (any owner).
 * - `ogImage`: force a local cover (path under `public/`) instead of the
 *   homepage/repo og:image.
 * - `topics`: tags shown on the card. They win over the repo's own topics,
 *   and they are the only tags an entry that stays external can have.
 * - `language`: pinned language badge (a `*-website` repo standing in for a
 *   private app would otherwise label a SwiftUI app as HTML).
 * - `price`: what a paid entry costs (e.g. "€5"), shown as a badge in place of
 *   "external".
 */
const OVERRIDES = {
  "https://wpbones.com": {
    repo: "wpbones/WPBones",
    ogImage: "/og/wpbones-framework.webp",
  },
  // mantine-extensions is a private repo: the workflow's GITHUB_TOKEN gets a
  // 404 for it, so the entry falls back to external and loses the topics that
  // give its sibling cards their tags. Mirror them here (a personal token
  // *can* see the repo, which is why a local fetch produces a different card).
  "https://mantine-extensions.vercel.app": {
    topics: [
      "mantine",
      "mantine-ui",
      "mantine-v9",
      "nextjs",
      "nextjs16",
      "nextra",
      "react",
      "typescript",
    ],
  },
  // Two more private repos, and here the slug guess is wrong as well:
  // deriveRepoSlug reads the vercel subdomain, so it looks for `bannerize` and
  // `scotty-plugin` while the repos are `*-website`. Pin the real slug (the
  // entry upgrades itself if they ever go public) and mirror the topics, with
  // the WordPress ones first since that's what these cards are about.
  "https://bannerize.vercel.app/": {
    repo: "gfazioli/bannerize-website",
    topics: ["wordpress", "wpbones", "banner", "mantine", "mantine-v9", "nextjs"],
  },
  "https://scotty-plugin.vercel.app/": {
    repo: "gfazioli/scotty-plugin-website",
    topics: ["wordpress", "wpbones", "mantine", "mantine-v9", "nextjs"],
  },
  // The WordPress.org plugin pages: deriveRepoSlug cannot map a wordpress.org
  // URL, so pin the repo. The plugins have no website, hence the pinned covers
  // (the WordPress.org banners, centre-cropped to the cover ratio).
  "https://wordpress.org/plugins/add-browser-search/": {
    repo: "wpbones/add-browser-search",
    topics: ["wordpress", "wpbones", "opensearch", "search", "browser"],
    ogImage: "/og/add-browser-search.webp",
  },
  "https://wordpress.org/plugins/flash-feed-scroll-reader/": {
    repo: "wpbones/flash-feed-scroll-reader",
    topics: ["wordpress", "wpbones", "rss", "feed", "ticker"],
    ogImage: "/og/feed-scroll-reader.webp",
  },
  "https://wordpress.org/plugins/wp-chooseyourtheme/": {
    repo: "wpbones/wp-chooseyourtheme",
    topics: ["wordpress", "wpbones", "theme", "switcher", "widget"],
    ogImage: "/og/wp-chooseyourtheme.webp",
  },
  // The macOS apps live in private repos, but their public `*-website`
  // repos host the marketing site AND the release artifacts (one DMG per
  // GitHub Release), so they are the right source for version, stars and the
  // GitHub link — an apex domain gives deriveRepoSlug nothing to guess from.
  // The website repo's language (HTML / TypeScript) would mislabel a SwiftUI
  // app, hence the pinned language; covers are the ones already cached from
  // the sites' og:image.
  "https://findergit.app": {
    repo: "gfazioli/findergit-website",
    language: "Swift",
    topics: ["macos", "swiftui", "git", "finder", "sparkle"],
    ogImage: "/og/findergit.webp",
  },
  "https://netfox.app": {
    repo: "gfazioli/netfox-website",
    language: "Swift",
    topics: ["macos", "swiftui", "network-monitor", "lan", "wifi"],
    ogImage: "/og/netfox.webp",
  },
  "https://lancetta.app": {
    repo: "gfazioli/lancetta-website",
    language: "Swift",
    topics: ["macos", "swiftui", "menu-bar", "claude-code", "codex"],
    ogImage: "/og/lancetta.webp",
  },
  // Manovella's site is an apex domain too, so deriveRepoSlug has nothing to
  // guess from; the plugin's own repository is public and carries the
  // Releases. It sets no topics, hence these.
  "https://manovella.mov": {
    repo: "gfazioli/manovella",
    topics: ["claude-code", "claude-code-plugin", "video", "motion-design", "canvas", "webgl", "ffmpeg", "macos"],
  },
  // Four Raycast extensions share their display name with a card of their own
  // project (glancecard in CLI, the other three in macOS), and an external cover is
  // cached under the display name: without a pin they would show the
  // project's cover, already at /og/<name>.webp.
  // These are the Store pages' own og:images.
  "https://www.raycast.com/Undolog/glancecard": {
    ogImage: "/og/raycast-glancecard.webp",
  },
  "https://www.raycast.com/Undolog/lancetta": {
    ogImage: "/og/raycast-lancetta.webp",
  },
  "https://www.raycast.com/Undolog/netfox": {
    ogImage: "/og/raycast-netfox.webp",
  },
  "https://www.raycast.com/Undolog/findergit": {
    ogImage: "/og/raycast-findergit.webp",
  },
  // A paid pack in a private repo with no public twin: it stays external. The
  // cover is its Network Fox wallpaper; the page's og:image is a title card.
  "https://netfox.app/goodies": {
    topics: ["macos", "screen-saver", "wallpapers", "emoji"],
    ogImage: "/og/netfox-goodies.webp",
    price: "€5",
  },
  // Its FinderGit sibling, the same way: the cover is its Branch Lines wallpaper.
  "https://findergit.app/goodies": {
    topics: ["macos", "screen-saver", "wallpapers", "emoji"],
    ogImage: "/og/findergit-goodies.webp",
    price: "€5",
  },
};

const BULLET_RE = /^>\s*-\s*\[([^\]]+)\]\(([^)]+)\)\s*-\s*_([^_]+)_\s*$/;
const SUBHEAD_RE = /^>\s*####\s*(.+?)\s*$/;
const PROJECTS_HEAD_RE = /<h3>⭐\s*Projects<\/h3>/i;
const TECHLINKS_HEAD_RE = /<h3>⭐\s*Tech Links<\/h3>/i;
const NEXT_BLOCK_RE = /^>\s*\[!/;

function parseReadme(md) {
  const lines = md.split("\n");
  let inProjects = false;
  let currentSection = "__core__";
  const sections = {};

  for (const rawLine of lines) {
    const line = rawLine.replace(/\r$/, "");

    if (!inProjects) {
      if (PROJECTS_HEAD_RE.test(line)) {
        inProjects = true;
      }
      continue;
    }

    if (NEXT_BLOCK_RE.test(line)) break; // out of the Projects callout
    if (/^---/.test(line)) break;

    const headMatch = SUBHEAD_RE.exec(line);
    if (headMatch) {
      // Strip leading symbols / emoji (e.g. Apple logo U+F8FF before "MacOS")
      currentSection = headMatch[1].replace(/^[^\p{L}\p{N}]+/u, "").trim();
      continue;
    }

    const bulletMatch = BULLET_RE.exec(line);
    if (!bulletMatch) continue;
    const [, displayName, url, description] = bulletMatch;
    const meta = SECTION_MAP[currentSection];
    if (!meta) continue;

    if (!sections[meta.id]) {
      sections[meta.id] = { ...meta, projects: [] };
    }
    sections[meta.id].projects.push({
      displayName: displayName.trim(),
      url: url.trim(),
      description: description.trim(),
    });
  }

  return Object.values(sections);
}

function parseTechLinks(md) {
  const lines = md.split("\n");
  let inSection = false;
  const links = [];

  for (const rawLine of lines) {
    const line = rawLine.replace(/\r$/, "");

    if (!inSection) {
      if (TECHLINKS_HEAD_RE.test(line)) inSection = true;
      continue;
    }

    if (NEXT_BLOCK_RE.test(line)) break;
    if (/^---/.test(line)) break;

    const m = BULLET_RE.exec(line);
    if (!m) continue;
    const [, displayName, url, description] = m;
    links.push({
      displayName: displayName.trim(),
      url: url.trim(),
      description: description.trim(),
    });
  }

  return links;
}

function deriveRepoSlug(url) {
  try {
    const u = new URL(url);
    if (u.hostname === "github.com") {
      const parts = u.pathname.split("/").filter(Boolean);
      if (parts[0] === USER && parts[1]) return parts[1];
    }
    if (u.hostname === `${USER}.github.io`) {
      const parts = u.pathname.split("/").filter(Boolean);
      if (parts[0]) return parts[0];
    }
    // Vercel deployments usually live at <repo>.vercel.app — try the
    // subdomain as a repo slug; getRepo() verifies it actually exists
    // (404 → the entry falls back to external).
    if (u.hostname.endsWith(".vercel.app")) {
      const sub = u.hostname.slice(0, -".vercel.app".length);
      if (sub && !sub.includes(".")) return sub;
    }
    return null;
  } catch {
    return null;
  }
}

async function getRepo(slug, owner = USER) {
  try {
    const { data } = await octokit.rest.repos.get({ owner, repo: slug });
    return data;
  } catch (err) {
    if (err.status === 404) return null;
    throw err;
  }
}

async function getLatestRelease(slug, owner = USER) {
  try {
    const { data } = await octokit.rest.repos.getLatestRelease({
      owner,
      repo: slug,
    });
    return {
      tag: data.tag_name,
      publishedAt: data.published_at,
      url: data.html_url,
    };
  } catch (err) {
    if (err.status === 404) return null;
    throw err;
  }
}

/**
 * The repo's custom GitHub social preview, downloaded into `public/og/`.
 *
 * Never store `openGraphImageUrl` as-is: the API hands back a pre-signed
 * `repository-images.githubusercontent.com` URL that expires after 300s,
 * so a card built from it shows a broken image minutes after the build
 * (and that host 503s on hotlinks anyway). Cache it under the repo slug.
 */
async function getOpenGraph(slug, owner = USER) {
  const remote = await getOpenGraphUrl(slug, owner);
  if (!remote) return null;
  return cacheOgImage(remote, slug);
}

async function getOpenGraphUrl(slug, owner = USER) {
  try {
    const result = await octokit.graphql(
      `query($owner: String!, $name: String!) {
        repository(owner: $owner, name: $name) {
          openGraphImageUrl
          usesCustomOpenGraphImage
        }
      }`,
      { owner, name: slug }
    );
    const r = result?.repository;
    if (!r || !r.usesCustomOpenGraphImage) return null;
    return r.openGraphImageUrl;
  } catch {
    return null;
  }
}

/**
 * Try to extract `og:image` from the demo site's HTML <head>.
 * Used as the preferred source for project cards because it tends to
 * be more brand-matched than the repo's GitHub social preview.
 */
async function getHomepageOgImage(homepage) {
  if (!homepage) return null;
  try {
    const res = await fetch(homepage, {
      headers: { "User-Agent": "gfazioli-portfolio-fetcher/1.0" },
      signal: AbortSignal.timeout(10000),
      redirect: "follow",
    });
    if (!res.ok) return null;
    const html = await res.text();
    const match =
      html.match(/<meta[^>]+property=["']og:image["'][^>]*content=["']([^"']+)["']/i) ||
      html.match(/<meta[^>]+content=["']([^"']+)["'][^>]*property=["']og:image["']/i);
    if (!match) return null;
    // Attribute values are HTML-escaped (e.g. `&amp;` in query strings) —
    // decode the common entities or the resulting URL 404s.
    // `&amp;` goes last: decoded first, it turned `&amp;quot;` into `&quot;` and then into `"`.
    const decoded = match[1]
      .replace(/&#0?38;/g, "&")
      .replace(/&quot;/g, '"')
      .replace(/&#0?39;/g, "'")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&amp;/g, "&");
    return new URL(decoded, homepage).href;
  } catch {
    return null;
  }
}

function slugify(s) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Download a remote og:image into `public/og/` and return the local path
 * (`/og/<slug>.<ext>`). A PNG, JPEG or WebP is stored re-encoded as WebP
 * (cover-encode.mjs); GIF and SVG, or an image sharp cannot read, as they
 * come. Skips the download when a cached file already exists, so daily
 * refreshes don't churn binary diffs. Returns null when the image can't be
 * fetched — callers fall back to the gradient cover.
 */
async function cacheOgImage(url, name) {
  const slug = slugify(name);
  if (!slug) return null;
  for (const ext of OG_LOOKUP_EXTS) {
    if (existsSync(resolve(OG_DIR, `${slug}.${ext}`))) return `/og/${slug}.${ext}`;
  }
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "gfazioli-portfolio-fetcher/1.0" },
      signal: AbortSignal.timeout(15000),
      redirect: "follow",
    });
    if (!res.ok) return null;
    const type = (res.headers.get("content-type") || "").split(";")[0].trim();
    let ext = OG_EXT_BY_TYPE[type];
    if (!ext) return null;
    let buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 1024) return null; // tiny body → likely an error page
    if (RASTER_TYPES.has(type)) {
      try {
        buf = await encodeCover(buf);
        ext = "webp";
      } catch {
        // not an image sharp can read: keep the bytes as served
      }
    }
    await mkdir(OG_DIR, { recursive: true });
    await writeFile(resolve(OG_DIR, `${slug}.${ext}`), buf);
    return `/og/${slug}.${ext}`;
  } catch {
    return null;
  }
}

/**
 * Delete the PNG/JPEG covers a WebP twin has replaced, once no card names them
 * any more. Runs after projects.json is written, so in CI the deletions land
 * in the same commit as the cards that stopped pointing at them.
 */
async function pruneReplacedCovers(payload) {
  const named = new Set(JSON.stringify(payload).match(/\/og\/[^"]+/g) ?? []);
  for (const name of await readdir(OG_DIR)) {
    const ext = extname(name).toLowerCase();
    if (!RASTER_SOURCE_EXTS.includes(ext) || named.has(`/og/${name}`)) continue;
    if (!existsSync(resolve(OG_DIR, `${name.slice(0, -ext.length)}.webp`))) continue;
    await unlink(resolve(OG_DIR, name));
    console.log(`  🗑 /og/${name} (replaced by its .webp)`);
  }
}

async function externalOgImage(entry, override) {
  if (override?.ogImage) return override.ogImage;
  const remote = await getHomepageOgImage(entry.url);
  if (!remote) return null;
  return cacheOgImage(remote, entry.displayName);
}

/**
 * The project site's own og:image, downloaded into `public/og/`.
 *
 * Same rule as getOpenGraph: a cover must never be a remote URL, even one
 * on a domain we control — it can move, expire or rate-limit, and the card
 * then breaks with nothing to warn us. Unlike getOpenGraph this falls back
 * to the remote URL when the download fails: the source is a plain static
 * asset, so a stale-but-working cover beats no cover at all.
 */
async function homepageCover(homepage, slug) {
  const remote = await getHomepageOgImage(homepage);
  if (!remote) return null;
  return (await cacheOgImage(remote, slug)) ?? remote;
}

/** The fetch log's cover marker: 📌 pinned, 🌐 from the site's og:image. */
function coverMark(ogImage, override) {
  return override?.ogImage ? " 📌" : ogImage ? " 🌐" : "";
}

/** An entry with no repo behind it: carry the override's tags, if any. */
function externalEntry(entry, ogImage, override) {
  const out = { ...entry, external: true, ogImage };
  if (override?.topics?.length) out.topics = override.topics;
  return out;
}

async function enrichEntry(entry) {
  const override = OVERRIDES[entry.url];
  if (override?.price) entry = { ...entry, price: override.price };
  let owner = USER;
  let slug = deriveRepoSlug(entry.url);
  if (override?.repo) {
    [owner, slug] = override.repo.split("/");
  }
  if (!slug) {
    // External link: still try to grab the site's og:image so the card
    // gets a cover like GitHub-backed projects.
    const ogImage = await externalOgImage(entry, override);
    process.stdout.write(
      `  · ${entry.displayName} → external${coverMark(ogImage, override)}\n`
    );
    return externalEntry(entry, ogImage, override);
  }
  process.stdout.write(`  · ${entry.displayName} → ${owner}/${slug} `);
  const repo = await getRepo(slug, owner);
  if (!repo) {
    const ogImage = await externalOgImage(entry, override);
    process.stdout.write(`(no repo)${coverMark(ogImage, override)}\n`);
    return externalEntry(entry, ogImage, override);
  }
  const release = await getLatestRelease(slug, owner);
  const homepage = repo.homepage || entry.url;
  const homepageOg = override?.ogImage ? null : await homepageCover(homepage, slug);
  const repoOg = homepageOg || override?.ogImage ? null : await getOpenGraph(slug, owner);
  const ogImage = override?.ogImage ?? homepageOg ?? repoOg;
  const ogSource = override?.ogImage ? "📌" : homepageOg ? "🌐" : repoOg ? "🖼" : "";
  process.stdout.write(
    `${release ? `(${release.tag})` : ""}${ogSource ? ` ${ogSource}` : ""}\n`
  );
  return {
    ...entry,
    external: false,
    githubRepo: {
      name: repo.name,
      fullName: repo.full_name,
      url: repo.html_url,
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      // Override tags/language win over the repo's own: for a `*-website`
      // repo standing in for a private app they describe the app, not the site.
      topics: override?.topics?.length ? override.topics : repo.topics || [],
      language: override?.language !== undefined ? override.language : repo.language,
      pushedAt: repo.pushed_at,
      release,
      ogImage,
      defaultBranch: repo.default_branch,
    },
  };
}

async function fetchReadme() {
  const { data } = await octokit.rest.repos.getReadme({
    owner: USER,
    repo: USER,
    mediaType: { format: "raw" },
  });
  return typeof data === "string" ? data : Buffer.from(data).toString("utf8");
}

async function main() {
  console.log("Fetching profile README…");
  const md = await fetchReadme();
  const sections = parseReadme(md);
  const techLinks = parseTechLinks(md);
  const total = sections.reduce((acc, s) => acc + s.projects.length, 0);
  console.log(
    `Parsed ${sections.length} sections, ${total} projects, ${techLinks.length} tech links.\n`
  );

  for (const section of sections) {
    console.log(`[${section.title}]`);
    const enriched = [];
    for (const entry of section.projects) {
      enriched.push(await enrichEntry(entry));
    }
    section.projects = enriched;
  }

  console.log(`[Tech Links]`);
  techLinks.forEach((l) => console.log(`  · ${l.displayName} → ${l.url}`));

  const payload = {
    user: USER,
    fetchedAt: new Date().toISOString(),
    sectionCount: sections.length,
    projectCount: total,
    sections,
    techLinks,
  };

  await mkdir(dirname(OUTPUT), { recursive: true });
  await writeFile(OUTPUT, JSON.stringify(payload, null, 2) + "\n", "utf8");
  console.log(`\n✅ Wrote ${total} projects across ${sections.length} sections → ${OUTPUT}`);
  await pruneReplacedCovers(payload);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
