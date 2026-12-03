import type { Metadata } from "next";
import { Caveat, DM_Sans, Fraunces, Newsreader, Oswald, Press_Start_2P } from "next/font/google";
import { GoogleTagManager } from "@next/third-parties/google";
import { Analytics } from "@vercel/analytics/next";
import Nav from "@/components/nav";
import Footer from "@/components/footer";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

const newsreader = Newsreader({
  variable: "--font-editorial",
  subsets: ["latin", "latin-ext"],
  style: ["normal", "italic"],
  display: "swap",
});

const fraunces = Fraunces({
  variable: "--font-fraunces-face",
  subsets: ["latin", "latin-ext"],
  style: ["normal", "italic"],
  display: "swap",
});

const oswald = Oswald({
  variable: "--font-oswald",
  subsets: ["latin", "latin-ext"],
  weight: ["500", "600"],
  display: "swap",
});

const caveat = Caveat({
  variable: "--font-note",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

const pressStart = Press_Start_2P({
  variable: "--font-press-start",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    // Used by the homepage, which shares this route segment and so isn't
    // covered by `template`.
    default: "Ecem Uğurlu | ecem.fyi",
    // Child segments set a bare title and get the suffix appended.
    template: "%s | ecem.fyi",
  },
  description:
    "Portfolio and interactive server-side tracking sandbox — data, analytics, and tag management projects and writing.",
  authors: [{ name: "Ecem Uğurlu", url: "https://ecem.fyi" }],
  openGraph: {
    siteName: "ecem.fyi",
    title: "Ecem Uğurlu",
    description:
      "Portfolio and interactive server-side tracking sandbox — data, analytics, and tag management projects and writing.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${dmSans.variable} ${newsreader.variable} ${fraunces.variable} ${oswald.variable} ${pressStart.variable} ${caveat.variable} h-full antialiased`}
    >
      <GoogleTagManager gtmId="GTM-T7PSRCZK" />
      <body className="min-h-full flex flex-col bg-paper text-ink-soft">
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-T7PSRCZK"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        <a className="site-skip" href="#main-content">Skip to content</a>
        <Nav />
        <main id="main-content" className="flex-1">{children}</main>
        <Footer />
        <Analytics />
      </body>
    </html>
  );
}
