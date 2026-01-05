import type React from "react"
import type { Metadata, Viewport } from "next"
import dynamic from "next/dynamic"
import { Analytics } from "@vercel/analytics/next"
import { ErrorBoundary } from "@/components/ui/error-boundary"
import { ConnectionStatus } from "@/components/ui/connection-status"
import { Suspense } from "react"
import "./globals.css"

const ChatWidget = dynamic(
  () => import("@/chat-widget/components/ChatWidget").then(mod => mod.ChatWidget),
  { ssr: false }
)

// Debug overlay - only rendered in development
const GlobalDebugOverlay = dynamic(
  () => import("@/components/debug/GlobalDebugOverlay").then(mod => mod.GlobalDebugOverlay),
  { ssr: false }
)

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
}

export const metadata: Metadata = {
  title: "SalonID Design - Your dream, Your brand",
  description: "Create custom salon product designs with SalonID",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400&display=swap" rel="stylesheet" />
      </head>
      <body className="font-sans">
        <ErrorBoundary>
          <Suspense fallback={<div>Loading...</div>}>
            <ConnectionStatus />
            {children}
            <ChatWidget />
            {process.env.NODE_ENV === 'development' && <GlobalDebugOverlay />}
          </Suspense>
        </ErrorBoundary>
        <Analytics />
      </body>
    </html>
  )
}
