import { ImageResponse } from "next/og";
import { profile } from "@/data/portfolio";

export const dynamic = "force-static";
export const alt = `${profile.name}, ${profile.focus} in ${profile.location}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", backgroundColor: "#f2efe3", color: "#111815", padding: 58 }}>
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", border: "2px solid #111815", padding: 42 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 24 }}>
          <span style={{ backgroundColor: "#70e91c", padding: "8px 14px" }}>{`{${profile.brandName}}`}</span>
          <span>{profile.location}</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 77, fontWeight: 700, letterSpacing: -4 }}>{profile.name}</div>
          <div style={{ fontSize: 34, marginTop: 6 }}>{profile.focus}</div>
        </div>
        <div style={{ display: "flex", width: 132, height: 9, backgroundColor: "#70e91c" }} />
      </div>
    </div>,
    size,
  );
}
