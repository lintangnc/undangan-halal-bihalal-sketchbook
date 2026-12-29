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

export const metadata: Metadata = {
  title: "Undangan Halal BiHalal",
  description:
    "Undangan Halal Bi Halal",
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
