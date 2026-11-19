import type { Metadata } from "next";
import { Inter, Rubik } from "next/font/google";
import localFont from "next/font/local";
import { GoogleAnalytics } from "@/components/GoogleAnalytics";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SITE_NAME } from "@/lib/site";
import "./globals.css";

// Body: Inter SemiBold (Figma). Inter has no Hebrew glyphs, so Rubik covers them.
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", weight: "600", display: "swap" });
const rubik = Rubik({ subsets: ["hebrew", "latin"], variable: "--font-rubik", weight: "600", display: "swap" });
const rubikDirt = localFont({
  src: "./fonts/RubikDirt-Regular.ttf",
  variable: "--font-rubik-dirt",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${SITE_NAME} — מדד בגרות הייטק`,
  description: "מדד בגרות הייטק: נתוני זכאות לבגרות ברמה מוגברת במתמטיקה ובמקצועות ההייטק לפי רשויות מקומיות.",
  // Staging stays out of search engines until ALLOW_INDEXING=true is set on the real deployment.
  robots: process.env.ALLOW_INDEXING === "true" ? undefined : { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="he" dir="rtl" className={`${inter.variable} ${rubik.variable} ${rubikDirt.variable}`}>
      <body className="min-h-screen bg-white antialiased">
        <Header />
        <main>{children}</main>
        <Footer />
        <GoogleAnalytics />
      </body>
    </html>
  );
}
