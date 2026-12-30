import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const instrumentSerif = localFont({
  variable: "--font-instrument-serif",
  src: [
    {
      path: "../public/landing-pages/meng-to-sketchbook/fonts/instrument-serif-400.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../public/landing-pages/meng-to-sketchbook/fonts/instrument-serif-400-italic.woff2",
      weight: "400",
      style: "italic",
    },
  ],
  display: "swap",
});

const newsreader = localFont({
  variable: "--font-newsreader",
  src: [
    {
      path: "../public/landing-pages/meng-to-sketchbook/fonts/newsreader-variable.woff2",
      weight: "200 600",
      style: "normal",
    },
    {
      path: "../public/landing-pages/meng-to-sketchbook/fonts/newsreader-variable-italic.woff2",
      weight: "200 600",
      style: "italic",
    },
  ],
  display: "swap",
});

function getSiteUrl(): URL {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : "http://localhost:3000");

  return new URL(raw.startsWith("http") ? raw : `https://${raw}`);
}

const SITE_TITLE = "Undangan Halal Bi Halal 1448 H — Kel. Besar Hj. Siti Rokayah";
const SITE_DESCRIPTION =
  "Assalaamu'alaikum warahmatullaahi wabarakaatuh. Mengundang Saudara kami Kel. Besar Hj. Siti Rokayah — Sabtu, 27 Maret 2027 (10.00 WIB - Selesai) di Wajan Sunda Resto, Jakarta Selatan.";

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "/",
    siteName: "Halal Bi Halal Kel. Besar Hj. Siti Rokayah",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${instrumentSerif.variable} ${newsreader.variable} h-full antialiased`}
    >
      <body className="min-h-full h-full overflow-hidden">{children}</body>
    </html>
  );
}
