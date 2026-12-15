import { ImageResponse } from "next/og";
import { siteConfig } from "@/config/site";

export const alt = `${siteConfig.name}: ${siteConfig.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Shared preview image for links to any page. Generated at build time. */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 80,
          background: "radial-gradient(circle at 12% 0%, #fbd9c0 0%, #f6f2ea 55%)",
          color: "#1c1915",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: 18,
              background: "#1c1915",
              color: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {/* Same star as icon.svg; drawn as a shape so no font download is needed. */}
            <svg width="44" height="44" viewBox="6 6 20 20">
              <path d="M16 6l2.6 7.4L26 16l-7.4 2.6L16 26l-2.6-7.4L6 16l7.4-2.6z" fill="#ea580c" />
            </svg>
          </div>
          <div style={{ fontSize: 44, fontWeight: 700 }}>{siteConfig.name}</div>
        </div>
        <div style={{ marginTop: 48, fontSize: 72, fontWeight: 700, lineHeight: 1.1, maxWidth: 950 }}>{siteConfig.tagline}</div>
        <div style={{ marginTop: 28, fontSize: 30, color: "#6a6257", maxWidth: 900 }}>
          Clear, ready-to-copy prompts for ChatGPT, Claude, Gemini and more.
        </div>
      </div>
    ),
    size,
  );
}
