import {
  Anchor,
  Badge,
  Card,
  CardSection,
  Group,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import {
  IconBrandGithub,
  IconExternalLink,
  IconStar,
} from "@tabler/icons-react";
import type { ProjectEntry } from "@/lib/projects";
import { withRaycastReferral } from "@/lib/raycast";

interface ProjectCardProps {
  project: ProjectEntry;
  icon?: string;
  /** Render a branded gradient cover when the entry has no og:image,
   *  so cards stay visually aligned with image-backed siblings. */
  coverFallback?: boolean;
}

export function ProjectCard({ project, icon, coverFallback }: ProjectCardProps) {
  const repo = project.githubRepo;
  const ogImage = repo?.ogImage ?? project.ogImage ?? null;
  const topics = repo?.topics ?? project.topics ?? [];

  return (
    <Card
      withBorder
      radius="lg"
      padding={0}
      className="project-card reveal group relative overflow-hidden"
    >
      {/* Stretched link: makes the whole card clickable. Points to the
          project site (`url`); the GitHub icon below sits above it with
          its own z-index so it stays independently clickable. */}
      <a
        href={withRaycastReferral(project.url)}
        target="_blank"
        rel="noreferrer"
        aria-label={project.displayName}
        className="absolute inset-0 z-[1]"
      />
      {ogImage ? (
        <CardSection className="project-card__cover">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={ogImage}
            alt=""
            loading="lazy"
            className="block aspect-[2/1] w-full object-cover bg-[var(--mantine-color-default-hover)]"
          />
        </CardSection>
      ) : coverFallback ? (
        <CardSection className="project-card__cover">
          <div
            aria-hidden
            className="flex aspect-[2/1] w-full items-center justify-center px-6"
            style={{
              background:
                "radial-gradient(ellipse 90% 80% at 85% 115%, rgba(240,140,0,0.35), transparent 70%), linear-gradient(160deg, var(--mantine-color-dark-7) 0%, var(--mantine-color-dark-8) 100%)",
            }}
          >
            <Text
              fw={800}
              fz={24}
              lh={1.2}
              ta="center"
              c="bright"
              lineClamp={2}
              style={{ opacity: 0.92 }}
            >
              {project.displayName}
            </Text>
          </div>
        </CardSection>
      ) : null}

      <Stack gap="sm" h="100%" p="lg">
        <Group justify="space-between" wrap="nowrap" align="flex-start">
          <Group gap="sm" wrap="nowrap" align="center" style={{ minWidth: 0 }}>
            {icon ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={icon}
                alt=""
                width={40}
                height={40}
                loading="lazy"
                className="block shrink-0 rounded-md"
              />
            ) : null}
            <Title order={3} fz="lg" lineClamp={2} title={project.displayName}>
              {project.displayName}
            </Title>
          </Group>
          {repo ? (
            <Group gap={4} c="dimmed" wrap="nowrap" style={{ flexShrink: 0 }}>
              <IconStar size={14} />
              <Text size="sm" fw={600}>
                {repo.stars}
              </Text>
            </Group>
          ) : null}
        </Group>

        {/* The wrapper takes the spare row height, not the text: a flex-grown
            clamped Text keeps its ellipsis on line 4 and then paints the
            following lines in the extra room (Chrome, measured 2026-09-07). */}
        <div className="flex-1">
          <Text size="sm" c="dimmed" lineClamp={4}>
            {project.description}
          </Text>
        </div>

        {topics.length > 0 ? (
          <Group gap={4} mt="xs">
            {topics.slice(0, 4).map((t) => (
              <Badge
                key={t}
                variant="light"
                color="gray"
                size="xs"
                radius="sm"
                tt="lowercase"
              >
                {t}
              </Badge>
            ))}
          </Group>
        ) : null}

        <Group justify="space-between" mt="auto" pt="sm">
          <Group gap="xs">
            {repo?.language ? (
              <Badge variant="dot" color="orange" size="sm">
                {repo.language}
              </Badge>
            ) : null}
            {repo?.release ? (
              <Badge variant="light" color="teal" size="sm">
                {repo.release.tag}
              </Badge>
            ) : null}
            {project.price ? (
              <Badge variant="light" color="orange" size="sm">
                {project.price}
              </Badge>
            ) : project.external && !repo ? (
              <Badge variant="outline" color="gray" size="sm">
                external
              </Badge>
            ) : null}
          </Group>
          <Group gap="xs" className="relative z-[2]">
            <Anchor
              href={withRaycastReferral(project.url)}
              target="_blank"
              rel="noreferrer"
              c="orange"
              aria-label={project.displayName}
            >
              <IconExternalLink size={18} />
            </Anchor>
            {repo ? (
              <Anchor
                href={repo.url}
                target="_blank"
                rel="noreferrer"
                c="dimmed"
                aria-label={`GitHub: ${repo.name}`}
              >
                <IconBrandGithub size={18} />
              </Anchor>
            ) : null}
          </Group>
        </Group>
      </Stack>
    </Card>
  );
}
