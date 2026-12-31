import { ImageResponse } from "next/og";
import { readFileSync } from "node:fs";
import { join } from "node:path";

export const OG_SIZE = { width: 1200, height: 630 };

interface OgCard {
  kicker: string;
  title: string;
  /** In pixels: a longer title needs a smaller one to stay on its line */
  titleSize: number;
  blurb: string;
  address: string;
}

/** The site's social card, 1200×630: logo, kicker, large title, one line, address. */
export function renderOgCard({ kicker, title, titleSize, blurb, address }: OgCard) {
  const logoBuffer = readFileSync(join(process.cwd(), "public", "logo.png"));
  const logoSrc = `data:image/png;base64,${logoBuffer.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background:
            "radial-gradient(circle at 20% 30%, rgba(255,140,0,0.45), transparent 60%), radial-gradient(circle at 80% 80%, rgba(112,72,232,0.4), transparent 50%), #0a0a0a",
          color: "#ededed",
          fontFamily: "system-ui, -apple-system, Segoe UI, Roboto",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 36 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={logoSrc}
            alt=""
            width={180}
            height={180}
            style={{ borderRadius: 28 }}
          />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                fontSize: 36,
                color: "#ff8c00",
                letterSpacing: 4,
                textTransform: "uppercase",
                fontWeight: 600,
              }}
            >
              {kicker}
            </div>
            <div
              style={{
                display: "flex",
                fontSize: titleSize,
                fontWeight: 800,
                lineHeight: 1,
                marginTop: 8,
              }}
            >
              <span>{title}</span>
              <span style={{ color: "#ff8c00" }}>.</span>
            </div>
          </div>
        </div>
        <div
          style={{
            marginTop: 48,
            fontSize: 30,
            color: "#a8a8a8",
            maxWidth: 980,
            lineHeight: 1.3,
          }}
        >
          {blurb}
        </div>
        <div
          style={{
            marginTop: 56,
            fontSize: 24,
            color: "#666",
            display: "flex",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <span>{address}</span>
          <span style={{ color: "#ff8c00" }}>github.com/gfazioli</span>
        </div>
      </div>
    ),
    { ...OG_SIZE }
  );
}
