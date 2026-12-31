import { Badge, Button, Container, Group, Stack, Text, Title } from "@mantine/core";
import {
  IconArrowLeft,
  IconBrandGithub,
  IconMovie,
  IconPlayerPlayFilled,
  IconRocket,
} from "@tabler/icons-react";
import type { ReactNode } from "react";
import { LOCALE, type Dictionary, type Lang } from "@/lib/i18n/dictionaries";
import { withRaycastReferral } from "@/lib/raycast";
import { LINKS_ACCENT, SECTION_ACCENTS, SECTION_LABELS } from "@/lib/sections";
import { PATH_BY_LANG } from "@/lib/seo";
import {
  NEW_IN_2026,
  RAYCAST_2026,
  YEAR_COPY,
  YEAR_FILM_URL,
  YEAR_PATHS,
  yearReview,
} from "@/lib/year";
import { SectionIcon } from "./SectionIcon";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";
import { StatGrid } from "./StatGrid";
import { StudioLight } from "./StudioLight";
import { StudioSection, accentStyle } from "./StudioSection";

const DAY_MS = 86_400_000;

/** Tags come with and without the leading "v": one look for all. */
const version = (tag: string) => tag.replace(/^v/, "");

const fill = (text: string, values: Record<string, string>) =>
  text.replace(/\{(\w+)\}/g, (_, key: string) => values[key]);

/** One group of products: its name in its section's accent, then its tiles. */
function YearGroup({
  accent,
  icon,
  title,
  count,
  note,
  children,
}: {
  accent: string;
  icon: ReactNode;
  title: string;
  count?: string;
  note?: string;
  children: ReactNode;
}) {
  return (
    <div style={accentStyle(accent)}>
      <Group gap="sm" align="center" mb={note ? 4 : "md"}>
        <span className="studio-section__icon">{icon}</span>
        <Title order={3} fz={22}>
          {title}
        </Title>
        {count ? (
          <Text size="sm" className="year-group__count">
            {count}
          </Text>
        ) : null}
      </Group>
      {note ? (
        <Text size="sm" c="dimmed" mb="md">
          {note}
        </Text>
      ) : null}
      <ul className="year-tiles">{children}</ul>
    </div>
  );
}

function YearTile({
  url,
  name,
  figure,
  detail,
  born,
}: {
  url: string;
  name: string;
  figure?: ReactNode;
  detail: string;
  /** The "New" label, on a product born in the year */
  born?: string;
}) {
  return (
    <li>
      <a href={url} target="_blank" rel="noreferrer" className="year-tile">
        {figure}
        <span className="year-tile__name">
          {name}
          {born ? (
            <Badge component="span" variant="light" color="teal" size="xs" className="shrink-0">
              {born}
            </Badge>
          ) : null}
        </span>
        <span className="year-tile__detail">{detail}</span>
      </a>
    </li>
  );
}

