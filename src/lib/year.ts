import type { Metadata } from "next";
import yearData from "@/data/year-2026.json";
import { LOCALE, type Lang } from "@/lib/i18n/dictionaries";
import type { SectionId } from "@/lib/projects";
import { SITE_URL, siteNodes } from "@/lib/seo";

/** The 2026 page's data, as `scripts/fetch-year.mjs` writes it. */
export interface YearReview {
  year: number;
  /** The year is over and the data will not change again */
  final: boolean;
  /** The last day counted, YYYY-MM-DD */
  through: string;
  /** What the year-in-review card says, for its text alternative */
  card: {
    width: number;
    height: number;
    contributions: number;
    commits: number;
    pullRequests: number;
    releases: number;
    stars: number;
    activeDays: number;
    streak: number;
  };
  groups: {
    id: SectionId;
    title: string;
    titleIt: string;
    projects: { name: string; url: string; releases: number; first: string; last: string }[];
  }[];
}

/**
 * The two plugins released only on WordPress.org, their repositories being
 * private: the tags of 2026 in each plugin's SVN, read on 2026-12-31.
 */
const WORDPRESS_ORG_2026: YearReview["groups"][number]["projects"] = [
  { name: "Bannerize", url: "https://bannerize.vercel.app/", releases: 11, first: "1.11.1", last: "2.0.3" },
  { name: "Scotty", url: "https://scotty-plugin.vercel.app/", releases: 8, first: "2.0.0", last: "2.3.0" },
];

const generated = yearData as YearReview;

export const yearReview: YearReview = {
  ...generated,
  groups: generated.groups.map((g) =>
    g.id === "wordpress"
      ? { ...g, projects: [...g.projects, ...WORDPRESS_ORG_2026].sort((a, b) => b.releases - a.releases) }
      : g
  ),
};

export const YEAR_PATHS: Record<Lang, string> = { en: "/2026/", it: "/it/2026/" };

/**
 * The products born in 2026. By hand, not from the first GitHub Release: the
 * three WordPress plugins and react-amiga-guru-meditation had their first one
 * in 2026 and are years older. Checked against the creation of each repository
 * and npm package on 2026-12-31.
 */
export const NEW_IN_2026 = new Set([
  "https://findergit.app",
  "https://netfox.app",
  "https://lancetta.app",
  "https://gfazioli.github.io/floppeek/",
  "https://gfazioli.github.io/octoscope/",
  "https://gfazioli.github.io/glancecard/",
  "https://manovella.mov",
  "https://gfazioli.github.io/mantine-audio/",
  "https://gfazioli.github.io/mantine-book/",
  "https://gfazioli.github.io/mantine-cover-flow/",
  "https://gfazioli.github.io/mantine-depth-select/",
  "https://gfazioli.github.io/mantine-device/",
  "https://gfazioli.github.io/mantine-dot-map/",
  "https://gfazioli.github.io/mantine-dynamic-island/",
  "https://gfazioli.github.io/mantine-glass/",
  "https://gfazioli.github.io/mantine-led/",
  "https://gfazioli.github.io/mantine-lens-select/",
  "https://gfazioli.github.io/mantine-orb/",
  "https://gfazioli.github.io/mantine-qr-code/",
  "https://gfazioli.github.io/mantine-scene/",
  "https://gfazioli.github.io/mantine-scheme-transition/",
  "https://gfazioli.github.io/mantine-select-stepper",
  "https://gfazioli.github.io/mantine-video/",
  "https://gfazioli.github.io/mantine-wallet/",
  "https://gfazioli.github.io/react-flip/",
  "https://gfazioli.github.io/react-tilt/",
  "https://next-app-mantine-docs-template.vercel.app/",
  "https://next-app-fumadocs-template.vercel.app/",
]);

/**
 * The author's own Raycast extensions, which have no GitHub Releases: the day
 * each reached the Store in 2026, or its last update of the year for the two
 * that were there already. From the Store's own dates, read on 2026-12-31.
 */
