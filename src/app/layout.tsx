import "./globals.css";
import type React from "react"
import type { Metadata } from "next"
import { Instrument_Serif, Schibsted_Grotesk, JetBrains_Mono } from "next/font/google"
import { ThemeProvider } from "@arno/components/layout/ThemeProvider";
import { MotionProvider } from "@arno/components/layout/MotionProvider";
import MainNavigation from "@arno/components/layout/MainNavigation";
import { CommandMenuProvider } from "@arno/components/layout/CommandMenu";
import { ConsoleGreeting } from "@arno/components/layout/ConsoleGreeting";
import Footer from "@arno/components/layout/Footer";
import { PageTransition, pageFade } from "@arno/lib/animations";
import { siteData } from "@arno/assets/site";

// Display: headings, names, large figures
const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-instrument-serif",
})

// Body copy and interface text
const schibstedGrotesk = Schibsted_Grotesk({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-schibsted-grotesk",
})

// Metadata: labels, dates, indexes, tags
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
  variable: "--font-jetbrains-mono",
})

// Applies the saved theme before first paint, so the page does not flash
// the wrong theme while React hydrates. Keep the storage key in sync with ThemeProvider.
const themeScript = `(function(){try{var t=localStorage.getItem("app-theme")||"system";var d=t==="dark"||(t==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.add(d?"dark":"light")}catch(e){}})()`

const siteUrl = "https://arno-christie.duckdns.org"

// Structured data for search engines. The values come from siteData only.
// "<" is escaped so the JSON cannot close the script element.
const personJsonLd = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "Person",
  name: siteData.name,
  jobTitle: siteData.role,
  description: siteData.tagline,
  url: siteUrl,
  email: `mailto:${siteData.email}`,
  address: { "@type": "PostalAddress", addressLocality: siteData.location },
  alumniOf: { "@type": "CollegeOrUniversity", name: "North-West University" },
  sameAs: [siteData.links.github, siteData.links.linkedin],
}).replace(/</g, "\\u003c")

export function generateViewport() {
  return "width=device-width, initial-scale=1, maximum-scale=5";
}

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Arno Christie – Full-Stack Developer",
  description:
    "Junior full-stack developer at Converge Solutions, working with C#, ASP.NET Core, Angular and Next.js. BSc IT graduate (86.3%, with distinction) with hands-on NLP fine-tuning experience.",
  keywords: [
    "Arno Christie",
    "software developer",
    "AI developer",
    "full-stack developer",
    "C#",
    "ASP.NET Core",
    "Angular",
    "NLP",
    "HuggingFace",
    "Next.js",
    "React",
    "TypeScript",
    "Python",
    "Django",
    "South Africa",
    "portfolio",
  ],
  authors: [{ name: "Arno Christie", url: "https://github.com/TimeToTakeNotes" }],
  openGraph: {
    title: "Arno Christie – Full-Stack Developer",
    description:
      "Junior full-stack developer at Converge Solutions. C#, ASP.NET Core, Angular and Next.js, with hands-on NLP fine-tuning experience.",
    url: siteUrl,
    type: "website",
    locale: "en_ZA",
    images: [
      {
        url: "/arno-lookout.jpg",
        width: 1599,
        height: 1199,
        alt: "Arno Christie – Full-Stack Developer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Arno Christie – Full-Stack Developer",
    description:
      "Junior full-stack developer working with C#, ASP.NET Core, Angular and Next.js.",
    images: ["/arno-lookout.jpg"],
  },
  robots: { index: true, follow: true },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: personJsonLd }} />
      </head>
      <body
        className={`${instrumentSerif.variable} ${schibstedGrotesk.variable} ${jetbrainsMono.variable} font-sans antialiased`}
      >
        <ThemeProvider defaultTheme="system">
          <MotionProvider>
            <CommandMenuProvider>
              <MainNavigation />
              <main id="main" className="relative">
                <PageTransition variant={pageFade}>{children}</PageTransition>
              </main>
              <Footer />
              <ConsoleGreeting />
            </CommandMenuProvider>
          </MotionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
