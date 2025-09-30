"use client"

import { useState, useEffect, useMemo } from "react"
import { SlideContainer } from "@/components/ui/slide-container"
import { getTypographyClasses } from "@/lib/typography"
import { Info, Globe, AlertTriangle, CheckCircle, Link, Instagram } from "lucide-react"
import type { StepProps } from "@/lib/form/steps"

// --- URL Normalization & Validation ---------------------------------------
// Accepts: domain (e.g., salonid.com), full URLs, social URLs, and @handles.
// Produces: fully-qualified https:// URL suitable for a QR code.

type NormalizeResult =
  | { ok: true; url: string; source: "domain" | "url" | "social-url" | "handle" }
  | { ok: false; reason: string }

const SOCIAL_HOSTS = [
  "instagram.com",
  "facebook.com",
  "twitter.com",
  "x.com",
  "linkedin.com",
  "tiktok.com",
]

function looksLikeSocialUrl(input: string) {
  return new RegExp(
    `^(https?:\\/\\/)?(www\\.)?(?:${SOCIAL_HOSTS
      .map((h) => h.replace(/\./g, "\\."))
      .join("|")})\\/.+$`,
    "i"
  ).test(input)
}

function normalizeForQr(raw: string): NormalizeResult {
  const input = (raw || "").trim()
  if (!input) return { ok: false, reason: "empty" }

  // 1) @handle → default to Instagram (or swap to your preferred network)
  if (input.startsWith("@")) {
    const handle = input.slice(1)
    if (!/^\w[\w._]*$/.test(handle)) return { ok: false, reason: "invalid-handle" }
    return { ok: true, url: `https://instagram.com/${handle}`, source: "handle" }
  }

  // 2) Social URLs (including TikTok @handle URLs)
  if (looksLikeSocialUrl(input)) {
    const withScheme = /^https?:\/\//i.test(input) ? input : `https://${input.replace(/^\/\//, "")}`
    try {
      const u = new URL(withScheme)
      if (!/^https?:$/i.test(u.protocol)) return { ok: false, reason: "unsupported-protocol" }
      return { ok: true, url: u.toString(), source: "social-url" }
    } catch {
      return { ok: false, reason: "invalid-social-url" }
    }
  }

  // 3) Full URL (non-social)
  if (/^https?:\/\//i.test(input)) {
    try {
      const u = new URL(input)
      if (!/^https?:$/i.test(u.protocol)) return { ok: false, reason: "unsupported-protocol" }
      return { ok: true, url: u.toString(), source: "url" }
    } catch {
      return { ok: false, reason: "invalid-url" }
    }
  }

  // 4) Domain-like input
  const domainCandidate = input.replace(/^https?:\/\//i, "").replace(/^www\./i, "")
  const domainRegex =
    /^[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}$/

  if (domainRegex.test(domainCandidate)) {
    const base = /^www\./i.test(input) ? `www.${domainCandidate}` : domainCandidate
    const httpsUrl = `https://${base}`
    try {
      const u = new URL(httpsUrl)
      return { ok: true, url: u.toString(), source: "domain" }
    } catch {
      return { ok: false, reason: "invalid-domain" }
    }
  }

  return { ok: false, reason: "unrecognized-format" }
}

function formatForPreview(raw: string): string {
  const result = normalizeForQr(raw)
  return result.ok ? result.url : raw
}

// --- Component -------------------------------------------------------------
export default function Slide55({ updateFormData, formData }: StepProps) {
  const initial = (formData?.qrCode as string | undefined) ?? ""
  const [website, setWebsite] = useState<string>(initial)

  const normalized = useMemo(() => normalizeForQr(website), [website])
  const isValidUrl = normalized.ok

  // keep global state & localStorage in sync while typing
  useEffect(() => {
    updateFormData({
      qrCode: website, // raw input
      qrCodeNormalized: normalized.ok ? normalized.url : "",
      qrCodeSource: normalized.ok ? normalized.source : "",
      qrCodeIsValid: !!normalized.ok,
      qrCodeError: normalized.ok ? "" : normalized.reason,
    })
    try {
      localStorage.setItem("salonid:qrCode", website)
      localStorage.setItem("salonid:qrCodeNormalized", normalized.ok ? normalized.url : "")
      localStorage.setItem("salonid:qrCodeSource", normalized.ok ? normalized.source : "")
      localStorage.setItem("salonid:qrCodeIsValid", String(!!normalized.ok))
      localStorage.setItem("salonid:qrCodeError", normalized.ok ? "" : normalized.reason)
      localStorage.setItem("salonid:dateISO", new Date().toISOString())
    } catch {}
  }, [website, normalized, updateFormData])

  return (
    <SlideContainer width="wide">
      <section className="w-full max-w-4xl mx-auto">
        <h2 className={getTypographyClasses("title", { alignment: "left" })}>
          QR-Code Link
        </h2>

        {/* Information Box with Icon */}
        <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl p-4 sm:p-6 mb-6 sm:mb-8 border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-200">
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 rounded-full bg-black flex items-center justify-center">
                <Info className="w-5 h-5 text-white" strokeWidth={2.5} />
              </div>
            </div>
            <div className="space-y-3">
              <p className="text-sm sm:text-base text-gray-700 leading-relaxed">
                Je hebt gekozen voor een QR-Code op de achterkant van de fles. Hiervoor kunnen wij de link van
                jouw website of social media pagina toevoegen.
              </p>
              <div className="flex flex-col space-y-2">
                <div className="flex flex-wrap items-center gap-1 sm:gap-2 bg-white rounded-lg px-3 sm:px-4 py-2 border border-gray-200">
                  <span className="text-xs sm:text-sm text-gray-600">Website:</span>
                  <span className="font-medium text-xs sm:text-sm text-gray-700">www.salonid.com</span>
                  <span className="text-gray-500 text-xs sm:text-sm">→</span>
                  <span className="font-semibold text-xs sm:text-sm text-gray-900">salonid.com</span>
                </div>
                <div className="flex flex-wrap items-center gap-1 sm:gap-2 bg-white rounded-lg px-3 sm:px-4 py-2 border border-gray-200">
                  <span className="text-xs sm:text-sm text-gray-600">Social:</span>
                  <span className="font-medium text-xs sm:text-sm text-gray-700 break-all">instagram.com/salonid</span>
                  <span className="text-gray-500 text-xs sm:text-sm">of</span>
                  <span className="font-semibold text-xs sm:text-sm text-gray-900 break-all">tiktok.com/@salonid</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Card */}
        <div className="bg-white rounded-xl sm:rounded-2xl border border-gray-200 shadow-lg p-4 sm:p-6 lg:p-8 hover:shadow-xl transition-shadow duration-200">
          <div className="mb-4 sm:mb-6">
            <div className="flex items-center gap-2 sm:gap-3 mb-3 sm:mb-4">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gray-900 flex items-center justify-center">
                <Link className="w-5 h-5 sm:w-6 sm:h-6 text-white" strokeWidth={2} />
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-gray-900">Voeg je link toe</h3>
            </div>

            <p className="text-gray-600 text-xs sm:text-sm">
              Website domein, Instagram, Facebook, TikTok of andere social media link
            </p>
          </div>

          {/* Input Field */}
          <div className="space-y-4">
            <div>
              <input
                type="text"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="salonid.com of tiktok.com/@salonid"
                className={`
                  w-full px-3 sm:px-5 py-3 sm:py-4 text-sm sm:text-base lg:text-lg border-2 rounded-lg sm:rounded-xl
                  transition-all duration-200
                  ${!isValidUrl && website
                    ? "border-red-400 bg-red-50 focus:border-red-500 focus:bg-red-50"
                    : "border-gray-2 00 bg-white hover:border-gray-300 focus:border-gray-900 focus:bg-gray-50"
                  }
                  focus:outline-none focus:ring-4 focus:ring-opacity-10
                  ${!isValidUrl && website ? "focus:ring-red-500" : "focus:ring-gray-900"}
                `}
                aria-invalid={!isValidUrl && !!website}
                aria-describedby={!isValidUrl && website ? "qr-url-error" : undefined}
              />

              {/* Error Message */}
              {!isValidUrl && website && (
                <div className="flex items-start gap-2 mt-3" id="qr-url-error" role="alert">
                  <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-red-600 font-medium">
                    Vul een geldige website URL of social media link in
                    {normalized && !normalized.ok && normalized.reason ? (
                      <span className="ml-1 text-red-500/80">({normalized.reason})</span>
                    ) : null}
                  </p>
                </div>
              )}
            </div>

            {/* Preview Box */}
            {website && isValidUrl && (
              <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-lg sm:rounded-xl p-3 sm:p-4 border border-green-200">
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-xs sm:text-sm font-medium text-green-800 mb-1">QR-code zal linken naar:</p>
                    <p className="text-xs sm:text-sm lg:text-base font-mono text-gray-900 bg-white px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg border border-green-200 break-all">
                      {formatForPreview(website)}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Warning Box */}
          <div className="mt-6 sm:mt-8 bg-gradient-to-r from-amber-50 to-orange-50 rounded-lg sm:rounded-xl p-3 sm:p-5 border border-amber-200">
            <div className="flex gap-2 sm:gap-3">
              <div className="flex-shrink-0">
                <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-amber-600 flex items-center justify-center">
                  <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5 text-white" strokeWidth={2.5} />
                </div>
              </div>
              <div>
                <p className="text-xs sm:text-sm font-semibold text-amber-900 mb-1">Belangrijk</p>
                <p className="text-xs sm:text-sm text-amber-800 leading-relaxed">
                  SalonID is niet verantwoordelijk voor het plaatsen van foutieve links. Controleer je link zorgvuldig voordat je doorgaat.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Benefits Section with Social Media */}
        <div className="mt-6 sm:mt-8">
          <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4">Waarom een QR-code?</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
            <div className="bg-gradient-to-br from-blue-50 via-blue-50 to-blue-100 rounded-lg sm:rounded-xl p-4 sm:p-5 border border-blue-200 hover:shadow-lg transition-all duration-200 sm:hover:scale-105">
              <div className="flex items-start gap-3 sm:gap-4">
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-blue-600 flex items-center justify-center">
                    <Globe className="w-6 h-6 sm:w-7 sm:h-7 text-white" strokeWidth={2} />
                  </div>
                </div>
                <div>
                  <p className="text-sm sm:text-base font-semibold text-blue-900 mb-0.5 sm:mb-1">Website Verkeer</p>
                  <p className="text-xs sm:text-sm text-blue-700 leading-relaxed">Leid klanten direct naar je website voor boekingen en informatie</p>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-pink-50 via-purple-50 to-pink-100 rounded-lg sm:rounded-xl p-4 sm:p-5 border border-pink-200 hover:shadow-lg transition-all duration-200 sm:hover:scale-105">
              <div className="flex items-start gap-3 sm:gap-4">
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center">
                    <Instagram className="w-6 h-6 sm:w-7 sm:h-7 text-white" strokeWidth={2} />
                  </div>
                </div>
                <div>
                  <p className="text-sm sm:text-base font-semibold text-purple-900 mb-0.5 sm:mb-1">Social Media</p>
                  <p className="text-xs sm:text-sm text-purple-700 leading-relaxed">Vergroot je Instagram, Facebook of TikTok volgers met elke fles</p>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-green-50 via-green-50 to-emerald-100 rounded-lg sm:rounded-xl p-4 sm:p-5 border border-green-200 hover:shadow-lg transition-all duration-200 sm:hover:scale-105 sm:col-span-2 md:col-span-1">
              <div className="flex items-start gap-3 sm:gap-4">
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-green-600 flex items-center justify-center">
                    <div className="text-white font-bold text-lg sm:text-xl">#</div>
                  </div>
                </div>
                <div>
                  <p className="text-sm sm:text-base font-semibold text-green-900 mb-0.5 sm:mb-1">Marketing Boost</p>
                  <p className="text-xs sm:text-sm text-green-700 leading-relaxed">Elke fles wordt een marketing tool voor je salon</p>
                </div>
              </div>
            </div>
          </div>

          {/* Example Social Links */}
          <div className="mt-4 sm:mt-6 bg-gray-50 rounded-lg sm:rounded-xl p-3 sm:p-5 border border-gray-200">
            <p className="text-xs sm:text-sm font-semibold text-gray-700 mb-2 sm:mb-3">Populaire opties:</p>
            <div className="flex flex-wrap gap-1.5 sm:gap-3">
              <span className="px-2 sm:px-3 py-1 sm:py-1.5 bg-white rounded-md sm:rounded-lg border border-gray-300 text-xs sm:text-sm text-gray-700 font-medium break-all">
                instagram.com/jouwsalon
              </span>
              <span className="px-2 sm:px-3 py-1 sm:py-1.5 bg-white rounded-md sm:rounded-lg border border-gray-300 text-xs sm:text-sm text-gray-700 font-medium break-all">
                facebook.com/salonpagina
              </span>
              <span className="px-2 sm:px-3 py-1 sm:py-1.5 bg-white rounded-md sm:rounded-lg border border-gray-300 text-xs sm:text-sm text-gray-700 font-medium break-all">
                tiktok.com/@salonhandle
              </span>
              <span className="px-2 sm:px-3 py-1 sm:py-1.5 bg-white rounded-md sm:rounded-lg border border-gray-300 text-xs sm:text-sm text-gray-700 font-medium break-all">
                jouwsalon.nl
              </span>
            </div>
          </div>
        </div>
      </section>
    </SlideContainer>
  )
}
