import { ImageResponse } from "next/og";

export const alt = "Digest: daily dev news for frontend developers";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: "#ffffff",
          color: "#141414",
        }}
      >
        <div style={{ fontSize: 44, fontWeight: 800 }}>Digest</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 96, fontWeight: 800, letterSpacing: -4, lineHeight: 1 }}>
            Every morning, 7:00
          </div>
          <div style={{ marginTop: 28, fontSize: 36, color: "#6b6b6b" }}>
            Releases, community buzz, tech blogs and trending repos, summarized.
          </div>
        </div>
        <div style={{ height: 10, width: 160, background: "#ff5b14" }} />
      </div>
    ),
    size,
  );
}
