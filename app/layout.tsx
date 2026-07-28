import type { Metadata, Viewport } from "next";
import "@fontsource/spectral/300.css";
import "@fontsource/spectral/400.css";
import "@fontsource/instrument-sans/400.css";
import "@fontsource/instrument-sans/500.css";
import "@fontsource/space-mono/400.css";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://thbdmtt.github.io/robe/"),
  title: "Robe — Atlas chromatique du vin",
  description:
    "Un atlas plein écran pour observer, comparer et nommer les couleurs du vin.",
  applicationName: "Robe",
  manifest: "/manifest.webmanifest",
  alternates: {
    canonical: "https://thbdmtt.github.io/robe/",
  },
  openGraph: {
    type: "website",
    locale: "fr_FR",
    url: "https://thbdmtt.github.io/robe/",
    siteName: "Robe",
    title: "Robe — Atlas chromatique du vin",
    description:
      "Un atlas plein écran pour observer, comparer et nommer les couleurs du vin.",
    images: [
      {
        url: "https://thbdmtt.github.io/robe/og.png",
        width: 1200,
        height: 630,
        alt: "Robe, atlas chromatique du vin",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Robe — Atlas chromatique du vin",
    description:
      "Un atlas plein écran pour observer, comparer et nommer les couleurs du vin.",
    images: ["https://thbdmtt.github.io/robe/og.png"],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Robe",
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: "/favicon.png", sizes: "32x32", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: [{ url: "/favicon.png", sizes: "32x32", type: "image/png" }],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#08100e",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
