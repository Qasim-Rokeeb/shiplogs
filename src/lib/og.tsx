import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

const mono = "monospace";
const sans = "sans-serif";

export function renderShipLogsOg() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          backgroundColor: "#121212",
          backgroundImage:
            "radial-gradient(circle at 1px 1px, #2a2a2a 1px, transparent 0)",
          backgroundSize: "28px 28px",
          color: "#EDEDED",
          fontFamily: sans,
          position: "relative",
        }}
      >
        {/* subtle green glow */}
        <div
          style={{
            position: "absolute",
            top: -180,
            right: -120,
            width: 520,
            height: 520,
            borderRadius: 9999,
            backgroundColor: "rgba(62, 207, 142, 0.12)",
            filter: "blur(10px)",
          }}
        />

        {/* brand row */}
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 64,
              height: 64,
              borderRadius: 16,
              backgroundColor: "rgba(62, 207, 142, 0.15)",
              color: "#3ECF8E",
              fontSize: 26,
              fontWeight: 700,
              fontFamily: mono,
              letterSpacing: -1,
            }}
          >
            SL
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 30, fontWeight: 700, letterSpacing: -1 }}>
              Ship<span style={{ color: "#3ECF8E" }}>Logs</span>
            </div>
            <div
              style={{
                display: "flex",
                fontSize: 13,
                letterSpacing: 4,
                color: "#8B8B8B",
                fontFamily: mono,
              }}
            >
              30-DAY BUILDER COHORTS
            </div>
          </div>
        </div>

        {/* headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              fontSize: 68,
              fontWeight: 700,
              lineHeight: 1.05,
              letterSpacing: -2,
              maxWidth: 1020,
            }}
          >
            Turn tutorial watchers into{" "}
            <span style={{ color: "#3ECF8E" }}>shipped builders</span> in 30 days.
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {["NEXT.JS", "SUPABASE", "RLS", "REALTIME"].map((tag) => (
              <div
                key={tag}
                style={{
                  display: "flex",
                  padding: "8px 14px",
                  border: "1px solid #2E2E2E",
                  borderRadius: 8,
                  backgroundColor: "#1C1C1C",
                  color: "#A0A0A0",
                  fontFamily: mono,
                  fontSize: 16,
                  letterSpacing: 1,
                }}
              >
                {tag}
              </div>
            ))}
          </div>
        </div>

        {/* footer */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid #2E2E2E",
            paddingTop: 24,
            fontSize: 20,
            color: "#8B8B8B",
          }}
        >
          <div style={{ display: "flex" }}>
            Public ship logs · Cohort leaderboards · Day 07/30 streaks
          </div>
          <div style={{ display: "flex", color: "#3ECF8E", fontFamily: mono, fontSize: 18 }}>
            shiplogs · open source
          </div>
        </div>
      </div>
    ),
    { ...OG_SIZE }
  );
}
