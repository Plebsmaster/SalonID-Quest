"use client"

import React, { useState } from "react"
import { Plus, Minus, AlertTriangle } from "lucide-react"
import { SlideContainer } from "@/components/ui/slide-container"
import type { StepProps } from "@/lib/form/steps"

type Choice = "SalonID" | "self"

type ExpandableSectionProps = {
  title: string
  children: React.ReactNode
  isOpen: boolean
  onToggle: () => void
}

const ExpandableSection: React.FC<ExpandableSectionProps> = ({ title, children, isOpen, onToggle }) => {
  const panelId = `section-${title.replace(/\s+/g, '-').toLowerCase()}`
  
  return (
    <div className="border-b border-gray-200 last:border-b-0">
      <button
        onClick={onToggle}
        type="button"
        className="w-full px-0 py-3 flex items-center justify-between text-left hover:scale-[1.005] transition-all duration-200 ease-out motion-reduce:hover:scale-100 motion-reduce:transition-none"
        aria-expanded={isOpen}
        aria-controls={panelId}
      >
        <span className="font-medium text-gray-900 text-lg">{title}</span>
        <div className="relative w-5 h-5">
          <div className={`absolute inset-0 transition-all duration-300 ease-out motion-reduce:transition-none ${isOpen ? 'opacity-0 rotate-90 scale-75' : 'opacity-100 rotate-0 scale-100'}`}>
            <Plus className="w-5 h-5 text-gray-600" />
          </div>
          <div className={`absolute inset-0 transition-all duration-300 ease-out motion-reduce:transition-none ${isOpen ? 'opacity-100 rotate-0 scale-100' : 'opacity-0 rotate-90 scale-75'}`}>
            <Minus className="w-5 h-5 text-gray-600" />
          </div>
        </div>
      </button>
      <div 
        id={panelId}
        className={`
          overflow-hidden transition-all duration-300 ease-out motion-reduce:transition-none
          ${isOpen ? 'max-h-[600px] opacity-100' : 'max-h-0 opacity-0'}
        `}
        aria-hidden={!isOpen}
        {...(!isOpen && { inert: true })}
      >
        <div 
          className="pb-3 transform transition-transform duration-300 ease-out motion-reduce:transition-none motion-reduce:transform-none" 
          style={{
            transform: isOpen ? 'translateY(0)' : 'translateY(-10px)'
          }}
        >
          {children}
        </div>
      </div>
    </div>
  )
}

const claimsData: Record<string, Record<string, string>> = {
  "No Yellow lijn": {
    "Shampoo": "Reinigt, hydrateert en verheldert geblondeerd, blond en grijs haar",
    "Conditioner": "Hydrateert, herstelt en verheldert blond, grijs en geblondeerd haar",
  },
  "Repair lijn": {
    "Shampoo": "Diepe reiniging die het haar tegelijkertijd herstelt en voedt",
    "Conditioner": "Intensieve hydratatie en diepgaand herstel van beschadigd haar",
    "Mask": "Intensief herstellend masker voor beschadigd en verzwakt haar"
  },
  "Color lijn": {
    "Shampoo": "Milde reiniging, verlengt de levensduur van haarkleuring en behoudt levendigheid",
    "Conditioner": "Helpt bij het behouden van een levendige en langdurige haarkleur",
    "Mask": "Intensief verzorgend masker dat de haarkleur beschermt en verlengt"
  },
  "Curly Girl lijn": {
    "Shampoo": "Milde reiniging speciaal ontwikkeld voor krullend en golvend haar",
    "Conditioner": "Intensief voedende conditioner die krullen ontwart en hydrateert",
    "Mask": "Intensief herstellend masker dat krullen diep van binnenuit voedt"
  },
  "Mannen lijn": {
    "Mannen Shampoo": "Verfrissende shampoo speciaal ontwikkeld voor mannenhaar",
  },
  "Treatment": {
    "Haarserum": "Geeft directe glans en zachtheid",
    "Leave-in Conditioner": "Versterkt de haarvezel en vermindert haarbreuk",
  },
  "Styling": {
    "Haarlak": "Sterk fixerende haarspray voor een natuurlijke uitstraling en langdurige hold",
    "Mousse": "Geeft fijn futloos haar meer volume en body",
    "Droogshampoo": "Zorgt direct voor een fris gevoel en geeft het haar extra volume en textuur",
    "Gel": "",
    "Clay Paste": "",
    "Fiber Paste": "",
    "Cream Paste": "",
  },
}

