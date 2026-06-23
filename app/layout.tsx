import type React from "react"
import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { AnalyticsTracker } from "@/components/analytics-tracker"
import "./globals.css"

const _geist = Geist({ subsets: ["latin"] })
const _geistMono = Geist_Mono({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "HobbyVids - Share Your Passion",
  description: "A community platform for sharing pictures, videos, and connecting with like-minded hobbyists",
  metadataBase: new URL("https://hobbyvids.com"),
  keywords: ["videos", "pictures", "hobbies", "community", "sharing", "galleries"],
  authors: [{ name: "HobbyVids" }],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://hobbyvids.com",
    siteName: "HobbyVids",
    title: "HobbyVids - Share Your Passion",
    description: "A community platform for sharing pictures, videos, and connecting with like-minded hobbyists",
  },
  twitter: {
    card: "summary_large_image",
    site: "@hobbyvids",
    creator: "@hobbyvids",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  generator: "v0.app",
  icons: {
    icon: [
      {
        url: "/icon-light-32x32.png",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/icon-dark-32x32.png",
        media: "(prefers-color-scheme: dark)",
      },
      {
        url: "/icon.svg",
        type: "image/svg+xml",
      },
    ],
    apple: "/apple-icon.png",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`font-sans antialiased`}>
        <AnalyticsTracker />
        {children}
        <Analytics />
      </body>
    </html>
  )
}
