import { Anchor, SimpleGrid } from "@mantine/core";
import { IconBookmark } from "@tabler/icons-react";
import type { ReactNode } from "react";
import { Hero } from "./Hero";
import { ProjectCard } from "./ProjectCard";
import { ProjectSpotlight, type SpotlightItem } from "./ProjectSpotlight";
import { SectionIcon } from "./SectionIcon";
import { Shelf } from "./Shelf";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";
import { SponsorSection } from "./SponsorSection";
import { StudioDock, type DockSection } from "./StudioDock";
import { StudioLight } from "./StudioLight";
import { StudioSection, type SectionHeaderProps } from "./StudioSection";
import { TechLinkCard } from "./TechLinkCard";
import type { Dictionary, Lang } from "@/lib/i18n/dictionaries";
import { projects, type ProjectSection } from "@/lib/projects";
import { RAYCAST_AFFILIATE_URL } from "@/lib/raycast";
import { LINKS_ACCENT, SECTION_ACCENTS, SECTION_LABELS } from "@/lib/sections";
import { PROJECT_ICONS } from "@/data/project-icons";

interface HomePageProps {
  lang: Lang;
  dict: Dictionary;
}

type Localized = { en: string; it: string };

/** Kicker (small label) and lead (one line under the title) per section. */
const SECTION_META: Record<ProjectSection["id"], { kicker: Localized; lead: Localized }> = {
  core: {
    kicker: { en: "Flagship", it: "Principali" },
    lead: { en: "The projects I'd show first.", it: "I progetti che mostrerei per primi." },
  },
  macos: {
    kicker: { en: "macOS", it: "macOS" },
    lead: { en: "Native apps for the Mac.", it: "App native per il Mac." },
  },
  cli: {
    kicker: { en: "CLI", it: "CLI" },
    lead: { en: "Tools that live in the terminal.", it: "Strumenti che vivono nel terminale." },
  },
  mantine: {
    kicker: { en: "Mantine", it: "Mantine" },
    lead: {
      en: "Drop-in extensions for the Mantine UI library, each with its own live demo.",
      it: "Estensioni pronte all'uso per Mantine UI, ognuna con la sua demo live.",
    },
  },
  react: {
    kicker: { en: "React", it: "React" },
    lead: {
      en: "Standalone React components with zero runtime dependencies.",
      it: "Componenti React standalone, zero dipendenze a runtime.",
    },
  },
  templates: {
    kicker: { en: "Templates", it: "Template" },
    lead: {
      en: "Starters for documentation sites with Next.js and Mantine.",
      it: "Starter per siti di documentazione con Next.js e Mantine.",
    },
  },
  wordpress: {
    kicker: { en: "WordPress", it: "WordPress" },
    lead: { en: "Plugins for WordPress sites.", it: "Plugin per siti WordPress." },
  },
  raycast: {
    kicker: { en: "Raycast", it: "Raycast" },
    lead: {
      en: "Extensions I maintain or contribute to on the Raycast Store.",
      it: "Estensioni che mantengo o a cui contribuisco sullo Store di Raycast.",
    },
  },
  glaze: {
    kicker: { en: "Glaze", it: "Glaze" },
    lead: {
      en: "Desktop apps and arcade classics on Glaze, Raycast's mini-app platform.",
      it: "App desktop e classici arcade su Glaze, la piattaforma di mini app di Raycast.",
    },
  },
};

/** Under the Raycast section: where to get Raycast, and that its links are affiliate links. */
function RaycastNote({ lang }: { lang: Lang }) {
  const link = (label: string) => (
    <Anchor href={RAYCAST_AFFILIATE_URL} target="_blank" rel="noreferrer" c="inherit" underline="always">
      {label}
    </Anchor>
  );
  return lang === "it" ? (
    <>Non hai ancora Raycast? {link("Scaricalo da qui")}: 10% di sconto sul Pro. I link a raycast.com in questa sezione sono link affiliati.</>
  ) : (
    <>New to Raycast? {link("Get it here")}: 10% off Pro. The raycast.com links in this section are affiliate links.</>
  );
}

/** Sections shown as a grid; every other section is a sideways shelf. */
const GRID_SECTIONS = new Set<ProjectSection["id"]>(["core"]);

function countLabel(n: number, lang: Lang) {
  if (lang === "it") return `${n} ${n === 1 ? "progetto" : "progetti"}`;
  return `${n} ${n === 1 ? "project" : "projects"}`;
}

