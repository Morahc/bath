import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { site } from "@/lib/site";

// The link preview for the home page and catalogue (product pages use their own
// photo). Generated at build time in the same style as the home page hero.

export const alt = `${site.name}: sanitary wares and bathroom fittings`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const eyebrow = "SANITARY WARES & BATHROOM FITTINGS";
const headline = ["Luxury bathroom fittings,", "one message away."];
const footer = site.address ? `${site.name} · ${site.address.city}` : site.name;

// ImageResponse needs TTF or OTF data. Google Fonts serves TTF to requests
// without a browser user agent; `text` limits the file to the glyphs used.
async function googleFont(family: string, text: string) {
  const css = await fetch(
    `https://fonts.googleapis.com/css2?family=${family}&text=${encodeURIComponent(text)}`,
  ).then((response) => response.text());

  const url = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
  if (!url) throw new Error(`Could not load the ${family} font from Google Fonts.`);

  return fetch(url).then((response) => response.arrayBuffer());
}

export default async function Image() {
  const [italiana, jost, photo] = await Promise.all([
    googleFont("Italiana", headline.join("")),
    googleFont("Jost:wght@500", eyebrow + footer),
    readFile(join(process.cwd(), "public/images/hero-image.jpg")),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          justifyContent: "space-between",
          background: "#0e2a23",
          padding: "0 88px",
          fontFamily: "Jost",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", width: 640 }}>
          <div style={{ fontSize: 20, letterSpacing: 5, color: "#b4904f" }}>{eyebrow}</div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              marginTop: 30,
              fontFamily: "Italiana",
              fontSize: 74,
              lineHeight: 1.02,
              color: "#f4f5f2",
            }}
          >
            <div>{headline[0]}</div>
            <div style={{ color: "#b4904f" }}>{headline[1]}</div>
          </div>
          <div
            style={{
              marginTop: 52,
              paddingTop: 26,
              borderTop: "1px solid rgba(244, 245, 242, 0.18)",
              fontSize: 26,
              color: "rgba(244, 245, 242, 0.75)",
            }}
          >
            {footer}
          </div>
        </div>

        {/* The arched photo stands on the bottom edge, like a doorway. */}
        <div style={{ display: "flex", position: "relative", alignSelf: "flex-end", width: 360, height: 540 }}>
          <div
            style={{
              position: "absolute",
              top: -16,
              left: -16,
              right: -16,
              bottom: 0,
              borderTopLeftRadius: 196,
              borderTopRightRadius: 196,
              borderTop: "1.5px solid rgba(180, 144, 79, 0.75)",
              borderLeft: "1.5px solid rgba(180, 144, 79, 0.75)",
              borderRight: "1.5px solid rgba(180, 144, 79, 0.75)",
            }}
          />
          {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders plain img elements */}
          <img
            src={`data:image/jpeg;base64,${photo.toString("base64")}`}
            alt=""
            width={360}
            height={540}
            style={{ objectFit: "cover", borderTopLeftRadius: 180, borderTopRightRadius: 180 }}
          />
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Italiana", data: italiana, weight: 400, style: "normal" },
        { name: "Jost", data: jost, weight: 500, style: "normal" },
      ],
    },
  );
}
