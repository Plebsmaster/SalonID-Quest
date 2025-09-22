"use client"

import { useEffect } from "react"
import { SlideContainer } from "@/components/ui/slide-container"
import { getTypographyClasses } from "@/lib/typography"
import { CheckCircle, Clock, Phone, Package, Send, Info, Mail } from "lucide-react"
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
      <section className="w-full max-w-4xl mx-auto">
        {/* Success Header - Minimal and Corporate */}
        <div className="text-center mb-12">
          <div className="w-16 h-16 mx-auto mb-6 bg-gray-900 rounded-full flex items-center justify-center">
            <CheckCircle className="w-9 h-9 text-white" strokeWidth={1.5} />
          </div>

          <h1 className="text-3xl font-bold text-gray-900 mb-3">
            Wij gaan voor je aan de slag!
          </h1>
          
          <p className="text-gray-600 text-lg">
            Bedankt voor het invullen van de questionnaire
          </p>
        </div>

        {/* Information Section - Clean and Minimal */}
        <div className="bg-white rounded-lg border border-gray-200 p-8 mb-8 shadow-sm">
          <div className="flex gap-4">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 rounded-full bg-gray-900 flex items-center justify-center">
                <Info className="w-5 h-5 text-white" strokeWidth={2} />
              </div>
            </div>
            <div className="space-y-4">
              <p className="text-gray-700 leading-relaxed">
                We gaan zo snel mogelijk met deze gegevens aan de slag. Wat kun je in de tussentijd van ons verwachten?
              </p>
              
              <p className="text-gray-600 leading-relaxed">
                Zodra de ontwerper de gegevens heeft ontvangen zal hij hiermee aan de slag gaan. Het kan zijn dat er nog vragen zijn, er wordt dan contact met je opgenomen.
              </p>
              
              <p className="text-gray-600 leading-relaxed">
                Wanneer de ontwerper klaar is met het designen van jouw eigen productlijn wordt er ook contact opgenomen voor akkoord.
              </p>
              
              <p className="font-semibold text-gray-900 pt-2">
                Als alles klaar is zal de bestelling zo snel mogelijk worden verzonden!
              </p>
            </div>
          </div>
        </div>

        {/* Timeline - Monochrome and Corporate */}
        <div className="mb-10">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Wat gebeurt er nu?</h3>
          
          <div className="space-y-4">
            {/* Step 1 */}
            <div className="flex gap-4 bg-white rounded-lg border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow duration-200">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 rounded-full bg-gray-900 flex items-center justify-center">
                  <span className="text-white font-bold">1</span>
                </div>
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <Clock className="w-4 h-4 text-gray-600" />
                  <span className="font-semibold text-gray-900">2-3 werkdagen</span>
                </div>
                <p className="text-gray-600">
                  Je ontwerp wordt door onze designer klaargemaakt
                </p>
              </div>
            </div>

            {/* Step 2 */}
            <div className="flex gap-4 bg-white rounded-lg border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow duration-200">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 rounded-full bg-gray-900 flex items-center justify-center">
                  <span className="text-white font-bold">2</span>
                </div>
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <Phone className="w-4 h-4 text-gray-600" />
                  <span className="font-semibold text-gray-900">Contact</span>
                </div>
                <p className="text-gray-600">
                  We nemen contact op voor vragen of goedkeuring
                </p>
              </div>
            </div>

            {/* Step 3 */}
            <div className="flex gap-4 bg-white rounded-lg border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow duration-200">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 rounded-full bg-gray-900 flex items-center justify-center">
                  <span className="text-white font-bold">3</span>
                </div>
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <Package className="w-4 h-4 text-gray-600" />
                  <span className="font-semibold text-gray-900">Productie</span>
                </div>
                <p className="text-gray-600">
                  Na goedkeuring starten we met de productie
                </p>
              </div>
            </div>

            {/* Step 4 */}
            <div className="flex gap-4 bg-white rounded-lg border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow duration-200">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 rounded-full bg-gray-900 flex items-center justify-center">
                  <span className="text-white font-bold">4</span>
                </div>
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <Send className="w-4 h-4 text-gray-600" />
                  <span className="font-semibold text-gray-900">Verzending</span>
                </div>
                <p className="text-gray-600">
                  Je bestelling wordt zo snel mogelijk verzonden
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Section - Clean and Professional */}
        <div className="bg-gray-50 rounded-lg border border-gray-200 p-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Heb je nog vragen?
          </h3>
          <p className="text-gray-600 mb-6">
            Neem gerust contact met ons op, we helpen je graag verder!
          </p>
          
          <div className="space-y-4">
            <a 
              href="mailto:info@salonid.com"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors duration-200 font-medium"
            >
              <Mail className="w-5 h-5" />
              info@salonid.com
            </a>
            
            <div>
              <p className="text-sm text-gray-500 mb-1">Of bel ons op</p>
              <p className="text-lg font-semibold text-gray-900">+31 (0)20 123 4567</p>
            </div>
          </div>
        </div>

        {/* Success Indicator - Subtle */}
        <div className="mt-8 text-center">
          <div className="inline-flex items-center gap-2 text-sm text-gray-600">
            <div className="w-2 h-2 rounded-full bg-green-600"></div>
            <span>Je formulier is succesvol verzonden</span>
          </div>
        </div>
      </section>
    </SlideContainer>
  )
}