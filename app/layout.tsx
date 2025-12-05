import type React from "react"
import type { Metadata, Viewport } from "next"
import dynamic from "next/dynamic"
import { Analytics } from "@vercel/analytics/next"
import { ErrorBoundary } from "@/components/ui/error-boundary"
import { ConnectionStatus } from "@/components/ui/connection-status"
import { GlobalDebugOverlay, GlobalDebugToggle } from "@/components/debug/GlobalDebugOverlay"
import { PreloadDebugToggle } from "@/components/debug/PreloadDebugToggle"
import { Suspense } from "react"
import "./globals.css"

const ChatWidget = dynamic(
  () => import("@/chat-widget/components/ChatWidget").then(mod => mod.ChatWidget),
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
      <body className="font-sans">
        <ErrorBoundary>
          <Suspense fallback={<div>Loading...</div>}>
            <ConnectionStatus />
            {children}
            <PreloadDebugToggle />
            <div className="hidden md:block">
              <GlobalDebugOverlay />
              <GlobalDebugToggle />
            </div>
            <ChatWidget />
          </Suspense>
        </ErrorBoundary>
        <Analytics />
      </body>
    </html>
  )
}
