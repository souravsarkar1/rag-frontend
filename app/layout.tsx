import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ReduxProvider } from "@/store/provider";
import { AuthProvider } from "@/providers/AuthProvider";
import { Toaster } from "sonner";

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
    default: "ViralLens - Chat With Your Documents",
    template: "%s | ViralLens",
  },
  description: "AI-powered document intelligence. Upload PDFs, ask questions, get instant answers with citations.",
  keywords: ["document AI", "PDF chat", "document intelligence", "RAG", "AI assistant"],
  authors: [{ name: "ViralLens" }],
  creator: "ViralLens",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://virallens.ai",
    siteName: "ViralLens",
    title: "ViralLens - Chat With Your Documents",
    description: "AI-powered document intelligence. Upload PDFs, ask questions, get instant answers with citations.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "ViralLens" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "ViralLens - Chat With Your Documents",
    description: "AI-powered document intelligence. Upload PDFs, ask questions, get instant answers with citations.",
    images: ["/og-image.png"],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="min-h-full flex flex-col bg-white text-gray-900">
        <ReduxProvider>
          <AuthProvider>{children}</AuthProvider>
          <Toaster position="top-right" />
        </ReduxProvider>
      </body>
    </html>
  );
}