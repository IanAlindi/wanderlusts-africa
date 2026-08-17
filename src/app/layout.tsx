import type { Metadata } from "next";
import { DM_Sans, Cardo, Antic_Didone } from "next/font/google";
import AmbientLayer from "@/components/AmbientLayer";
import AmbientSound from "@/components/AmbientSound";
import Cursor from "@/components/Cursor";
import Grain from "@/components/Grain";
import ScrollProgress from "@/components/ScrollProgress";
import SmoothScroll from "@/components/SmoothScroll";
import { SITE_URL } from "@/lib/site";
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

const TITLE = "The African Wanderlusts — Unforgettable Travel Moments";
const DESCRIPTION =
  "Personalised journeys, thoughtfully designed for travellers who want depth, beauty and meaning.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    siteName: "The African Wanderlusts",
    title: TITLE,
    description: DESCRIPTION,
    url: "/",
    locale: "en_GB",
    images: [
      {
        url: "/images/og.jpg",
        width: 1200,
        height: 630,
        alt: "A private jet over snow-capped peaks and glacial lakes, captioned Unforgettable Travel Moments by The African Wanderlusts",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/images/og.jpg"],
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
      className={`${dmSans.variable} ${cardo.variable} ${anticDidone.variable} antialiased`}
    >
      <body className="bg-[#faf8f4] text-[#1a1a1a]">
        <SmoothScroll />
        <ScrollProgress />
        <AmbientLayer />
        <AmbientSound />
        <Cursor />
        <Grain />
        {children}
      </body>
    </html>
  );
}
