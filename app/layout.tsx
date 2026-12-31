import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Poppins } from "next/font/google";
import "./globals.css";
import { brandAssets, copy, icon, site } from "@/config/site";
import { event } from "@/event.config";
import { jsonLd, seo } from "@/config/seo";

/**
 * Every value below is derived from the active event config (event.config.ts).
 * Do not hardcode a business name, town or phone number in this file.
 */
// Display serif with true italics (headline accents) + light geometric sans for body copy.
// The CSS variable names stay as the template's so globals.css / tailwind need no change.
// preload: false — otherwise every weight (6 files, ~150 KB) is fetched at top priority ahead
// of the hero picture. Without it the browser fetches only the faces the screen actually uses,
// right after the CSS, and shows the size-matched fallback until they land (display: swap).
const fraunces = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
  preload: false,
  variable: "--font-fraunces",
});
const manrope = Poppins({ subsets: ["latin"], weight: ["300", "400", "500", "600"], display: "swap", preload: false, variable: "--font-manrope" });

/** "#540019" -> "84 0 25" for rgb(var(--espresso-rgb) / alpha). */
const hexChannels = (hex: string) => {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.replace(/./g, "$&$&") : h, 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
};

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: seo.title,
    template: seo.titleTemplate,
  },
  description: seo.description,
  applicationName: site.fullName,
  keywords: seo.keywords,
  authors: [{ name: site.fullName }],
  creator: site.fullName,
  publisher: site.fullName,
  category: seo.category,
  // Single English (India) page: canonical + hreflang en-IN, with x-default for everyone else.
  alternates: { canonical: "/", languages: { "en-IN": "/", "x-default": "/" } },
  formatDetection: { telephone: true, address: true, email: false },
  openGraph: {
    type: "website",
    locale: seo.locale,
    url: site.url,
    siteName: site.fullName,
    title: seo.title,
    description: seo.ogDescription,
    images: [{ url: brandAssets.ogImage, width: 1200, height: 630, alt: seo.title, type: "image/jpeg" }],
  },
  twitter: {
    card: "summary_large_image",
    title: seo.title,
    description: seo.ogDescription,
    images: [{ url: brandAssets.ogImage, alt: seo.title }],
  },
  icons: {
    icon: [
      { url: icon("favicon.ico"), sizes: "any" },
      { url: icon("favicon-16x16.png"), type: "image/png", sizes: "16x16" },
      { url: icon("favicon-32x32.png"), type: "image/png", sizes: "32x32" },
      { url: icon("icon.svg"), type: "image/svg+xml" },
      { url: icon("android-chrome-192x192.png"), type: "image/png", sizes: "192x192" },
      { url: icon("android-chrome-512x512.png"), type: "image/png", sizes: "512x512" },
    ],
    shortcut: [icon("favicon.ico")],
    apple: [{ url: icon("apple-touch-icon.png"), sizes: "180x180" }],
  },
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: `${site.name} ${site.kicker}`,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  // Search Console / Bing HTML-tag codes: env var or events/active.json `seo` (config/seo.ts).
  verification:
    seo.googleVerification || seo.bingVerification
      ? {
          google: seo.googleVerification,
          other: seo.bingVerification ? { "msvalidate.01": seo.bingVerification } : undefined,
        }
      : undefined,
  // Local-search hints: state, town and map position.
  other: {
    ...(event.location.region === "Kerala" ? { "geo.region": "IN-KL" } : {}),
    "geo.placename": event.location.city,
    ...(event.location.geo
      ? {
          "geo.position": `${event.location.geo.lat};${event.location.geo.lng}`,
          ICBM: `${event.location.geo.lat}, ${event.location.geo.lng}`,
        }
      : {}),
  },
};

export const viewport: Viewport = {
  themeColor: copy.theme.themeColor,
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // Optional per-event brand colours (config/event-schema.ts `theme`). Falls back to the
  // template's default gold palette (declared in app/globals.css :root) when unset.
  const themeStyle = event.theme
    ? ({
        "--saffron": event.theme.primary,
        "--saffron-2": event.theme.accent,
        ...(event.theme.dark ? { "--espresso": event.theme.dark, "--espresso-rgb": hexChannels(event.theme.dark) } : {}),
      } as React.CSSProperties)
    : undefined;

  return (
    <html lang={seo.lang} className={`${fraunces.variable} ${manrope.variable}`} suppressHydrationWarning>
      <head>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      {/* The public site's chrome (loader, header, smooth scroll) lives in app/(site)/layout.tsx, so /admin stays plain. */}
      <body style={themeStyle}>{children}</body>
    </html>
  );
}
