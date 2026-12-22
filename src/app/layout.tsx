import type { Metadata } from "next";
import { Instrument_Serif, Inter, Plus_Jakarta_Sans } from "next/font/google";
import { LenisProvider } from "@/components/motion/LenisProvider";
import { RouteTransition } from "@/components/motion/RouteTransition";
import { CursorFollower } from "@/components/ui/CursorFollower";
import "./globals.css";

const displaySerif = Instrument_Serif({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-display-serif",
  display: "swap",
});

const layGroteskAlt = Plus_Jakarta_Sans({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
  variable: "--font-grotesk",
  display: "swap",
});

const inter = Inter({
  weight: ["400", "500"],
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Aura Nest — Boutique Apartments in Mumbai, India",
  description:
    "Between quiet minimalism and warm coziness. Nine curated boutique apartments, lofts, and garden stays in the heritage heart of Mumbai.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${displaySerif.variable} ${layGroteskAlt.variable} ${inter.variable}`}
    >
      <body className="min-h-screen bg-[#0E1201] text-[#FFF0CA] antialiased selection:bg-[#BC6F45] selection:text-[#FFF0CA]">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <CursorFollower />
        <LenisProvider>
          <RouteTransition>{children}</RouteTransition>
        </LenisProvider>
      </body>
    </html>
  );
}