export const RAYCAST_2026: { name: string; url: string; day: string; isNew: boolean }[] = [
  { name: "macOS Tweaks", url: "https://www.raycast.com/Undolog/macos-tweaks", day: "2026-04-30", isNew: true },
  { name: "App Updates", url: "https://www.raycast.com/Undolog/app-updates", day: "2026-05-06", isNew: true },
  { name: "Dev Cache Cleaner", url: "https://www.raycast.com/Undolog/dev-cache-cleaner", day: "2026-05-12", isNew: true },
  { name: "Glancecard", url: "https://www.raycast.com/Undolog/glancecard", day: "2026-12-02", isNew: true },
  { name: "Lancetta", url: "https://www.raycast.com/Undolog/lancetta", day: "2026-12-03", isNew: true },
  { name: "Netfox", url: "https://www.raycast.com/Undolog/netfox", day: "2026-12-30", isNew: true },
  { name: "WP Bones", url: "https://www.raycast.com/Undolog/wp-bones", day: "2026-11-17", isNew: false },
  { name: "Sync Folders", url: "https://www.raycast.com/Undolog/sync-folders", day: "2026-12-11", isNew: false },
];

export const YEAR_FILM_URL = "https://youtu.be/OfK9WnP0ado";

export interface YearCopy {
  title: string;
  description: string;
  kicker: string;
  lead: string;
  /** `{day}` is the last day counted */
  soFar: string;
  whole: string;
  stats: { releases: string; products: string; born: string; perDay: string };
  card: { kicker: string; title: string; lead: string; note: string; alt: string; open: string };
  releases: { kicker: string; title: string; lead: string; one: string; many: string; born: string };
  raycast: { lead: string; born: string; published: string; updated: string };
  film: { kicker: string; title: string; lead: string; note: string; alt: string; cta: string };
  back: string;
}

export const YEAR_COPY: Record<Lang, YearCopy> = {
  en: {
    title: "2026 in review",
    description:
      "Undolog's 2026, product by product: how many releases each one had, the year on GitHub in one card, and a 20-second film.",
    kicker: "Year in review",
    lead: "Mac apps, React and Mantine components, terminal tools, Raycast extensions, templates and plugins: what shipped in one year, product by product.",
    soFar: "Counted through {day}. The numbers settle once the year is over.",
    whole: "The whole year, from January 1 to December 31.",
    stats: { releases: "Releases", products: "Products", born: "New in 2026", perDay: "Releases a day" },
    card: {
      kicker: "GitHub",
      title: "The year in one card",
      lead: "Contributions month by month, with the year's commits, pull requests and releases.",
      note: "For releases, the card counts the public repositories I own, while the list below counts the products on this site, including two plugins released only on WordPress.org. The two only partly overlap, so the totals differ.",
      alt: "2026 on GitHub: {contributions} contributions, {commits} commits, {pullRequests} pull requests, {releases} releases, {stars} stars earned, {activeDays} active days and a longest streak of {streak} days.",
      open: "Tap the card to open it at full size.",
    },
    releases: {
      kicker: "Releases",
      title: "What shipped",
      lead: "How many times each product was released in 2026, with its first and last version of the year.",
      one: "release",
      many: "releases",
      born: "New",
    },
    raycast: {
      lead: "The Raycast Store shows no version numbers, so these are dates, and they are not in the release count. The raycast.com links are affiliate links.",
      born: "New",
      published: "Published {day}",
      updated: "Updated {day}",
    },
    film: {
      kicker: "Film",
      title: "The year in 20 seconds",
      lead: "A calendar filling up day by day, then the counters.",
      note: "I made it on December 18, so its numbers stop there and are lower than the card's.",
      alt: "The film's opening: 2026, @gfazioli, 27,234 contributions through December 18.",
      cta: "Watch on YouTube",
    },
    back: "All projects",
  },
  it: {
    title: "Il 2026 in una pagina",
    description:
      "Tutto il 2026 di Undolog: quante release ha avuto ogni prodotto, l'anno su GitHub in una card e un film di 20 secondi.",
    kicker: "Un anno di lavoro",
    lead: "App per Mac, componenti React e Mantine, strumenti per il terminale, estensioni Raycast, template e plugin: quello che è uscito in un anno, prodotto per prodotto.",
    soFar: "Conteggio fino al {day}. I numeri si fermano quando finisce l'anno.",
    whole: "L'anno intero, dal 1° gennaio al 31 dicembre.",
    stats: { releases: "Release", products: "Prodotti", born: "Nuovi nel 2026", perDay: "Release al giorno" },
    card: {
      kicker: "GitHub",
      title: "L'anno in una card",
      lead: "I contributi mese per mese, con i commit, le pull request e le release dell'anno.",
      note: "Per le release la card conta i repository pubblici del mio account GitHub, mentre l'elenco qui sotto conta i prodotti di questo sito, compresi due plugin usciti solo su WordPress.org. Coincidono solo in parte, quindi i due totali sono diversi.",
      alt: "Il 2026 su GitHub: {contributions} contributi, {commits} commit, {pullRequests} pull request, {releases} release, {stars} stelle ricevute, {activeDays} giorni attivi e {streak} giorni di fila nella serie più lunga.",
      open: "Tocca la card per ingrandirla.",
    },
    releases: {
      kicker: "Release",
      title: "Cosa è uscito",
      lead: "Quante release ha avuto ogni prodotto nel 2026, con la prima e l'ultima versione dell'anno.",
      one: "release",
      many: "release",
      born: "Nuovo",
    },
    raycast: {
      lead: "Lo Store di Raycast non mostra i numeri di versione: qui ci sono le date, e queste estensioni non entrano nel conto delle release. I link a raycast.com sono link affiliati.",
      born: "Nuova",
      published: "Pubblicata: {day}",
      updated: "Aggiornata: {day}",
    },
    film: {
      kicker: "Film",
      title: "L'anno in 20 secondi",
      lead: "Un calendario che si riempie giorno dopo giorno, poi i contatori.",
      note: "L'ho fatto il 18 dicembre: i numeri si fermano a quel giorno e sono più bassi di quelli della card.",
      alt: "L'apertura del film: 2026, @gfazioli, 27.234 contributi fino al 18 dicembre.",
      cta: "Guardalo su YouTube",
    },
    back: "Tutti i progetti",
  },
};