interface ProjectsSectionProps {
  id: string;
  accent: string;
  header: SectionHeaderProps;
  /** Cards in a grid under the header, or a sideways shelf of cards or of small tiles */
  layout: "grid" | "shelf" | "compact-shelf";
  dict: Dictionary;
  children: ReactNode;
}

function ProjectsSection({ layout, dict, children, ...section }: ProjectsSectionProps) {
  if (layout === "grid") {
    return (
      <StudioSection {...section}>
        <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="lg">
          {children}
        </SimpleGrid>
      </StudioSection>
    );
  }
  return (
    <StudioSection
      {...section}
      wide={
        <Shelf
          label={section.header.title}
          previousLabel={dict.nav.previous}
          nextLabel={dict.nav.next}
          size={layout === "compact-shelf" ? "compact" : "default"}
        >
          {children}
        </Shelf>
      }
    />
  );
}

export function HomePage({ lang, dict }: HomePageProps) {
  const dockSections: DockSection[] = projects.sections.map((s) => ({
    id: s.id,
    label: SECTION_LABELS[s.id][lang],
    accent: SECTION_ACCENTS[s.id],
    count: s.projects.length,
  }));

  const spotlightItems: SpotlightItem[] = projects.sections.flatMap((s) =>
    s.projects.map((p) => ({
      name: p.displayName,
      url: p.url,
      description: p.description,
      section: SECTION_LABELS[s.id][lang],
      accent: SECTION_ACCENTS[s.id],
      // The app icon where there is one, else the card's own cover as a thumbnail
      icon: PROJECT_ICONS[p.url] ?? p.githubRepo?.ogImage ?? p.ogImage ?? undefined,
      keywords: [
        s.id,
        s.title,
        s.titleIt,
        ...(p.githubRepo?.topics ?? p.topics ?? []),
        p.githubRepo?.language ?? "",
        p.price ? "paid" : "",
      ].join(" "),
    }))
  );

  const searchLabel = dict.nav.search.replace("{n}", String(spotlightItems.length));

  return (
    <>
      <StudioLight />
      <SiteHeader lang={lang} dict={dict} />
      <main id="top" className="flex-1">
        <Hero lang={lang} dict={dict} />

        {projects.sections.map((section, index) => {
          // If at least one card in the section has a cover image, give the
          // cover-less ones a branded fallback so the row stays aligned.
          const sectionHasCover = section.projects.some(
            (p) => p.githubRepo?.ogImage || p.ogImage
          );
          return (
            <ProjectsSection
              key={section.id}
              id={section.id}
              accent={SECTION_ACCENTS[section.id]}
              layout={GRID_SECTIONS.has(section.id) ? "grid" : "shelf"}
              dict={dict}
              header={{
                index: index + 1,
                kicker: SECTION_META[section.id].kicker[lang],
                title: lang === "it" ? section.titleIt : section.title,
                lead: SECTION_META[section.id].lead[lang],
                count: countLabel(section.projects.length, lang),
                icon: <SectionIcon id={section.id} size={40} className="shrink-0" />,
                note: section.id === "raycast" ? <RaycastNote lang={lang} /> : undefined,
              }}
            >
              {section.projects.map((p) => (
                <ProjectCard
                  key={p.url}
                  project={p}
                  icon={PROJECT_ICONS[p.url]}
                  coverFallback={sectionHasCover}
                />
              ))}
            </ProjectsSection>
          );
        })}

        {projects.techLinks.length > 0 ? (
          <ProjectsSection
            id="links"
            accent={LINKS_ACCENT}
            layout="compact-shelf"
            dict={dict}
            header={{
              kicker: dict.techLinks.kicker,
              title: dict.techLinks.title,
              lead: dict.techLinks.lead,
              icon: <IconBookmark size={40} stroke={1.5} className="shrink-0" />,
            }}
          >
            {projects.techLinks.map((l) => (
              <TechLinkCard key={l.url} link={l} />
            ))}
          </ProjectsSection>
        ) : null}

        <SponsorSection dict={dict} />
      </main>
      {/* The footer ends on its wordmark, which the dock may cover: no spacer */}
      <SiteFooter lang={lang} dict={dict} />
      <StudioDock
        sections={dockSections}
        labels={{
          dock: dict.nav.dock,
          links: dict.nav.links,
          sponsor: dict.sponsor.nav,
          search: searchLabel,
          top: dict.nav.top,
        }}
      />
      <ProjectSpotlight
        items={spotlightItems}
        labels={{
          title: searchLabel,
          placeholder: dict.nav.searchPlaceholder,
          empty: dict.nav.searchEmpty,
        }}
      />
    </>
  );
}