export default function Slide38({
  onBack,
  updateFormData,
  formData,
  goToStep,
}: StepProps) {
  const [openSection, setOpenSection] = useState<string | null>(null)
  const [localSelected, setLocalSelected] = useState<Choice | null>(formData.claimChoice ?? null)
  const [showConfirmDialog, setShowConfirmDialog] = useState(false)
  const selected = (formData.claimChoice ?? localSelected) as Choice | null

  const toggleSection = (section: string) => {
    setOpenSection(openSection === section ? null : section)
  }

  const handleOptionSelect = (option: Choice) => {
    if (option === "self") {
      setShowConfirmDialog(true)
      return
    }
    setLocalSelected(option)

    // Base form data update
    const updates: any = {
      claimChoice: option,
    }

    // Complex auto-fill for SalonID choice - 16 claim fields
    if (option === "SalonID") {
      updates.standaardClaimNoYellowShampoo = "1. Reinigt, hydrateert en verheldert geblondeerd, blond en grijs haar"
      updates.standaardClaimNoYellowConditioner = "1. Hydrateert, herstelt en verheldert blond, grijs en geblondeerd haar"
      updates.standaardClaimRepairShampoo = "1. Diepe reiniging die het haar tegelijkertijd herstelt en voedt"
      updates.standaardClaimRepairConditioner = "1. Intensieve hydratatie en diepgaand herstel van beschadigd haar"
      updates.standaardClaimRepairMask = "1. Intensief herstellend masker voor beschadigd en verzwakt haar"
      updates.standaardClaimColorShampoo = "1. Milde reiniging, verlengt de levensduur van haarkleuring en behoudt levendigheid"
      updates.standaardClaimColorConditioner = "1. Helpt bij het behouden van een levendige en langdurige haarkleur"
      updates.standaardClaimColorMask = "1. Intensief verzorgend masker dat de haarkleur beschermt en verlengt"
      updates.standaardClaimCurlyGirlShampoo = "1. Milde reiniging speciaal ontwikkeld voor krullend en golvend haar"
      updates.standaardClaimCurlyGirlConditioner = "1. Intensief voedende conditioner die krullen ontwart en hydrateert"
      updates.standaardClaimCurlyGirlMask = "1. Intensief herstellend masker dat krullen diep van binnenuit voedt"
      updates.standaardClaimMannenShampoo = "1. Verfrissende shampoo speciaal ontwikkeld voor mannenhaar"
      updates.standaardClaimHaarserum = "1. Geeft directe glans en zachtheid"
      updates.standaardClaimLeaveinConditioner = "1. Versterkt de haarvezel en vermindert haarbreuk"
      updates.standaardClaimHaarlak = "1. Sterk fixerende haarspray voor een natuurlijke uitstraling en langdurige hold"
      updates.standaardClaimMousse = "1. Geeft fijn futloos haar meer volume en body"
      updates.standaardClaimDroogShampoo = "1. Zorgt direct voor een fris gevoel en geeft het haar extra volume en textuur"
    } else if (option === "self") {
      // Clear all claim fields when "Ik bepaal zelf" is selected
      updates.claimChoice = "self"
      updates.standaardClaimNoYellowShampoo = ''
      updates.standaardClaimNoYellowConditioner = ''
      updates.standaardClaimRepairShampoo = ''
      updates.standaardClaimRepairConditioner = ''
      updates.standaardClaimRepairMask = ''
      updates.standaardClaimColorShampoo = ''
      updates.standaardClaimColorConditioner = ''
      updates.standaardClaimColorMask = ''
      updates.standaardClaimCurlyGirlShampoo = ''
      updates.standaardClaimCurlyGirlConditioner = ''
      updates.standaardClaimCurlyGirlMask = ''
      updates.standaardClaimMannenShampoo = ''
      updates.standaardClaimHaarserum = ''
      updates.standaardClaimLeaveinConditioner = ''
      updates.standaardClaimHaarlak = ''
      updates.standaardClaimMousse = ''
      updates.standaardClaimDroogShampoo = ''
    }

    // persist in global form state
    updateFormData(updates)

    // optional localStorage persistence (following Slide21.tsx pattern)
    try {
      localStorage.setItem("salonid:claimChoice", option)
      localStorage.setItem("salonid:dateISO", new Date().toISOString())
    } catch {}

    // Auto-advance navigation based on choice
    queueMicrotask(() => {
      if (option === "SalonID") {
        goToStep('slide46')
      } else {
        goToStep('slide39')
      }
    })
  }

  const handleConfirmSelfChoice = () => {
    setShowConfirmDialog(false)
    setLocalSelected("self")
    
    const updates: any = {
      claimChoice: "self",
      standaardClaimNoYellowShampoo: '',
      standaardClaimNoYellowConditioner: '',
      standaardClaimRepairShampoo: '',
      standaardClaimRepairConditioner: '',
      standaardClaimRepairMask: '',
      standaardClaimColorShampoo: '',
      standaardClaimColorConditioner: '',
      standaardClaimColorMask: '',
      standaardClaimCurlyGirlShampoo: '',
      standaardClaimCurlyGirlConditioner: '',
      standaardClaimCurlyGirlMask: '',
      standaardClaimMannenShampoo: '',
      standaardClaimHaarserum: '',
      standaardClaimHaarlak: '',
      standaardClaimMousse: '',
      standaardClaimDroogShampoo: ''
    }
    
    updateFormData(updates)
    
    try {
      localStorage.setItem("salonid:claimChoice", "self")
      localStorage.setItem("salonid:dateISO", new Date().toISOString())
    } catch {}
    
    queueMicrotask(() => goToStep('slide39'))
  }

  return (
    <SlideContainer width="wide">
      <section>
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 text-left mb-6">
            Selecteer de claims voor jouw producten
          </h2>

          <div className="max-w-[760px] space-y-4">
            <p className="text-gray-700 text-left leading-relaxed">
              Nu gaan we beginnen met het kiezen van de claims voor jouw producten! Op basis van grondig onderzoek hebben
              wij de beste selecties voor jou samengesteld. <span className="underline font-semibold">We adviseren je onze keuze te volgen.</span>
            </p>
            <p className="text-gray-700 text-left leading-relaxed">
              Hieronder kun je zien welke claims worden aanbevolen door SalonID.
            </p>
            <p className="text-gray-700 text-left leading-relaxed">Wil je liever zelf kiezen? Dat kan natuurlijk ook!</p>
          </div>
        </div>

        {/* Choice cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8 mb-12">
          {/* SalonID Choice - Auto-fill 16 claims */}
          <button
            type="button"
            className={`relative border-2 rounded-xl p-6 transition-all duration-300 ease-out hover:shadow-xl hover:scale-105 hover:-translate-y-1 ${
              selected === "SalonID" ? "border-black shadow-xl scale-105 -translate-y-1" : "border-gray-200 hover:border-gray-400"
            }`}
            onClick={() => handleOptionSelect("SalonID")}
          >
            <div className="bg-black text-white text-center py-3 rounded-lg">
              <span className="font-semibold">Keuze door SalonID</span>
            </div>
            {selected === "SalonID" && (
              <div className="absolute top-4 right-4 z-10 flex items-center justify-center w-8 h-8 bg-white rounded-full shadow-lg pointer-events-none">
                <div className="w-4 h-4 bg-gray-900 rounded-full"></div>
              </div>
            )}
          </button>

          {/* Self Choice - Manual claim selection */}
          <button
            type="button"
            className={`relative border-2 rounded-xl p-6 transition-all duration-300 ease-out hover:shadow-xl hover:scale-105 hover:-translate-y-1 ${
              selected === "self" ? "border-black shadow-xl scale-105 -translate-y-1" : "border-gray-200 hover:border-gray-400"
            }`}
            onClick={() => handleOptionSelect("self")}
          >
            <div className="bg-gray-800 text-white text-center py-3 rounded-lg">
              <span className="font-semibold">Ik bepaal zelf</span>
            </div>
            {selected === "self" && (
              <div className="absolute top-4 right-4 z-10 flex items-center justify-center w-8 h-8 bg-white rounded-full shadow-lg pointer-events-none">
                <div className="w-4 h-4 bg-gray-900 rounded-full"></div>
              </div>
            )}
          </button>
        </div>

        {/* Confirmation Dialog */}
        {showConfirmDialog && (
          <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-white/10">
            <div className="bg-white rounded-xl p-6 max-w-md mx-4 shadow-xl">
              <h3 className="text-xl font-semibold mb-4">Weet je het zeker?</h3>
              <p className="text-gray-700 mb-6">
                SalonID heeft de meest gekozen keuzes geselecteerd. Weet je zeker dat je verder wilt gaan?
              </p>
              <div className="flex gap-4 justify-between">
                <button
                  type="button"
                  onClick={() => {
                    setShowConfirmDialog(false)
                    handleOptionSelect("SalonID")
                  }}
                  className="flex-1 px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors font-semibold text-center"
                >
                  Keuze door SalonID
                </button>
                <button
                  type="button"
                  onClick={handleConfirmSelfChoice}
                  className="flex-1 px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors font-semibold text-center"
                >
                  Ja ik bepaal zelf
                </button>
              </div>
            </div>
          </div>
        )}

        {/* read-only recommended claims (accordion) */}
        <div className="p-4">
          {Object.keys(claimsData).map((line) => (
            <ExpandableSection key={line} title={line} isOpen={openSection === line} onToggle={() => toggleSection(line)}>
              <div className="space-y-3">
                {Object.entries(claimsData[line]).map(([productType, claim], index) => {
                  // Only show products that have claims
                  if (!claim) return null
                  
                  return (
                    <div 
                      key={productType} 
                      className="space-y-1 transform transition-all duration-300 ease-out"
                      style={{
                        transitionDelay: `${index * 50}ms`,
                        opacity: openSection === line ? 1 : 0,
                        transform: openSection === line ? 'translateX(0)' : 'translateX(-10px)'
                      }}
                    >
                      <div className="space-y-1">
                        <p className="font-bold text-gray-900">{productType}</p>
                        <p className="text-gray-700 hover:text-gray-900 transition-colors duration-200 ml-4">{claim}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </ExpandableSection>
          ))}
        </div>
      </section>
    </SlideContainer>
  )
}