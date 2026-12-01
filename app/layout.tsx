import type { Metadata } from "next";
import { Geist, Instrument_Serif, JetBrains_Mono, Press_Start_2P } from "next/font/google";
import { GoogleTagManager } from "@next/third-parties/google";
import Nav from "@/components/nav";
import Footer from "@/components/footer";
import "./globals.css";

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

const pressStart = Press_Start_2P({
  variable: "--font-press-start",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: {
    // Used by the homepage, which shares this route segment and so isn't
    // covered by `template`.
    default: "ecem.fyi | Data & Analytics Engineer",
    // Child segments set a bare title and get the suffix appended.
    template: "%s | ecem.fyi",
  },
  description:
    "Portfolio and interactive server-side tracking sandbox — data, analytics, and tag management projects and writing.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geist.variable} ${jetbrainsMono.variable} ${instrumentSerif.variable} ${pressStart.variable} h-full antialiased`}
    >
      <GoogleTagManager gtmId="GTM-T7PSRCZK" />
      <body className="min-h-full flex flex-col bg-background text-foreground">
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
      </body>
    </html>
  );
}
