"use client"

import { Button } from "@/components/ui/button"
import { SlideContainer } from "@/components/ui/slide-container"
import { ArrowRight, Info, Sparkles, CheckCircle } from "lucide-react"
import { getTypographyClasses } from "@/lib/typography"
import type { StepProps } from "@/lib/form/steps"
import Image from "next/image"

export function WelcomeStep({ onNext }: StepProps) {
  return (
    <div className="min-h-[calc(100vh-12rem)] flex items-center justify-center py-8">
      <SlideContainer width="wide">
        <section className="w-full max-w-4xl mx-auto">
          {/* Header Card with Logo */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-lg p-12 mb-8 text-center hover:shadow-xl transition-shadow duration-200">
            {/* Logo */}
            <div className="flex justify-center mb-6">
              <div className="w-24 h-24 rounded-full bg-gray-50 border border-gray-200 flex items-center justify-center">
                <Image 
                  src="/favicon.svg" 
                  alt="SalonID logo" 
                  width={60} 
                  height={60}
                  priority
                />
              </div>
            </div>

            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              A brief moment, to create your legacy.
            </h1>
            
            <p className="text-gray-600 text-lg">
              Welkom bij de SalonID Design questionnaire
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
              <div className="space-y-4">
                <p className={getTypographyClasses("paragraph", { alignment: "left" })}>
                  <span className="font-semibold text-gray-900">Gefeliciteerd</span> met deze stap naar de toekomst van{" "}
                  <span className="font-semibold text-gray-900">jouw salon!</span> We kijken ernaar uit om samen een{" "}
                  <span className="font-semibold text-gray-900">unieke productlijn</span> te creëren die jouw merk perfect weergeeft.
                </p>

                <p className={getTypographyClasses("paragraph", { alignment: "left" })}>
                  In deze vragenlijst maak je keuzes die essentieel zijn voor een samenhangende en aantrekkelijke
                  productontwerp. Je geeft je voorkeuren door voor uitstraling, kleuren, iconen, productinformatie, een
                  persoonlijke quote en het gebruik van je merknaam of logo.
                </p>

                <p className="font-medium text-gray-900">
                  Samen brengen we jouw visie tot leven!
                </p>
              </div>
            </div>
          </div>

          {/* Process Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            {/* Card 1 */}
            <div className="bg-white rounded-lg border border-gray-200 p-5 shadow-sm hover:shadow-md transition-all duration-200">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 rounded-full bg-gray-900 flex items-center justify-center">
                    <span className="text-white font-bold">1</span>
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">Kies je stijl</h3>
                  <p className="text-sm text-gray-600">
                    Selecteer de uitstraling die bij je salon past
                  </p>
                </div>
              </div>
            </div>

            {/* Card 2 */}
            <div className="bg-white rounded-lg border border-gray-200 p-5 shadow-sm hover:shadow-md transition-all duration-200">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 rounded-full bg-gray-900 flex items-center justify-center">
                    <span className="text-white font-bold">2</span>
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">Personaliseer</h3>
                  <p className="text-sm text-gray-600">
                    Voeg je eigen teksten en logo toe
                  </p>
                </div>
              </div>
            </div>

            {/* Card 3 */}
            <div className="bg-white rounded-lg border border-gray-200 p-5 shadow-sm hover:shadow-md transition-all duration-200">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 rounded-full bg-gray-900 flex items-center justify-center">
                    <span className="text-white font-bold">3</span>
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">Ontvang design</h3>
                  <p className="text-sm text-gray-600">
                    Wij maken jouw unieke productlijn
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Important Notice */}
          <div className="bg-white rounded-lg border border-gray-200 p-6 mb-8 shadow-sm">
            <div className="flex gap-3">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-gray-700" />
                </div>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900 mb-1">
                  Belangrijk
                </p>
                <p className="text-sm text-gray-600 leading-relaxed">
                  De vragenlijst kan alleen volledig ingevuld worden ingediend voor een consistente en professionele uitstraling van je merk.
                </p>
              </div>
            </div>
          </div>

          {/* Start Button */}
          <div className="text-center">
            <Button
              onClick={onNext}
              variant="default"
              size="lg"
              className="bg-gray-900 text-white hover:bg-gray-800 px-10 py-4 text-base font-medium rounded-xl shadow-md hover:shadow-lg transition-all duration-200 group"
            >
              Klik hier om te beginnen
              <ArrowRight className="w-5 h-5 ml-3 group-hover:translate-x-1 transition-transform" />
            </Button>
            
            <div className="mt-6 flex items-center justify-center gap-2 text-sm text-gray-500">
              <CheckCircle className="w-4 h-4" />
              <span>Duurt ongeveer 10-15 minuten</span>
            </div>
          </div>
        </section>
      </SlideContainer>
    </div>
  )
}