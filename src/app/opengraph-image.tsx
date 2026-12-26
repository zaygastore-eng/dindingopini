import { ImageResponse } from "next/og";

export const runtime = "edge";

export const alt =
  "Dinding Opini Kastrat — Indonesia 2026 | 12 Bulan. 12 Tanda Tanya.";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

const MONTHS = [
  "JAN",
  "FEB",
  "MAR",
  "APR",
  "MEI",
  "JUN",
  "JUL",
  "AGU",
  "SEP",
  "OKT",
  "NOV",
  "DES",
];

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0A0A0A",
          color: "#FFFFFF",
          padding: "56px 64px",
          border: "12px solid #1A1A1A",
          fontFamily: "Georgia, serif",
        }}
      >
        {/* Top Masthead Strip */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "2px solid rgba(255,255,255,0.22)",
            paddingBottom: "20px",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: "20px",
              letterSpacing: "0.24em",
              textTransform: "uppercase",
              color: "#A3A3A3",
              fontFamily: "sans-serif",
            }}
          >
            ARSIP DOKUMENTER INTERAKTIF • REPUBLIK INDONESIA
          </div>
          <div
            style={{
              display: "flex",
              backgroundColor: "#FFFFFF",
              color: "#0A0A0A",
              fontSize: "18px",
              fontWeight: 700,
              padding: "6px 16px",
              letterSpacing: "0.18em",
              fontFamily: "sans-serif",
            }}
          >
            2026
          </div>
        </div>

        {/* Center Editorial Headline */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "18px",
            marginTop: "10px",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: "24px",
              letterSpacing: "0.26em",
              textTransform: "uppercase",
              color: "#D4D4D4",
              fontFamily: "sans-serif",
            }}
          >
            12 BULAN. 12 TANDA TANYA.
          </div>

          <div
            style={{
              display: "flex",
              fontSize: "84px",
              fontWeight: 700,
              lineHeight: 1.04,
              letterSpacing: "-0.02em",
              color: "#FFFFFF",
            }}
          >
            Dinding Opini Kastrat
          </div>

          <div
            style={{
              display: "flex",
              fontSize: "30px",
              fontStyle: "italic",
              color: "#B5B5B5",
              lineHeight: 1.35,
            }}
          >
            &ldquo;Setelah melihat perjalanan Indonesia sepanjang 2026,
            bagaimana pendapat Anda?&rdquo;
          </div>
        </div>

        {/* Bottom 12-Month Timeline Strip */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "14px",
            borderTop: "2px solid rgba(255,255,255,0.22)",
            paddingTop: "20px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              width: "100%",
            }}
          >
            {MONTHS.map((m, idx) => (
              <div
                key={m}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "8px 14px",
                  fontSize: "16px",
                  fontWeight: 700,
                  letterSpacing: "0.14em",
                  fontFamily: "sans-serif",
                  backgroundColor: idx === 0 ? "#FFFFFF" : "#161616",
                  color: idx === 0 ? "#0A0A0A" : "#A3A3A3",
                  border: "1px solid rgba(255,255,255,0.2)",
                }}
              >
                {m}
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
