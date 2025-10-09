"use client"

import { useState, useEffect } from "react"
import { SlideContainer } from "@/components/ui/slide-container"
import { Info } from "lucide-react"
import type { StepProps } from "@/lib/form/steps"
import { getTypographyClasses } from "@/lib/typography"

export default function Slide46({ formData, updateFormData, onNext, onBack }: StepProps) {
  const [selectedCountry, setSelectedCountry] = useState<string | null>(
    formData.verkoopland || 'NL'
  )

  // Set default country selection on component mount
  useEffect(() => {
    if (!formData.verkoopland) {
      updateFormData({ verkoopland: 'NL' })
      try {
        localStorage.setItem("salonid:verkoopland", 'NL')
        localStorage.setItem("salonid:dateISO", new Date().toISOString())
      } catch (error) {
        // localStorage not available, continue silently
      }
    }
  }, [formData.verkoopland, updateFormData])

  const handleCountrySelect = (countryCode: string) => {
    setSelectedCountry(countryCode)
    updateFormData({ verkoopland: countryCode as 'NL' | 'DE' | 'BE' })
    
    try {
      localStorage.setItem("salonid:verkoopland", countryCode)
      localStorage.setItem("salonid:dateISO", new Date().toISOString())
    } catch (error) {
      // localStorage not available, continue silently
    }
    
    // Advance to next slide after selection
    onNext()
  }

  const countryOptions = [
    {
      key: "NL",
      flag: "🇳🇱",
      label: "Nederland",
      description: "EU cosmetica regelgeving & NVWA voorschriften"
    },
    {
      key: "DE", 
      flag: "🇩🇪",
      label: "Duitsland",
      description: "EU cosmetica regelgeving & BVL voorschriften"
    },
    {
      key: "BE",
      flag: "🇧🇪",
      label: "België", 
      description: "EU cosmetica regelgeving & FOD voorschriften"
    },
  ]

  return (
    <SlideContainer width="wide">
      <section>
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 text-left mb-6">
            Selecteer het verkoopland voor jouw producten
          </h2>

          <div className="max-w-[760px] space-y-4">
            <p className="text-gray-700 text-left leading-relaxed">
              Waar ga je jouw producten verkopen? Voor een optimale service en naleving van de regelgeving, vragen wij in welk land jouw producten voornamelijk worden verkocht. Dit helpt ons ervoor te zorgen dat jouw producten voldoen aan de specifieke wettelijke eisen en normen van dat land.
            </p>
            <p className={getTypographyClasses("cardDescription", { alignment: "left" })}>
              Kies het land waar je primair gaat verkopen.
            </p>
          </div>
        </div>

        {/* Country selection cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          {countryOptions.map((country) => (
            <button
              key={country.key}
              type="button"
              className={`relative border-2 rounded-xl p-6 transition-all duration-300 ease-out hover:shadow-xl hover:scale-105 hover:-translate-y-1 ${
                selectedCountry === country.key 
                  ? "border-black shadow-xl scale-105 -translate-y-1" 
                  : "border-gray-200 hover:border-gray-400"
              }`}
              onClick={() => handleCountrySelect(country.key)}
            >
              {/* Flag and country name */}
              <div className="text-center mb-4">
                <div className="text-5xl mb-3">{country.flag}</div>
                <h3 className="text-xl font-bold text-gray-900">{country.label}</h3>
                <p className="text-sm text-gray-500 mt-1">{country.key}</p>
              </div>

              {/* Country button styling matching other slides */}
              <div className={`${
                selectedCountry === country.key ? "bg-black" : "bg-gray-800"
              } text-white text-center py-3 rounded-lg mb-3 transition-colors`}>
                <span className="font-semibold">
                  {selectedCountry === country.key ? "Geselecteerd" : "Selecteer"}
                </span>
              </div>

              {/* Regulation description */}
              <p className="text-xs text-gray-600 text-center leading-relaxed">
                {country.description}
              </p>

              {/* Selection indicator */}
              {selectedCountry === country.key && (
                <div className="absolute top-4 right-4 z-10 flex items-center justify-center w-8 h-8 bg-white rounded-full shadow-lg pointer-events-none">
                  <div className="w-4 h-4 bg-gray-900 rounded-full"></div>
                </div>
              )}
            </button>
          ))}
        </div>

        {/* Information box */}
        <div className="mt-12 bg-gradient-to-r from-gray-50 to-gray-100 p-6 rounded-xl border border-gray-200">
          <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
            <div className="w-8 h-8 bg-black rounded-full flex items-center justify-center mr-3">
              <Info className="w-5 h-5 text-white" />
            </div>
            Waarom is dit belangrijk?
          </h3>
          <p className="text-gray-700 text-sm leading-relaxed">
            De keuze van het verkoopland zorgt ervoor dat jouw producten voldoen aan alle lokale wet- en regelgeving. 
            Dit omvat etikettering, ingrediëntenlijsten, veiligheidseisen en registratieverplichtingen. 
            SalonID zorgt ervoor dat jouw producten volledig compliant zijn voor het gekozen land.
          </p>
        </div>
      </section>
    </SlideContainer>
  )
}