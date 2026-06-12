import type { Metadata } from "next";
import { DM_Sans, Cardo, Antic_Didone, Caveat } from "next/font/google";
import AmbientLayer from "@/components/AmbientLayer";
import AmbientSound from "@/components/AmbientSound";
import Cursor from "@/components/Cursor";
import ScrollProgress from "@/components/ScrollProgress";
import SmoothScroll from "@/components/SmoothScroll";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const cardo = Cardo({
  variable: "--font-cardo",
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
});

const anticDidone = Antic_Didone({
  variable: "--font-antic-didone",
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
});

const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Wanderlusts Africa — Unforgettable Travel Moments",
  description:
    "Private African journeys, thoughtfully designed for travellers who want depth, beauty and meaning.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${dmSans.variable} ${cardo.variable} ${anticDidone.variable} ${caveat.variable} antialiased`}
    >
      <body className="bg-[#faf8f4] text-[#1a1a1a]">
        <SmoothScroll />
        <ScrollProgress />
        <AmbientLayer />
        <AmbientSound />
        <Cursor />
        {children}
      </body>
    </html>
  );
}
