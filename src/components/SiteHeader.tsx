import { Anchor, Container, Group, Text } from "@mantine/core";
import Image from "next/image";
import type { Dictionary, Lang } from "@/lib/i18n/dictionaries";
import { projects } from "@/lib/projects";
import { PATH_BY_LANG } from "@/lib/seo";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { DiscordButton } from "./DiscordButton";
import { SpotlightTrigger } from "./ProjectSpotlight";
import { SeasonLights, SeasonLogo } from "./Season";
import { SponsorButton } from "./SponsorButton";

interface SiteHeaderProps {
  lang: Lang;
  dict: Dictionary;
  /** Set on a page other than home, to that page in each language: the language
   *  switch then stays on it, and what only home has (the search over its cards)
   *  is left out. */
  paths?: Record<Lang, string>;
}

/**
 * Logo, search, community and language. The section links moved to the dock
 * at the bottom of the window (StudioDock), so the header stays calm and the
 * search field gets the room the links used to fill.
 */
export function SiteHeader({ lang, dict, paths }: SiteHeaderProps) {
  const home = PATH_BY_LANG[lang];
  const total = projects.sections.reduce((n, s) => n + s.projects.length, 0);

  return (
    <header className="studio-header sticky top-0 z-40">
      <Container size="lg" py="sm">
        <Group justify="space-between" wrap="nowrap" gap="md">
          <Anchor href={home} c="bright" underline="never" className="shrink-0">
            <Group gap="sm" align="center" wrap="nowrap">
              <SeasonLogo>
                <Image
                  src="/logo.png"
                  alt="Undolog"
                  width={32}
                  height={32}
                  priority
                  className="rounded-md"
                />
              </SeasonLogo>
              <Text component="span" fw={700} fz="lg">
                Undolog<span className="text-orange-400">.</span>
              </Text>
            </Group>
          </Anchor>
          {paths ? null : <SpotlightTrigger label={dict.nav.search.replace("{n}", String(total))} />}
          <Group gap="sm" wrap="nowrap" className="shrink-0">
            {/* Not on a phone: with them the row is 388px wide and pushes the
                language switch off a 375px screen. The hero, the dock and the
                footer carry both there. */}
            <DiscordButton
              label={dict.community.discord}
              size={30}
              radius="xl"
              iconSize={17}
              visibleFrom="xs"
            />
            <SponsorButton
              label={dict.sponsor.nav}
              size="xs"
              radius="xl"
              href={paths ? `${home}#sponsor` : "#sponsor"}
              visibleFrom="xs"
            />
            <LanguageSwitcher current={lang} paths={paths ?? PATH_BY_LANG} />
          </Group>
        </Group>
      </Container>
      <SeasonLights />
    </header>
  );
}
