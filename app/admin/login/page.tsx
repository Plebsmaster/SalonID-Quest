"use client"

import type React from "react"

import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useRouter, useSearchParams } from "next/navigation"
import { useState, useEffect, Suspense } from "react"

function AdminLoginContent() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isResetting, setIsResetting] = useState(false)
  const [resetMessage, setResetMessage] = useState<string | null>(null)
  const router = useRouter()
  const searchParams = useSearchParams()

  useEffect(() => {
    const handleCodeExchange = async () => {
      const code = searchParams.get('code')
      if (code) {
        const supabase = createClient()
        try {
          const { error } = await supabase.auth.exchangeCodeForSession(code)
          if (error) {
            console.log("[Login] Code exchange error:", error.message)
          }
          // Redirect to reset-password page (session is now established)
          window.location.href = '/admin/reset-password'
        } catch (err) {
          console.error("[Login] Code exchange failed:", err)
          window.location.href = '/admin/reset-password'
        }
      }
    }
    handleCodeExchange()
  }, [searchParams])

  const code = searchParams.get('code')
  if (code) {
    return (
      <div className="min-h-screen bg-stone-100 flex items-center justify-center p-6">
        <p className="text-gray-600">Wachtwoord reset wordt verwerkt...</p>
      </div>
    )
  }

  const handlePasswordReset = async () => {
    if (!email) {
      setError("Vul eerst je e-mailadres in")
      return
    }
    
    const supabase = createClient()
    setIsResetting(true)
    setError(null)
    setResetMessage(null)
    
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/admin/reset-password`,
      })
      
      if (error) throw error
      
      setResetMessage("Check je e-mail voor de wachtwoord reset link")
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "Er is iets misgegaan")
    } finally {
      setIsResetting(false)
    }
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    const supabase = createClient()
    setIsLoading(true)
    setError(null)
    setResetMessage(null)

    console.log("[v0] Admin login attempt for email:", email)

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        console.log("[v0] Admin login error:", error.message)
        throw error
      }

      console.log("[v0] Admin login successful, redirecting to dashboard")
      router.push("/admin/dashboard")
    } catch (error: unknown) {
      console.log("[v0] Admin login failed:", error)
      setError(error instanceof Error ? error.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-stone-100 flex items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <div className="flex flex-col gap-6">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-black mb-2">SalonID Admin</h1>
            <p className="text-gray-600">Access the admin dashboard</p>
          </div>

          <Card className="bg-white border border-gray-200">
            <CardHeader>
              <CardTitle className="text-2xl text-black">Admin Login</CardTitle>
              <CardDescription>Enter your admin credentials to access the dashboard</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleLogin}>
                <div className="flex flex-col gap-6">
                  <div className="grid gap-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="admin@salonid.com"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="bg-stone-50 border-gray-300"
                    />
                  </div>
                  <div className="grid gap-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="password">Password</Label>
                      <button
                        type="button"
                        onClick={handlePasswordReset}
                        disabled={isResetting}
                        className="text-sm text-purple-600 hover:text-purple-800 hover:underline disabled:opacity-50"
                      >
                        {isResetting ? "Verzenden..." : "Wachtwoord vergeten?"}
                      </button>
                    </div>
                    <Input
                      id="password"
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="bg-stone-50 border-gray-300"
                    />
                  </div>
                  {error && <p className="text-sm text-red-500">{error}</p>}
                  {resetMessage && <p className="text-sm text-green-600">{resetMessage}</p>}
                  <Button type="submit" className="w-full bg-black text-white hover:bg-gray-800" disabled={isLoading}>
                    {isLoading ? "Logging in..." : "Login to Admin"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-stone-100 flex items-center justify-center p-6">
        <p className="text-gray-600">Laden...</p>
      </div>
    }>
      <AdminLoginContent />
    </Suspense>
  )
}
