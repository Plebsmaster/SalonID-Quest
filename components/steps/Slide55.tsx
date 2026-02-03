"use client"

import { useState, useEffect } from "react"
import { SlideContainer } from "@/components/ui/slide-container"
import { getTypographyClasses } from "@/lib/typography"
import { Info, Globe, AlertTriangle, CheckCircle, Link, Instagram } from "lucide-react"
import type { StepProps } from "@/lib/form/steps"

// --- Component -------------------------------------------------------------
export default function Slide55({ updateFormData, formData }: StepProps) {
  // Extract domain from existing qrCode if it starts with https://www.
  const initial = (formData?.qrCode as string | undefined) ?? ""
  const extractedDomain = initial.startsWith("https://www.") 
    ? initial.replace("https://www.", "") 
    : initial
  const [domain, setDomain] = useState<string>(extractedDomain)

  // Check if user typed prefix that's already shown
  const hasUnnecessaryPrefix = /^(https?:\/\/|www\.)/i.test(domain)
  
  // Simple domain validation regex
  const domainRegex = /^[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}(\/.*)?$/
  const isValidDomain = domain && !hasUnnecessaryPrefix ? domainRegex.test(domain) : false
  
  // Full URL with prefix
  const fullUrl = domain ? `https://www.${domain}` : ""
  
  // keep global state & localStorage in sync while typing
  useEffect(() => {
    updateFormData({
      qrCode: fullUrl,
      qrCodeNormalized: isValidDomain ? fullUrl : "",
      qrCodeSource: isValidDomain ? "domain" : "",
      qrCodeIsValid: isValidDomain,
      qrCodeError: domain && !isValidDomain ? "invalid-domain" : "",
    })
    try {
      localStorage.setItem("salonid:qrCode", fullUrl)
      localStorage.setItem("salonid:qrCodeNormalized", isValidDomain ? fullUrl : "")
      localStorage.setItem("salonid:qrCodeSource", isValidDomain ? "domain" : "")
      localStorage.setItem("salonid:qrCodeIsValid", String(isValidDomain))
      localStorage.setItem("salonid:qrCodeError", domain && !isValidDomain ? "invalid-domain" : "")
      localStorage.setItem("salonid:dateISO", new Date().toISOString())
    } catch {}
  }, [domain, fullUrl, isValidDomain, updateFormData])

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
                Je hebt gekozen voor een QR-Code op de achterkant van de fles. Vul hieronder je website domein in.
              </p>
              <div className="flex flex-col space-y-2">
                <div className="flex flex-wrap items-center gap-1 sm:gap-2 bg-white rounded-lg px-3 sm:px-4 py-2 border border-gray-200">
                  <span className="text-xs sm:text-sm text-gray-600">Voorbeeld:</span>
                  <span className="font-medium text-xs sm:text-sm text-gray-500">https://www.</span>
                  <span className="font-semibold text-xs sm:text-sm text-gray-900">salonid.nl</span>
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
              Vul je website domein in (zonder https://www.)
            </p>
          </div>

          {/* Input Field */}
          <div className="space-y-4">
            <div>
              <div className="flex items-stretch">
                <div className={`
                  flex items-center px-3 sm:px-4 py-3 sm:py-4 text-sm sm:text-base lg:text-lg
                  bg-gray-100 border-2 border-r-0 rounded-l-lg sm:rounded-l-xl
                  font-medium text-gray-600 select-none whitespace-nowrap
                  ${hasUnnecessaryPrefix && domain
                    ? "border-amber-400 bg-amber-100"
                    : !isValidDomain && domain
                      ? "border-red-400 bg-red-100"
                      : "border-gray-200"
                  }
                `}>
                  https://www.
                </div>
                <input
                  type="text"
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  placeholder="salonid.nl"
                  className={`
                    flex-1 px-3 sm:px-5 py-3 sm:py-4 text-sm sm:text-base lg:text-lg border-2 border-l-0 rounded-r-lg sm:rounded-r-xl
                    transition-all duration-200
                    ${hasUnnecessaryPrefix && domain
                      ? "border-amber-400 bg-amber-50 focus:border-amber-500 focus:bg-amber-50"
                      : !isValidDomain && domain
                        ? "border-red-400 bg-red-50 focus:border-red-500 focus:bg-red-50"
                        : "border-gray-200 bg-white hover:border-gray-300 focus:border-gray-900 focus:bg-gray-50"
                    }
                    focus:outline-none focus:ring-4 focus:ring-opacity-10
                    ${hasUnnecessaryPrefix && domain 
                      ? "focus:ring-amber-500" 
                      : !isValidDomain && domain 
                        ? "focus:ring-red-500" 
                        : "focus:ring-gray-900"}
                  `}
                  aria-invalid={(!isValidDomain || hasUnnecessaryPrefix) && !!domain}
                  aria-describedby={(!isValidDomain || hasUnnecessaryPrefix) && domain ? "qr-url-error" : undefined}
                />
              </div>

              {/* Error Message - Unnecessary prefix */}
              {hasUnnecessaryPrefix && domain && (
                <div className="flex items-start gap-2 mt-3" id="qr-url-error" role="alert">
                  <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-amber-700 font-medium">
                    Je hoeft https:// of www. niet in te vullen, dit staat er al voor!
                  </p>
                </div>
              )}
              
              {/* Error Message - Invalid domain */}
              {!isValidDomain && domain && !hasUnnecessaryPrefix && (
                <div className="flex items-start gap-2 mt-3" id="qr-url-error" role="alert">
                  <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-red-600 font-medium">
                    Vul een geldig domein in (bijv. salonid.nl)
                  </p>
                </div>
              )}
            </div>

            {/* Preview Box */}
            {domain && isValidDomain && (
              <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-lg sm:rounded-xl p-3 sm:p-4 border border-green-200">
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-xs sm:text-sm font-medium text-green-800 mb-1">QR-code zal linken naar:</p>
                    <p className="text-xs sm:text-sm lg:text-base font-mono text-gray-900 bg-white px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg border border-green-200 break-all">
                      {fullUrl}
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

          {/* Example Domains */}
          <div className="mt-4 sm:mt-6 bg-gray-50 rounded-lg sm:rounded-xl p-3 sm:p-5 border border-gray-200">
            <p className="text-xs sm:text-sm font-semibold text-gray-700 mb-2 sm:mb-3">Voorbeelden:</p>
            <div className="flex flex-wrap gap-1.5 sm:gap-3">
              <span className="px-2 sm:px-3 py-1 sm:py-1.5 bg-white rounded-md sm:rounded-lg border border-gray-300 text-xs sm:text-sm text-gray-700 font-medium break-all">
                jouwsalon.nl
              </span>
              <span className="px-2 sm:px-3 py-1 sm:py-1.5 bg-white rounded-md sm:rounded-lg border border-gray-300 text-xs sm:text-sm text-gray-700 font-medium break-all">
                mijnkapper.com
              </span>
              <span className="px-2 sm:px-3 py-1 sm:py-1.5 bg-white rounded-md sm:rounded-lg border border-gray-300 text-xs sm:text-sm text-gray-700 font-medium break-all">
                salon-beauty.nl
              </span>
            </div>
          </div>
        </div>
      </section>
    </SlideContainer>
  )
}
