import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { getSettings } from "@/lib/api";

export const alt = "Rohanul Haque Rohan — MERN Stack Developer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// ImageResponse cannot use CSS variables or next/font, so the brand colours are literal here.
const BLUE = "#88AAEE";
const INK = "#000000";
const YELLOW = "#FDDB5B";

/** Default share image: blue dotted background, bordered white card with a hard shadow, name, role, Bangla name, sticker, domain. */
export default async function OpengraphImage() {
  const [font, nameBn] = await Promise.all([
    readFile(path.join(process.cwd(), "src/assets/fonts/HindSiliguri-Bold.ttf")),
    // The Bangla name is a pre-rendered image: Satori cannot shape Bengali vowel signs (ো, ে…), so live text comes out broken.
    readFile(path.join(process.cwd(), "src/assets/og/name-bn.png")),
  ]);
  let domain = "";
  try {
    const settings = await getSettings();
    domain = settings.canonicalUrl.replace(/^https?:\/\//, "").replace(/\/$/, "");
  } catch {
    // API unreachable: the image still renders without the domain line.
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: BLUE,
          backgroundImage: `radial-gradient(${INK}33 2px, transparent 2px)`,
          backgroundSize: "32px 32px",
          fontFamily: "Hind Siliguri",
        }}
      >
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            gap: 16,
            width: 1000,
            padding: "64px 72px",
            background: "#FFFFFF",
            border: `6px solid ${INK}`,
            borderRadius: 12,
            boxShadow: `14px 14px 0 0 ${INK}`,
          }}
        >
          <div style={{ position: "absolute", top: -34, right: 56, display: "flex", padding: "8px 28px", background: YELLOW, border: `4px solid ${INK}`, borderRadius: 8, fontSize: 34, transform: "rotate(-3deg)", color: INK }}>
            Portfolio *
          </div>
          <div style={{ display: "flex", fontSize: 92, lineHeight: 1.05, color: INK, letterSpacing: -2 }}>ROHANUL HAQUE ROHAN</div>
          <div style={{ display: "flex", fontSize: 48, color: INK }}>MERN Stack Developer</div>
          <img src={`data:image/png;base64,${nameBn.toString("base64")}`} width={520} height={64} alt="" />
          {domain ? <div style={{ display: "flex", marginTop: 12, fontSize: 32, color: INK, opacity: 0.7 }}>{domain}</div> : null}
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Hind Siliguri", data: font, weight: 700, style: "normal" }] },
  );
}
