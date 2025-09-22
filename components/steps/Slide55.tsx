"use client"

import { useState, useEffect, useMemo } from "react"
import { SlideContainer } from "@/components/ui/slide-container"
import { getTypographyClasses } from "@/lib/typography"
import { Info, Globe, AlertTriangle, CheckCircle } from "lucide-react"
import type { StepProps } from "@/lib/form/steps"

function validateDomain(input: string): boolean {
  if (!input) return true // optional field
  // strip a leading "www." for validation purposes
  const urlWithoutWww = input.replace(/^www\./i, "")
  // basic domain pattern
  const domainRegex =
    /^[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}$/
  return domainRegex.test(urlWithoutWww)
}

function formatWebsiteDisplay(url: string): string {
  if (!url) return ""
  const hasWWW = /^www\./i.test(url)
  const hasHTTP = /^https?:\/\//i.test(url)
  if (hasHTTP || hasWWW) return url
  return `www.${url}`
}

export default function Slide55({ updateFormData, formData, onNext, onBack }: StepProps) {
  const initial = (formData?.qrCode as string | undefined) ?? ""
  const [website, setWebsite] = useState<string>(initial)
  const isValidUrl = useMemo(() => validateDomain(website), [website])

  // keep global state & localStorage in sync while typing
  useEffect(() => {
    updateFormData({ qrCode: website })
    try {
      localStorage.setItem("salonid:qrCode", website)
      localStorage.setItem("salonid:dateISO", new Date().toISOString())
    } catch {}
  }, [website, updateFormData])

  return (
    <SlideContainer width="wide">
      <section className="w-full max-w-4xl mx-auto">
        <h2 className={getTypographyClasses("title", { alignment: "left" })}>
          QR-Code Website
        </h2>

        {/* Information Box with Icon */}
        <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl p-6 mb-8 border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-200">
          <div className="flex gap-4">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 rounded-full bg-black flex items-center justify-center">
                <Info className="w-5 h-5 text-white" strokeWidth={2.5} />
              </div>
            </div>
            <div className="space-y-3">
              <p className={getTypographyClasses("paragraph", { alignment: "left" })}>
                Je hebt gekozen voor een QR-Code op de achterkant van de fles. Hiervoor hebben wij de link van
                jouw website nodig. Vul deze in zonder het eerste deel 'www.'.
              </p>
              <div className="flex items-center gap-2 bg-white rounded-lg px-4 py-2 border border-gray-200 inline-flex">
                <span className="text-gray-600">Voorbeeld:</span>
                <span className="font-semibold text-gray-900">salonid.com</span>
                <span className="text-gray-500">→</span>
                <span className="font-medium text-gray-700">www.salonid.com</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Card */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-lg p-8 hover:shadow-xl transition-shadow duration-200">
          <div className="mb-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-gray-900 flex items-center justify-center">
                <Globe className="w-6 h-6 text-white" strokeWidth={2} />
              </div>
              <h3 className="text-xl font-bold text-gray-900">Voeg hier je website toe</h3>
            </div>
            
            <p className="text-gray-600 text-sm">
              Vul je domein in zonder 'www.' of 'https://'
            </p>
          </div>

          {/* Input Field */}
          <div className="space-y-4">
            <div>
              <input
                type="text"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="salonid.com"
                className={`
                  w-full px-5 py-4 text-lg border-2 rounded-xl
                  transition-all duration-200
                  ${!isValidUrl 
                    ? "border-red-400 bg-red-50 focus:border-red-500 focus:bg-red-50" 
                    : "border-gray-200 bg-white hover:border-gray-300 focus:border-gray-900 focus:bg-gray-50"
                  }
                  focus:outline-none focus:ring-4 focus:ring-opacity-10
                  ${!isValidUrl ? "focus:ring-red-500" : "focus:ring-gray-900"}
                `}
              />
              
              {/* Error Message */}
              {!isValidUrl && website && (
                <div className="flex items-start gap-2 mt-3">
                  <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-red-600 font-medium">
                    Vul een geldige website URL in (bijvoorbeeld: salonid.com)
                  </p>
                </div>
              )}
            </div>

            {/* Preview Box */}
            {website && isValidUrl && (
              <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-xl p-4 border border-green-200">
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-green-800 mb-1">Website preview:</p>
                    <p className="text-base font-mono text-gray-900 bg-white px-3 py-2 rounded-lg border border-green-200">
                      {formatWebsiteDisplay(website)}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Warning Box */}
          <div className="mt-8 bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl p-5 border border-amber-200">
            <div className="flex gap-3">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 rounded-full bg-amber-600 flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-white" strokeWidth={2.5} />
                </div>
              </div>
              <div>
                <p className="text-sm font-semibold text-amber-900 mb-1">
                  Belangrijk
                </p>
                <p className="text-sm text-amber-800 leading-relaxed">
                  SalonID is niet verantwoordelijk voor het plaatsen van foutieve links. 
                  Controleer je website URL zorgvuldig voordat je doorgaat.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Optional: Statistics or Benefits */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4 border border-gray-200 hover:shadow-md transition-all duration-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
                <span className="text-lg font-bold text-gray-700">1</span>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">Directe Link</p>
                <p className="text-xs text-gray-600">Klanten naar je website</p>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4 border border-gray-200 hover:shadow-md transition-all duration-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
                <span className="text-lg font-bold text-gray-700">2</span>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">QR-Code</p>
                <p className="text-xs text-gray-600">Scanbaar op fles</p>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4 border border-gray-200 hover:shadow-md transition-all duration-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
                <span className="text-lg font-bold text-gray-700">3</span>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">Marketing</p>
                <p className="text-xs text-gray-600">Verhoog je bereik</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </SlideContainer>
  )
}