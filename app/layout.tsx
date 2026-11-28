import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { CartProvider } from "./_components/CartProvider";
import { NavigationProgress } from "./_components/NavigationProgress";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Expert Media Solutions",
    template: "%s | Expert Media Solutions",
  },
  description:
    "Expert Media Solutions — IT solutions, data, and automation services tailored for your business.",
  openGraph: {
    siteName: "Expert Media Solutions",
    title: "Expert Media Solutions",
    description:
      "IT solutions, data, and automation services tailored for your business.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Expert Media Solutions",
    description:
      "IT solutions, data, and automation services tailored for your business.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <CartProvider>
          <NavigationProgress />
          {children}
        </CartProvider>
      </body>
    </html>
  );
}