/** Undolog's year in review, at /2026/ and /it/2026/ (data: src/lib/year.ts). */
export function YearPage({ lang, dict }: { lang: Lang; dict: Dictionary }) {
  const { card, final, groups, through, year } = yearReview;
  const copy = YEAR_COPY[lang];
  const locale = LOCALE[lang];
  const fmt = (n: number) => n.toLocaleString(locale, { useGrouping: "always" });
  // A date without a time is midnight UTC: format it there, or it can slip a day
  const dayFormat = new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", timeZone: "UTC" });
  const day = (iso: string) => dayFormat.format(new Date(iso));
  const releasesOf = (n: number) => `${fmt(n)} ${n === 1 ? copy.releases.one : copy.releases.many}`;

  const products = groups.flatMap((g) => g.projects);
  const total = products.reduce((n, p) => n + p.releases, 0);
  const days = (Date.parse(through) - Date.parse(`${year}-01-01`)) / DAY_MS + 1;
  const born =
    products.filter((p) => NEW_IN_2026.has(p.url)).length + RAYCAST_2026.filter((e) => e.isNew).length;

  const stats = [
    { value: fmt(total), label: copy.stats.releases },
    { value: fmt(products.length + RAYCAST_2026.length), label: copy.stats.products },
    { value: fmt(born), label: copy.stats.born },
    { value: (total / days).toLocaleString(locale, { maximumFractionDigits: 1 }), label: copy.stats.perDay },
  ];

  const cardAlt = fill(copy.card.alt, {
    contributions: fmt(card.contributions),
    commits: fmt(card.commits),
    pullRequests: fmt(card.pullRequests),
    releases: fmt(card.releases),
    stars: fmt(card.stars),
    activeDays: fmt(card.activeDays),
    streak: fmt(card.streak),
  });

  return (
    <>
      <StudioLight />
      <SiteHeader lang={lang} dict={dict} paths={YEAR_PATHS} />
      <main className="flex-1">
        <Container size="lg" pt={{ base: 56, sm: 96 }} pb={{ base: 24, sm: 48 }}>
          <div className="grid items-center gap-12 md:grid-cols-[minmax(0,1fr)_auto]">
            <Stack gap="lg" maw={680}>
              <Text size="sm" c="orange" fw={600} tt="uppercase" lts={2}>
                {copy.kicker}
              </Text>
              <Title order={1} fz={{ base: 48, sm: 80 }} lh={1} fw={800}>
                <span className="hero-title-gradient">Undolog {year}</span>
                <span className="text-orange-400">.</span>
              </Title>
              <Text size="xl" className="hero-subtitle">
                {copy.lead}
              </Text>
              <Text size="sm" c="dimmed">
                {final ? copy.whole : fill(copy.soFar, { day: day(through) })}
              </Text>
            </Stack>
            <div className="hero-stats w-full rounded-2xl p-6 md:w-[340px]">
              <StatGrid stats={stats} />
            </div>
          </div>
        </Container>

        <StudioSection
          id="card"
          accent={SECTION_ACCENTS.cli}
          header={{
            kicker: copy.card.kicker,
            title: copy.card.title,
            lead: copy.card.lead,
            note: copy.card.note,
            icon: <IconBrandGithub size={40} stroke={1.5} />,
          }}
        >
          <a href="/2026/year-card.svg" className="year-card">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/2026/year-card.svg"
              width={card.width}
              height={card.height}
              alt={cardAlt}
              loading="lazy"
            />
          </a>
          {/* A phone draws the card at a third of its size, too small to read */}
          <Text size="sm" c="dimmed" mt="sm" hiddenFrom="sm">
            {copy.card.open}
          </Text>
        </StudioSection>

        <StudioSection
          id="releases"
          accent={SECTION_ACCENTS.core}
          header={{
            kicker: copy.releases.kicker,
            title: copy.releases.title,
            lead: copy.releases.lead,
            icon: <IconRocket size={40} stroke={1.5} />,
          }}
        >
          <Stack gap={48}>
            {groups.map((g) => (
              <YearGroup
                key={g.id}
                accent={SECTION_ACCENTS[g.id]}
                icon={<SectionIcon id={g.id} size={26} />}
                title={lang === "it" ? g.titleIt : g.title}
                count={releasesOf(g.projects.reduce((n, p) => n + p.releases, 0))}
              >
                {g.projects.map((p) => (
                  <YearTile
                    key={p.url}
                    url={p.url}
                    name={p.name}
                    figure={
                      <span className="year-tile__figure">
                        <strong>{fmt(p.releases)}</strong>{" "}
                        {p.releases === 1 ? copy.releases.one : copy.releases.many}
                      </span>
                    }
                    detail={
                      p.releases === 1 ? version(p.last) : `${version(p.first)} → ${version(p.last)}`
                    }
                    born={NEW_IN_2026.has(p.url) ? copy.releases.born : undefined}
                  />
                ))}
              </YearGroup>
            ))}
            <YearGroup
              accent={SECTION_ACCENTS.raycast}
              icon={<SectionIcon id="raycast" size={26} />}
              title={SECTION_LABELS.raycast[lang]}
              note={copy.raycast.lead}
            >
              {RAYCAST_2026.map((e) => (
                <YearTile
                  key={e.url}
                  url={withRaycastReferral(e.url)}
                  name={e.name}
                  detail={fill(e.isNew ? copy.raycast.published : copy.raycast.updated, { day: day(e.day) })}
                  born={e.isNew ? copy.raycast.born : undefined}
                />
              ))}
            </YearGroup>
          </Stack>
        </StudioSection>

        <StudioSection
          id="film"
          accent={LINKS_ACCENT}
          header={{
            kicker: copy.film.kicker,
            title: copy.film.title,
            lead: copy.film.lead,
            note: copy.film.note,
            icon: <IconMovie size={40} stroke={1.5} />,
          }}
        >
          {/* A poster that links out: the page loads nothing from YouTube */}
          <a href={YEAR_FILM_URL} target="_blank" rel="noreferrer" className="year-film">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/2026/year-film.webp" width={1280} height={720} alt={copy.film.alt} loading="lazy" />
            <span className="year-film__cta">
              <IconPlayerPlayFilled size={18} aria-hidden />
              {copy.film.cta}
            </span>
          </a>
        </StudioSection>

        <Container size="lg" pb={96}>
          <Button component="a" href={PATH_BY_LANG[lang]} size="lg" variant="default" leftSection={<IconArrowLeft size={18} />}>
            {copy.back}
          </Button>
        </Container>
      </main>
      <SiteFooter lang={lang} dict={dict} />
    </>
  );
}
