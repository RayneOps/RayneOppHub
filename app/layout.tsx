import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Opportunity Hub",
  description: "Personal opportunity management dashboard",
};

export const viewport: Viewport = {
  themeColor: "#1e5c4a",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <meta name="color-scheme" content="light dark" />
      </head>
      <body className="min-h-screen bg-cream-100 dark:bg-ink-950 text-ink-900 dark:text-ink-100 antialiased">
        {children}
      </body>
    </html>
  );
}
