import { Badge, Container, Group, Stack, Text, Title } from "@mantine/core";
import type { CSSProperties, ReactNode } from "react";

/** `--accent`, which the section styles in globals.css read */
export function accentStyle(accent: string) {
  return { "--accent": accent } as CSSProperties;
}

export interface SectionHeaderProps {
  index?: number;
  kicker: string;
  title: string;
  lead?: string;
  count?: string;
  icon: ReactNode;
  /** A small line under the lead, links allowed */
  note?: ReactNode;
}

/** The heading of a page section: accent rule and kicker, icon and title, count, lead. */
function SectionHeader({ index, kicker, title, lead, count, icon, note }: SectionHeaderProps) {
  return (
    <Stack gap="sm" mb={36} className="reveal studio-section__header">
      <Group gap={10} align="center">
        {index !== undefined ? (
          <Text component="span" className="studio-section__index">
            {String(index).padStart(2, "0")}
          </Text>
        ) : null}
        <span className="studio-section__rule" aria-hidden />
        <Text component="span" className="studio-section__kicker">
          {kicker}
        </Text>
      </Group>
      <Group gap="md" align="center" wrap="wrap">
        <Group gap="md" align="center" wrap="nowrap" style={{ minWidth: 0 }}>
          <span className="studio-section__icon">{icon}</span>
          <Title order={2} fz={{ base: 30, sm: 48 }} fw={750} lh={1.02} className="studio-section__title">
            {title}
          </Title>
        </Group>
        {count ? (
          <Badge variant="outline" size="lg" radius="xl" className="studio-section__count shrink-0">
            {count}
          </Badge>
        ) : null}
      </Group>
      {lead ? (
        <Text size="lg" maw={640} className="studio-section__lead">
          {lead}
        </Text>
      ) : null}
      {note ? (
        <Text size="sm" c="dimmed" maw={640}>
          {note}
        </Text>
      ) : null}
    </Stack>
  );
}

interface StudioSectionProps {
  id: string;
  /** Tints the section's glow, kicker, icon and count, and (inherited) its cards' hover glow */
  accent: string;
  header: SectionHeaderProps;
  /** Under the heading, in the page's column */
  children?: ReactNode;
  /** After the column, as wide as the window */
  wide?: ReactNode;
}

/** A section of a page: its light, its heading, its content. */
export function StudioSection({ id, accent, header, children, wide }: StudioSectionProps) {
  return (
    <section id={id} className="studio-section relative py-14 sm:py-20" style={accentStyle(accent)}>
      <Container size="lg">
        <SectionHeader {...header} />
        {children}
      </Container>
      {wide}
    </section>
  );
}
