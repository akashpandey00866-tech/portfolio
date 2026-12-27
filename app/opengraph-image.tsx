import { ImageResponse } from "next/og";

import { siteConfig } from "@/data/portfolio";

export const alt = "NEXORA UNIVERSE — Explore My Universe of Innovation.";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          position: "relative",
          display: "flex",
          width: "100%",
          height: "100%",
          overflow: "hidden",
          background:
            "radial-gradient(circle at 78% 28%, rgba(74, 153, 255, 0.38), transparent 48%), radial-gradient(circle at 16% 82%, rgba(139, 92, 246, 0.34), transparent 46%), linear-gradient(135deg, #050812 0%, #060815 55%, #04050b 100%)",
          color: "#eef2ff",
          fontFamily: "Arial, Helvetica, sans-serif",
        }}
      >
        {/* grid lines */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            backgroundImage:
              "linear-gradient(rgba(148,163,255,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,255,0.07) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
          }}
        />

        {/* orbit artwork */}
        <div
          style={{
            position: "absolute",
            top: 95,
            right: 70,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 430,
            height: 430,
            borderRadius: 9999,
            border: "1px solid rgba(160, 180, 255, 0.18)",
            background:
              "radial-gradient(circle at 42% 34%, rgba(99, 230, 255, 0.42) 0%, rgba(124, 92, 255, 0.3) 36%, rgba(8, 12, 28, 0.5) 66%, rgba(8, 12, 28, 0.1) 100%)",
          }}
        >
          <div
            style={{
              position: "absolute",
              display: "flex",
              width: 350,
              height: 350,
              borderRadius: 9999,
              border: "2px solid rgba(99, 230, 255, 0.35)",
            }}
          />
          <div
            style={{
              position: "absolute",
              display: "flex",
              width: 270,
              height: 100,
              borderRadius: 9999,
              border: "2px solid rgba(255, 200, 107, 0.75)",
              transform: "rotate(-24deg)",
            }}
          />
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 148,
              height: 148,
              borderRadius: 9999,
              background:
                "radial-gradient(circle at 34% 28%, #ffffff 0%, #8eeeff 22%, #7c5cff 58%, #221457 100%)",
            }}
          />
          <div
            style={{
              position: "absolute",
              top: 84,
              right: 38,
              display: "flex",
              width: 26,
              height: 26,
              borderRadius: 9999,
              background: "#63e6ff",
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: 72,
              left: 44,
              display: "flex",
              width: 20,
              height: 20,
              borderRadius: 9999,
              background: "#ffc86b",
            }}
          />
          <div
            style={{
              position: "absolute",
              top: 176,
              left: 22,
              display: "flex",
              width: 14,
              height: 14,
              borderRadius: 9999,
              background: "#ff8fd0",
            }}
          />
        </div>

        {/* copy */}
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            height: "100%",
            paddingLeft: 76,
            paddingRight: 40,
            width: 760,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              fontSize: 20,
              letterSpacing: 6,
              color: "#63e6ff",
              textTransform: "uppercase",
            }}
          >
            <div
              style={{
                display: "flex",
                width: 44,
                height: 3,
                background: "#63e6ff",
              }}
            />
            Interactive 3D Portfolio
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              marginTop: 30,
              fontSize: 112,
              fontWeight: 700,
              lineHeight: 0.9,
              letterSpacing: -4,
            }}
          >
            <div style={{ display: "flex", color: "#f5f8ff" }}>NEXORA</div>
            <div style={{ display: "flex", color: "#8eeeff" }}>UNIVERSE</div>
          </div>

          <div
            style={{
              display: "flex",
              marginTop: 30,
              fontSize: 34,
              lineHeight: 1.2,
              color: "rgba(238, 242, 255, 0.86)",
              letterSpacing: -0.5,
            }}
          >
            Explore My Universe of Innovation.
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 18,
              marginTop: 34,
              fontSize: 22,
              color: "rgba(154, 165, 199, 0.95)",
            }}
          >
            <div style={{ display: "flex", color: "#eef2ff" }}>
              {siteConfig.name}
            </div>
            <div
              style={{
                display: "flex",
                width: 6,
                height: 6,
                borderRadius: 9999,
                background: "#ffc86b",
              }}
            />
            <div style={{ display: "flex" }}>
              Full-stack engineer &amp; creative technologist
            </div>
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            left: 76,
            bottom: 42,
            display: "flex",
            fontSize: 18,
            letterSpacing: 4,
            color: "rgba(154, 165, 199, 0.65)",
          }}
        >
          NEXT.JS · REACT THREE FIBER · GLSL
        </div>

        <div
          style={{
            position: "absolute",
            right: 70,
            bottom: 42,
            display: "flex",
            alignItems: "center",
            gap: 10,
            fontSize: 18,
            letterSpacing: 3,
            color: "rgba(111, 240, 196, 0.9)",
          }}
        >
          <div
            style={{
              display: "flex",
              width: 10,
              height: 10,
              borderRadius: 9999,
              background: "#5ff0c2",
            }}
          />
          OPEN FOR SELECT MISSIONS
        </div>
      </div>
    ),
    {
      ...size,
    },
  );
}
