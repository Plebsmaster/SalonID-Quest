"use client"

import type React from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useRouter, useSearchParams } from "next/navigation"
import { useState, useEffect, Suspense } from "react"

function ResetPasswordForm() {
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [isSessionReady, setIsSessionReady] = useState(false)
  const [isExchanging, setIsExchanging] = useState(true)
  const router = useRouter()
  const searchParams = useSearchParams()

  useEffect(() => {
    const exchangeCode = async () => {
      const supabase = createClient()
      const code = searchParams.get("code")
      
      if (code) {
        try {
          const { error } = await supabase.auth.exchangeCodeForSession(code)
          if (error) {
            setError("De reset link is verlopen of ongeldig. Vraag een nieuwe aan.")
            setIsExchanging(false)
            return
          }
          setIsSessionReady(true)
        } catch {
          setError("Er is iets misgegaan bij het verwerken van de link.")
        }
      } else {
        const { data: { session } } = await supabase.auth.getSession()
        if (session) {
          setIsSessionReady(true)
        } else {
          setError("Geen geldige reset link gevonden.")
        }
      }
      setIsExchanging(false)
    }

    exchangeCode()
  }, [searchParams])

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (password !== confirmPassword) {
      setError("Wachtwoorden komen niet overeen")
      return
    }

    if (password.length < 6) {
      setError("Wachtwoord moet minimaal 6 tekens zijn")
      return
    }

    const supabase = createClient()
    setIsLoading(true)

    try {
      const { error } = await supabase.auth.updateUser({ password })

      if (error) throw error

      setIsSuccess(true)
      setTimeout(() => {
        router.push("/admin/login")
      }, 2000)
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "Er is iets misgegaan")
    } finally {
      setIsLoading(false)
    }
  }

  if (isExchanging) {
    return (
      <div className="min-h-screen bg-stone-100 flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <Card className="bg-white border border-gray-200">
            <CardHeader>
              <CardTitle className="text-2xl text-black">Even geduld...</CardTitle>
              <CardDescription>Je reset link wordt geverifieerd</CardDescription>
            </CardHeader>
          </Card>
        </div>
      </div>
    )
  }

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-stone-100 flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <Card className="bg-white border border-gray-200">
            <CardHeader>
              <CardTitle className="text-2xl text-black">Wachtwoord gewijzigd</CardTitle>
              <CardDescription>Je wordt doorgestuurd naar de login pagina...</CardDescription>
            </CardHeader>
          </Card>
        </div>
      </div>
    )
  }

  if (!isSessionReady && error) {
    return (
      <div className="min-h-screen bg-stone-100 flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <Card className="bg-white border border-gray-200">
            <CardHeader>
              <CardTitle className="text-2xl text-black">Link ongeldig</CardTitle>
              <CardDescription className="text-red-500">{error}</CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                onClick={() => router.push("/admin/login")} 
                className="w-full bg-black text-white hover:bg-gray-800"
              >
                Terug naar login
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-stone-100 flex items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <div className="flex flex-col gap-6">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-black mb-2">SalonID Admin</h1>
            <p className="text-gray-600">Stel een nieuw wachtwoord in</p>
          </div>

          <Card className="bg-white border border-gray-200">
            <CardHeader>
              <CardTitle className="text-2xl text-black">Nieuw wachtwoord</CardTitle>
              <CardDescription>Voer je nieuwe wachtwoord in</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleResetPassword}>
                <div className="flex flex-col gap-6">
                  <div className="grid gap-2">
                    <Label htmlFor="password">Nieuw wachtwoord</Label>
                    <Input
                      id="password"
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="bg-stone-50 border-gray-300"
                      placeholder="Minimaal 6 tekens"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="confirmPassword">Bevestig wachtwoord</Label>
                    <Input
                      id="confirmPassword"
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="bg-stone-50 border-gray-300"
                    />
                  </div>
                  {error && <p className="text-sm text-red-500">{error}</p>}
                  <Button type="submit" className="w-full bg-black text-white hover:bg-gray-800" disabled={isLoading || !isSessionReady}>
                    {isLoading ? "Opslaan..." : "Wachtwoord opslaan"}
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

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-stone-100 flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <Card className="bg-white border border-gray-200">
            <CardHeader>
              <CardTitle className="text-2xl text-black">Laden...</CardTitle>
            </CardHeader>
          </Card>
        </div>
      </div>
    }>
      <ResetPasswordForm />
    </Suspense>
  )
}
