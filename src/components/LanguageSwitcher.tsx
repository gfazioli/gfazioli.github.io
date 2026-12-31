"use client";

import { Button, Group } from "@mantine/core";
import Link from "next/link";
import { useEffect } from "react";
import type { Lang } from "@/lib/i18n/dictionaries";

const STORAGE_KEY = "gfazioli-lang-pref";
const PLACE_KEY = "gfazioli-lang-place";

// `html` carries `scroll-padding-top: 80px` for the sticky header, so the
// section actually under the viewport edge starts 80px below the scroll top.
const HEADER_OFFSET = 80;

interface SavedPlace {
  to: Lang;
  /** The section that holds the anchor heading. */
  id: string | null;
  /** Which heading inside that section — same count and order in both languages. */
  head: number;
  /** Where that heading sat relative to the scroll position, in pixels. */
  delta: number;
  /** Absolute position, used when the anchor cannot be found again. */
  y: number;
  /** The reader had run out of page — restore the end, not a computed offset. */
  atEnd: boolean;
  /** How far each section's shelf was scrolled sideways, by section id. Cards
   *  come in the same order and width in both languages. */
  shelves: Record<string, number>;
}

function maxScroll() {
  return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
}

/**
 * The heading the reader has just under the header, and how far below the
 * viewport edge it sits.
 *
 * Switching language is a route change (`/` ↔ `/it/`), and Next re-anchors the
 * page on navigation: the scroll came back 80px lower every time —
 * `scroll-padding-top` — animated, because `scroll-behavior` is `smooth`. So
 * the switcher opts out of that (`scroll={false}`) and puts the reader back on
 * the same spot itself.
 *
 * The spot is a HEADING, not a scroll offset and not a fraction of the section:
 * the translated copy gives every card and every section a different height, so
 * anything measured from the top of a section drifts by the time you are a few
 * cards into it, and on a tall window the last sections run out of page and come
 * back clamped and misaligned. Headings come in the same number and order in
 * both languages, so the card you were looking at stays exactly where it was.
 */
function anchorHeadings(section: Element) {
  return Array.from(section.querySelectorAll<HTMLElement>("h2, h3"));
}

function currentPlace(to: Lang): SavedPlace {
  const y = window.scrollY;
  const edge = y + HEADER_OFFSET + 1;
  const shelves: Record<string, number> = {};
  for (const track of document.querySelectorAll<HTMLElement>("section[id] .shelf__track")) {
    const id = track.closest("section")?.id;
    if (id && track.scrollLeft > 0) shelves[id] = track.scrollLeft;
  }
  const place: SavedPlace = { to, id: null, head: 0, delta: 0, y, atEnd: y >= maxScroll() - 2, shelves };

  for (const section of document.querySelectorAll<HTMLElement>("section[id]")) {
    const heads = anchorHeadings(section);
    for (let i = 0; i < heads.length; i += 1) {
      const top = y + heads[i].getBoundingClientRect().top;
      if (top >= edge - 1) {
        return { ...place, id: section.id, head: i, delta: y - top };
      }
    }
  }

  return place;
}

function takePlace(): SavedPlace | null {
  try {
    const raw = window.sessionStorage.getItem(PLACE_KEY);
    if (!raw) return null;
    window.sessionStorage.removeItem(PLACE_KEY);
    return JSON.parse(raw) as SavedPlace;
  } catch {
    return null;
  }
}

interface LanguageSwitcherProps {
  current: Lang;
  /** The page on screen, in each language */
  paths: Record<Lang, string>;
}