/** Structured data of the page: what it is, and the products it lists. */
export function buildYearJsonLd(lang: Lang) {
  const url = `${SITE_URL}${YEAR_PATHS[lang]}`;
  const copy = YEAR_COPY[lang];
  const products = [...yearReview.groups.flatMap((g) => g.projects), ...RAYCAST_2026];
  return {
    "@context": "https://schema.org",
    "@graph": [
      ...siteNodes(lang),
      {
        "@type": "CollectionPage",
        "@id": `${url}#page`,
        url,
        name: `${copy.title} · Undolog`,
        description: copy.description,
        inLanguage: LOCALE[lang],
        dateModified: yearReview.through,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@id": `${SITE_URL}/#person` },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: products.length,
          itemListElement: products.map((p, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: p.name,
            url: p.url,
          })),
        },
      },
    ],
  };
}

export function buildYearMetadata(lang: Lang): Metadata {
  const copy = YEAR_COPY[lang];
  return {
    title: copy.title,
    description: copy.description,
    alternates: {
      canonical: YEAR_PATHS[lang],
      languages: { ...YEAR_PATHS, "x-default": YEAR_PATHS.en },
    },
    openGraph: {
      url: YEAR_PATHS[lang],
      title: `${copy.title} · Undolog`,
      description: copy.description,
      locale: LOCALE[lang].replace("-", "_"),
      alternateLocale: Object.values(LOCALE)
        .filter((l) => l !== LOCALE[lang])
        .map((l) => l.replace("-", "_")),
      // The English route's own `opengraph-image`; a file-based image does not
      // reach another route, so the Italian one names it. `.png` is the name
      // `postbuild-og.mjs` gives the export.
      ...(lang === "en"
        ? {}
        : { images: [{ url: "/2026/opengraph-image.png", width: 1200, height: 630, alt: copy.title }] }),
    },
  };
}
