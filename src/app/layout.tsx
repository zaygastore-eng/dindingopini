import type { Metadata } from "next";
import {
  Playfair_Display,
  Oswald,
  Inter,
  UnifrakturMaguntia,
} from "next/font/google";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

const oswald = Oswald({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-oswald",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const blackletter = UnifrakturMaguntia({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-blackletter",
  display: "swap",
});

const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Dinding Opini Kastrat — Indonesia 2026 | 12 Bulan. 12 Tanda Tanya.",
  description:
    "Arsip dokumenter interaktif monokrom dan dinding opini tentang 12 peristiwa besar Indonesia sepanjang 2026.",
  openGraph: {
    title: "DINDING OPINI KASTRAT — INDONESIA 2026",
    description:
      "12 BULAN. 12 TANDA TANYA. Jelajahi linimasa interaktif 2026 dan tuliskan opini Anda secara bebas.",
    url: "/",
    type: "website",
    locale: "id_ID",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Dinding Opini Kastrat — Indonesia 2026",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "DINDING OPINI KASTRAT — INDONESIA 2026",
    description:
      "12 BULAN. 12 TANDA TANYA. Jelajahi linimasa interaktif 2026 dan tuliskan opini Anda secara bebas.",
    images: ["/og-image.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${playfair.variable} ${oswald.variable} ${inter.variable} ${blackletter.variable}`}
    >
      <body className="min-h-screen bg-[#0A0A0A] text-white antialiased selection:bg-white selection:text-black">
        {children}
      </body>
    </html>
  );
}