export function LanguageSwitcher({ current, paths }: LanguageSwitcherProps) {
  useEffect(() => {
    const place = takePlace();
    if (!place || place.to !== current) return;

    let cancelled = false;
    // The last position WE set, so a scroll from anywhere else is recognisable.
    let applied = -1;

    const target = () => {
      const limit = maxScroll();
      if (place.atEnd) return limit;
      const section = place.id ? document.getElementById(place.id) : null;
      if (!section) return Math.min(place.y, limit);
      const heads = anchorHeadings(section);
      const head = heads[Math.min(place.head, heads.length - 1)];
      if (!head) return Math.min(place.y, limit);
      const top = window.scrollY + head.getBoundingClientRect().top;
      return Math.max(0, Math.min(top + place.delta, limit));
    };
    const apply = () => {
      if (cancelled) return;
      applied = target();
      // `instant`: `scroll-behavior: smooth` would animate the restore, which
      // is the very thing that reads as "the page ran off on its own".
      window.scrollTo({ top: applied, behavior: "instant" as ScrollBehavior });
    };

    const restoreShelves = () => {
      for (const [id, left] of Object.entries(place.shelves ?? {})) {
        const track = document.getElementById(id)?.querySelector<HTMLElement>(".shelf__track");
        if (track) track.scrollLeft = left;
      }
    };

    // Two frames for the first go: the translated content has to be laid out
    // before a heading's position means anything.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        restoreShelves();
        apply();
      })
    );

    // Then keep re-anchoring while the page is still settling — a fixed timer
    // was not enough on the live site, where images above the anchor finish
    // loading late and shove it down (measured 90px out on the macOS section),
    // so follow the layout itself. And let go the moment anything else moves
    // the page: the reader scrolling, or a nav link scrolling to a section,
    // which we would otherwise drag back.
    const stop = () => {
      cancelled = true;
      observer.disconnect();
      window.clearInterval(timer);
      window.clearTimeout(deadline);
      window.removeEventListener("scroll", onScroll);
      for (const ev of ["wheel", "touchstart", "keydown"] as const) {
        window.removeEventListener(ev, userStop);
      }
    };
    const reanchor = () => {
      if (cancelled) return;
      if (Math.abs(target() - window.scrollY) > 2) apply();
    };
    // A jump this big is somebody else driving — a nav link scrolling to a
    // section, say. Small deltas are the browser's own scroll anchoring
    // nudging the page as late images change the height above us, and letting
    // go on those was what made the restore miss by ~90px at random.
    const HANDOVER = 150;
    const onScroll = () => {
      if (!cancelled && applied >= 0 && Math.abs(window.scrollY - applied) > HANDOVER) stop();
    };
    const observer = new ResizeObserver(reanchor);
    observer.observe(document.documentElement);
    const timer = window.setInterval(reanchor, 100);
    const deadline = window.setTimeout(stop, 4000);
    window.addEventListener("scroll", onScroll, { passive: true });
    const userStop = () => stop();
    for (const ev of ["wheel", "touchstart", "keydown"] as const) {
      window.addEventListener(ev, userStop, { passive: true });
    }

    return stop;
  }, [current]);

  const go = (lang: Lang) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // private mode / blocked storage: the preference is a convenience
    }
    try {
      if (window.scrollY < HEADER_OFFSET / 2) {
        window.sessionStorage.removeItem(PLACE_KEY);
      } else {
        window.sessionStorage.setItem(PLACE_KEY, JSON.stringify(currentPlace(lang)));
      }
    } catch {
      // nothing to restore, the page just stays where it is
    }
  };

  // The link to the language already on screen never prefetches: Next would
  // download this very page's payload again (49 KiB gzipped) for nothing.
  return (
    <Group gap={4}>
      <Button
        component={Link}
        href={paths.en}
        scroll={false}
        prefetch={current === "en" ? false : undefined}
        variant={current === "en" ? "filled" : "subtle"}
        size="compact-sm"
        onClick={() => go("en")}
      >
        EN
      </Button>
      <Button
        component={Link}
        href={paths.it}
        scroll={false}
        prefetch={current === "it" ? false : undefined}
        variant={current === "it" ? "filled" : "subtle"}
        size="compact-sm"
        onClick={() => go("it")}
      >
        IT
      </Button>
    </Group>
  );
}
