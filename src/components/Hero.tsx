import {
  ActionIcon,
  Button,
  Container,
  Group,
  Stack,
  Text,
  Title,
  Tooltip,
} from "@mantine/core";
import { IconArrowRight, IconBrandGithub, IconCoffee, IconRocket } from "@tabler/icons-react";
import Image from "next/image";
import type { Dictionary, Lang } from "@/lib/i18n/dictionaries";
import { YEAR_COPY, YEAR_PATHS } from "@/lib/year";
import { DONATE_URL } from "./CoffeeButton";
import { DiscordButton } from "./DiscordButton";
import { HeroStats } from "./HeroStats";
import { SeasonLogo, SeasonSnow } from "./Season";
import { SponsorButton } from "./SponsorButton";

interface HeroProps {
  lang: Lang;
  dict: Dictionary;
}

export function Hero({ lang, dict }: HeroProps) {
  return (
    <section className="relative isolate overflow-clip">
      {/* Background layers: dotted base → faint grid → two drifting colour
          orbs. One wrapper masks them all to transparent at the bottom, so the
          hero dissolves into the studio light instead of ending on a band. */}
      <div aria-hidden className="hero-backdrop absolute inset-0 -z-10">
        <div className="absolute inset-0 -z-30 opacity-40">
          <Image
            src="/header-placeholder.svg"
            alt=""
            fill
            priority
            className="object-cover"
          />
        </div>
        <div className="hero-grid absolute inset-0 -z-20" />
        <div
          className="hero-orb -z-20"
          style={{
            width: 560,
            height: 560,
            left: "-6%",
            top: "-30%",
            background: "rgba(255, 140, 0, 0.30)",
          }}
        />
        <div
          className="hero-orb hero-orb--violet -z-20"
          style={{
            width: 680,
            height: 680,
            right: "-10%",
            bottom: "-50%",
            background: "rgba(112, 72, 232, 0.28)",
          }}
        />
        <SeasonSnow />
      </div>

      <Container size="lg" py={96}>
        <div className="grid items-center gap-12 md:grid-cols-[minmax(0,1fr)_auto]">
          <Stack gap="xl" maw={760}>
            <Group gap="xl" wrap="nowrap" align="center">
              <SeasonLogo className="hero-logo">
                <Image
                  src="/logo.png"
                  alt="Undolog logo"
                  width={120}
                  height={120}
                  priority
                  className="rounded-2xl shadow-2xl"
                />
              </SeasonLogo>
              <Stack gap={4}>
                <Text size="sm" c="orange" fw={600} tt="uppercase" lts={2}>
                  {dict.hero.kicker}
                </Text>
                {/* 48px beside the logo is wider than a phone under 400px */}
                <Title order={1} fz={{ base: "min(48px, 10.4vw)", sm: 80 }} lh={1} fw={800}>
                  <span className="hero-title-gradient">Undolog</span>
                  <span className="text-orange-400">.</span>
                </Title>
              </Stack>
            </Group>
            <Text size="xl" maw={620} className="hero-subtitle">
              {dict.hero.subtitle}
            </Text>
            {/* Hidden outside December 2026 and January 2027 (src/lib/season.ts) */}
            <a href={YEAR_PATHS[lang]} className="review-link">
              {YEAR_COPY[lang].title}
              <IconArrowRight size={16} aria-hidden />
            </a>
            <Group>
              <Button
                size="lg"
                component="a"
                href="#core"
                leftSection={<IconRocket size={18} />}
              >
                {dict.hero.ctaProjects}
              </Button>
              <Button
                size="lg"
                variant="default"
                component="a"
                href="https://github.com/gfazioli"
                target="_blank"
                rel="noreferrer"
                leftSection={<IconBrandGithub size={18} />}
              >
                {dict.hero.ctaGithub}
              </Button>
              <SponsorButton label={dict.sponsor.nav} size="lg" href="#sponsor" />
              <Tooltip label={dict.sponsor.coffeeCta}>
                <ActionIcon
                  component="a"
                  href={DONATE_URL}
                  target="_blank"
                  rel="noreferrer"
                  size={50}
                  variant="gradient"
                  gradient={{ from: "yellow.7", to: "orange.7", deg: 45 }}
                  aria-label={dict.sponsor.coffeeCta}
                >
                  <IconCoffee size={24} />
                </ActionIcon>
              </Tooltip>
              <DiscordButton label={dict.community.discord} size={50} iconSize={26} />
            </Group>
          </Stack>

          <HeroStats lang={lang} dict={dict} />
        </div>
      </Container>
    </section>
  );
}
