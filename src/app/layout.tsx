import type { Metadata } from "next";
import { Geist, Geist_Mono, Noto_Sans_Devanagari } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Providers } from "@/components/providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const notoDevanagari = Noto_Sans_Devanagari({
  variable: "--font-noto-devanagari",
  subsets: ["devanagari", "latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "VayuPulse AI वायुपल्स - Urban Air Quality Assistant",
  description:
    "वायुपल्स AI: सर्दियों की धुंध से परिवारों और समुदायों को बचाने वाला द्विभाषी सहायक - लाइव AQI, दिनचर्या, घर की हवा और प्रभाव कैलकुलेटर। VayuPulse AI: live CPCB AQI, city comparison, activity planner, low-emission routines, indoor air hacks and impact calculators for Indian families dealing with winter smog.",
  keywords: [
    "VayuPulse AI",
    "वायुपल्स",
    "AQI",
    "air quality",
    "winter smog",
    "CPCB",
    "GRAP",
    "PM2.5",
    "Delhi air",
    "India pollution",
  ],
  authors: [{ name: "VayuPulse AI" }],
  openGraph: {
    title: "VayuPulse AI वायुपल्स - Urban Air Quality Assistant",
    description:
      "Bilingual (Hindi + English) assistant for surviving winter smog: live CPCB AQI, routines, indoor air hacks, impact lab and community actions.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="hi" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${notoDevanagari.variable} antialiased bg-background text-foreground`}
      >
        <Providers>
          {children}
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
