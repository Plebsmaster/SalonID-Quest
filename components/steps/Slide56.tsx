"use client"

import { useEffect } from "react"
import { SlideContainer } from "@/components/ui/slide-container"
import { getTypographyClasses } from "@/lib/typography"
import { CheckCircle, Clock, Package, Phone, Send, Info, Mail, ChevronRight } from "lucide-react"
import type { StepProps } from "@/lib/form/steps"

export default function Slide56({ updateFormData }: StepProps) {
  useEffect(() => {
    const ts = new Date().toISOString()

    // Persist completion in global form state
    updateFormData({
      processCompleted: true,
      processCompletedAt: ts,
    })

    // Keep your localStorage behavior
    try {
      localStorage.setItem("salonid:processCompleted", "true")
      localStorage.setItem("salonid:dateISO", ts)
    } catch {}
  }, [updateFormData])

  return (
    <SlideContainer width="wide">
      <section className="w-full max-w-5xl mx-auto">
        {/* Success Header Card */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-xl p-8 mb-8 text-center hover:shadow-2xl transition-shadow duration-200">
          <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center shadow-lg">
            <CheckCircle className="w-12 h-12 text-white" strokeWidth={2} />
          </div>

          <h1 className={getTypographyClasses("title", { alignment: "center" })}>
            Wij gaan voor je aan de slag!
          </h1>
          
          <p className="text-gray-600 text-lg mt-4">
            Bedankt voor het invullen van de questionnaire!
          </p>
        </div>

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
                We gaan zo snel mogelijk met deze gegevens aan de slag. Wat kun je in de tussentijd van ons
                verwachten?
              </p>
              <div className="space-y-2">
                <p className={getTypographyClasses("paragraph", { alignment: "left" })}>
                  Zodra de ontwerper de gegevens heeft ontvangen zal hij hiermee aan de slag gaan. Het kan zijn dat
                  er nog vragen zijn, er wordt dan contact met je opgenomen.
                </p>
                <p className={getTypographyClasses("paragraph", { alignment: "left" })}>
                  Wanneer de ontwerper klaar is met het designen van jouw eigen productlijn wordt er ook contact
                  opgenomen voor akkoord.
                </p>
                <p className="font-semibold text-gray-900 bg-white rounded-lg px-4 py-3 border border-gray-200 inline-block shadow-sm">
                  Als alles klaar is zal de bestelling zo snel mogelijk worden verzonden!
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Timeline Process Cards */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Wat gebeurt er nu?</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Card 1 - Design */}
            <div className="bg-gradient-to-br from-blue-50 via-blue-50 to-blue-100 rounded-xl p-5 border border-blue-200 hover:shadow-lg transition-all duration-200 hover:scale-105">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center">
                    <Clock className="w-7 h-7 text-white" strokeWidth={2} />
                  </div>
                </div>
                <div>
                  <p className="text-base font-semibold text-blue-900 mb-1">2-3 werkdagen</p>
                  <p className="text-sm text-blue-700 leading-relaxed">
                    Je ontwerp wordt door onze designer klaargemaakt
                  </p>
                </div>
              </div>
            </div>

            {/* Card 2 - Contact */}
            <div className="bg-gradient-to-br from-purple-50 via-purple-50 to-purple-100 rounded-xl p-5 border border-purple-200 hover:shadow-lg transition-all duration-200 hover:scale-105">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 rounded-full bg-purple-600 flex items-center justify-center">
                    <Phone className="w-7 h-7 text-white" strokeWidth={2} />
                  </div>
                </div>
                <div>
                  <p className="text-base font-semibold text-purple-900 mb-1">Contact</p>
                  <p className="text-sm text-purple-700 leading-relaxed">
                    We nemen contact op voor vragen of goedkeuring
                  </p>
                </div>
              </div>
            </div>

            {/* Card 3 - Production */}
            <div className="bg-gradient-to-br from-green-50 via-green-50 to-emerald-100 rounded-xl p-5 border border-green-200 hover:shadow-lg transition-all duration-200 hover:scale-105">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 rounded-full bg-green-600 flex items-center justify-center">
                    <Package className="w-7 h-7 text-white" strokeWidth={2} />
                  </div>
                </div>
                <div>
                  <p className="text-base font-semibold text-green-900 mb-1">Productie</p>
                  <p className="text-sm text-green-700 leading-relaxed">
                    Na goedkeuring starten we met de productie
                  </p>
                </div>
              </div>
            </div>

            {/* Card 4 - Shipping */}
            <div className="bg-gradient-to-br from-orange-50 via-orange-50 to-amber-100 rounded-xl p-5 border border-orange-200 hover:shadow-lg transition-all duration-200 hover:scale-105">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 rounded-full bg-orange-600 flex items-center justify-center">
                    <Send className="w-7 h-7 text-white" strokeWidth={2} />
                  </div>
                </div>
                <div>
                  <p className="text-base font-semibold text-orange-900 mb-1">Verzending</p>
                  <p className="text-sm text-orange-700 leading-relaxed">
                    Je bestelling wordt zo snel mogelijk verzonden
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Information Card */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-lg p-8 hover:shadow-xl transition-shadow duration-200">
          <div className="text-center">
            <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center">
              <Mail className="w-8 h-8 text-white" strokeWidth={2} />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-4">
              Heb je nog vragen?
            </h3>
            <p className="text-gray-600 mb-6">
              Neem gerust contact met ons op, we helpen je graag verder!
            </p>
            
            <div className="space-y-3">
              <a 
                href="mailto:info@salonid.com"
                className="inline-flex items-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-xl hover:bg-gray-800 transition-colors duration-200 font-medium shadow-md hover:shadow-lg"
              >
                <Mail className="w-5 h-5" />
                info@salonid.com
              </a>
              
              <div className="text-gray-600">
                <p className="text-sm">Of bel ons op</p>
                <p className="text-lg font-semibold text-gray-900">+31 (0)20 123 4567</p>
              </div>
            </div>
          </div>
        </div>

        {/* Final Note */}
        <div className="mt-8 text-center">
          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-green-50 to-green-100 rounded-full px-6 py-3 border border-green-200">
            <CheckCircle className="w-5 h-5 text-green-600" />
            <span className="text-green-800 font-medium">
              Je formulier is succesvol verzonden!
            </span>
          </div>
        </div>
      </section>
    </SlideContainer>
  )
}