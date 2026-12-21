import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { Chat } from "@/components/Chat";
import { ConceptBar, Footer, Header } from "@/components/Chrome";
import { LangProvider } from "@/components/LangProvider";
import { site } from "@/data/site";
import "./globals.css";

const sans = localFont({ src: "../fonts/manrope.woff2", variable: "--font-sans", weight: "200 800", display: "swap" });
const display = localFont({ src: "../fonts/oxanium.woff2", variable: "--font-display", weight: "200 800", display: "swap" });

const url =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
const title = `${site.name} · Gaming hall & cafe 24 jam`;
const description = site.official
  ? "PC, PS4, PS5, ruang VIP, dan cafe yang buka 24 jam di Bandung. Cek harga, promo, menu, dan booking lewat WhatsApp."
  : "Proyek konsep website untuk gaming hall dan cafe 24 jam: harga, kalkulator paket, promo, menu, dan formulir booking WhatsApp. Nama dan data di dalamnya hanya contoh.";

export const metadata: Metadata = {
  metadataBase: new URL(url),
  title: { default: title, template: `%s · ${site.name}` },
  description,
  applicationName: site.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: site.name,
    title,
    description,
    url: "/",
    locale: "id_ID",
    alternateLocale: ["en_US"],
    images: [{ url: "/og.png", width: 1200, height: 630, alt: title }],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/og.png"] },
  // Selama masih demo, mesin pencari diminta tidak mengindeks.
  robots: site.official ? { index: true, follow: true } : { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#05070e", width: "device-width", initialScale: 1, colorScheme: "dark" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" data-light="cyan" className={`${sans.variable} ${display.variable}`}>
      <body>
        <LangProvider>
          <a className="skip" href="#main">
            Skip to content
          </a>
          <ConceptBar />
          <Header />
          <main id="main">{children}</main>
          <Footer />
          <Chat />
        </LangProvider>
      </body>
    </html>
  );
}
