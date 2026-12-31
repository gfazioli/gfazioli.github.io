import { OG_SIZE, renderOgCard } from "@/lib/og";

export const dynamic = "force-static";
export const alt = "Undolog 2026: the year in review";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function OgImage() {
  return renderOgCard({
    kicker: "Year in review",
    title: "Undolog 2026",
    titleSize: 116,
    blurb:
      "Mac apps, React and Mantine components, terminal tools, Raycast extensions, templates and plugins: what shipped in one year, product by product.",
    address: "gfazioli.github.io/2026",
  });
}
