import { ImageResponse } from "next/og"
import { getPublicSiteHero, type PublicSiteData } from "@/lib/public-site"

export const publicSiteShareImageSize = { width: 1200, height: 630 }

export function renderPublicSiteShareImage(site: PublicSiteData): ImageResponse {
  const { name, headline } = getPublicSiteHero(site)

  return new ImageResponse(
    (
      <div
        style={{
          alignItems: "center",
          background: "#f7f8f2",
          color: "#173f35",
          display: "flex",
          height: "100%",
          justifyContent: "center",
          padding: "64px",
          position: "relative",
          width: "100%",
        }}
      >
        <div
          style={{
            background: "#d8ff8d",
            borderRadius: "999px",
            display: "flex",
            height: "360px",
            left: "-120px",
            position: "absolute",
            top: "-150px",
            width: "360px",
          }}
        />
        <div
          style={{
            background: "white",
            border: "2px solid #dce5dc",
            borderRadius: "36px",
            display: "flex",
            flexDirection: "column",
            height: "100%",
            justifyContent: "center",
            padding: "72px",
            width: "100%",
          }}
        >
          <div style={{ color: "#6b8f3d", display: "flex", fontSize: 26, fontWeight: 700 }}>
            GetPersonalBrand
          </div>
          <div
            style={{
              display: "flex",
              fontSize: name.length > 30 ? 64 : 80,
              fontWeight: 800,
              letterSpacing: "-0.04em",
              lineHeight: 1.05,
              marginTop: "36px",
            }}
          >
            {name}
          </div>
          <div
            style={{
              color: "#62766d",
              display: "flex",
              fontSize: 36,
              lineHeight: 1.3,
              marginTop: "24px",
            }}
          >
            {headline || "Links, story, and selected work in one place."}
          </div>
        </div>
      </div>
    ),
    publicSiteShareImageSize,
  )
}
