import { OG_SIZE, renderOgCard } from "@/lib/og";

export const dynamic = "force-static";
export const alt = "Undolog — open source studio";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function OgImage() {
  return renderOgCard({
    kicker: "Open source studio · Since 1983",
    title: "Undolog",
    titleSize: 140,
    blurb:
      "React components, Mantine extensions, WordPress plugins, macOS apps and CLI tools — mostly open source.",
    address: "gfazioli.github.io",
  });
}
