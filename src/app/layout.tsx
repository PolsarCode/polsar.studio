import type { Metadata } from "next";
import { Fraunces, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeScript } from "@/components/theme-script";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

const description = "Polsar Studio is an AI product studio. We design, build and run AI products, agents and automations that hold up in production.";

export const metadata: Metadata = {
  metadataBase: new URL("https://polsar.studio"),
  title: "Polsar Studio",
  description,
  openGraph: {
    type: "website",
    siteName: "Polsar Studio",
    title: "Polsar Studio",
    description,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "Polsar Studio",
    description,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${fraunces.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <ThemeScript />
        {children}
      </body>
    </html>
  );
}
