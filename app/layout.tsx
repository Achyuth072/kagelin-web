import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { MotionProvider } from "@/components/MotionPrimitives";
import { SITE_URL } from "@/lib/site";
import { Analytics } from "@vercel/analytics/next";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  adjustFontFallback: true,
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

const TITLE = "Kagelin — Open-source, offline-first productivity app";
const DESCRIPTION =
  "One quiet place for your days, your habits, and your focus. Tasks, habits, a calendar, and a focus timer. Offline-first in any browser, no account required, open source (AGPL-3.0).";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  applicationName: "Kagelin",
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: "/kagelin-icon.png",
    apple: "/kagelin-icon.png",
  },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "Kagelin",
    title: TITLE,
    description: DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F8F7F4" },
    { media: "(prefers-color-scheme: dark)", color: "#1A1A1A" },
  ],
  width: "device-width",
  initialScale: 1,
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Kagelin",
  applicationCategory: "ProductivityApplication",
  operatingSystem:
    "Web, PWA (Desktop, Android, iOS), Docker (Linux/amd64, Linux/arm64)",
  softwareVersion: "1.60.2",
  license: "https://www.gnu.org/licenses/agpl-3.0.en.html",
  codeRepository: "https://github.com/Achyuth072/kagelin",
  description: DESCRIPTION,
  url: SITE_URL,
  featureList: [
    "Offline-first IndexedDB guest mode with no account required",
    "Client-side libsodium XChaCha20-Poly1305 end-to-end encrypted cloud sync",
    "Single-container Docker + node:sqlite self-hosting (~45-80 MB idle RAM)",
    "Loop Habit Tracker exponential score math, Rest Seasons & in-browser .db WASM import",
    "Calm daily workbench: soft Today Limit, 3-strike postponement prompt & 3-step Close the Day ritual",
    "15-minute drag-to-timeblock proportional calendar with Google, Outlook & two-way CalDAV sync",
    "Server-anchored Pomodoro focus timer with PiP and habit binding",
  ],
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
};
const jsonLdScript = JSON.stringify(jsonLd);

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdScript }}
        />
      </head>
      <body className={`${inter.variable} ${jetbrains.variable} antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <MotionProvider>{children}</MotionProvider>
          <Analytics />
        </ThemeProvider>
      </body>
    </html>
  );
}
