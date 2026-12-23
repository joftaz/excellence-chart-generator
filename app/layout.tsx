import type { Metadata } from "next";
import { Fredoka } from "next/font/google";
import localFont from "next/font/local";
import { GoogleAnalytics } from "@/components/GoogleAnalytics";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SITE_NAME } from "@/lib/site";
import "./globals.css";

// Body and sub-headings: Fredoka (Google Fonts, has Hebrew glyphs) per the designer's 22.11 note.
const fredoka = Fredoka({ subsets: ["hebrew", "latin"], variable: "--font-fredoka", weight: ["400", "500", "600"], display: "swap" });
const rubikDirt = localFont({
  src: "./fonts/RubikDirt-Regular.ttf",
  variable: "--font-rubik-dirt",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${SITE_NAME} - מדד בגרות הייטק`,
  description: "מדד בגרות הייטק: נתוני זכאות לבגרות ברמה מוגברת במתמטיקה ובמקצועות ההייטק לפי רשויות מקומיות.",
  // Staging stays out of search engines until ALLOW_INDEXING=true is set on the real deployment.
  robots: process.env.ALLOW_INDEXING === "true" ? undefined : { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="he" dir="rtl" className={`${fredoka.variable} ${rubikDirt.variable}`}>
      <body className="flex min-h-screen flex-col bg-white antialiased">
        <Header />
        {/* flex-1: on a tall screen the footer stays at the bottom, without a white strip under it */}
        <main className="flex-1">{children}</main>
        <Footer />
        <GoogleAnalytics />
      </body>
    </html>
  );
}
