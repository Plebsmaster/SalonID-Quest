import type React from "react"
import type { Metadata } from "next"
import { Analytics } from "@vercel/analytics/next"
import { ErrorBoundary } from "@/components/ui/error-boundary"
import { ConnectionStatus } from "@/components/ui/connection-status"
import { GlobalDebugOverlay, GlobalDebugToggle } from "@/components/debug/GlobalDebugOverlay"
import { PreloadDebugToggle } from "@/components/debug/PreloadDebugToggle"
import { Suspense } from "react"
import "./globals.css"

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
          </Suspense>
        </ErrorBoundary>
        <Analytics />
      </body>
    </html>
  )
}
