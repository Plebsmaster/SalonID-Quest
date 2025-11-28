"use client"

import React, { useState } from "react"
import { Plus, Minus, AlertTriangle } from "lucide-react"
import { SlideContainer } from "@/components/ui/slide-container"
import type { StepProps } from "@/lib/form/steps"

type Choice = "salonid" | "self"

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

type Props = StepProps & {
  // optional: prefilled choice from outside
  selectedOption?: Choice | null
}

const productsData: Record<string, Record<string, string>> = {
  "No Yellow lijn": {
    Shampoo: "No Yellow Shampoo",
    Conditioner: "No Yellow Conditioner",
  },
  "Repair lijn": {
    Shampoo: "Repair Shampoo",
    Conditioner: "Repair Conditioner",
    Mask: "Repair Mask",
  },
  "Color lijn": {
    Shampoo: "Color Shampoo",
    Conditioner: "Color Conditioner",
    Mask: "Color Mask",
  },
  "Curly Girl lijn": {
    Shampoo: "Curly Girl Shampoo",
    Conditioner: "Curly Girl Conditioner",
    Mask: "Curly Girl Mask",
  },
  "Mannen lijn": {
    "Mannen Shampoo": "Strong Men Shampoo",
  },
  Treatment: {
    Haarserum: "Keratin Haarserum",
    "Leave-in Conditioner": "Hydra Leave-In Conditioner",
  },
  
  "Styling Sprays": {
    Haarlak: "Strong Hairspray",
    Mousse: "Volume Mousse",
    Droogshampoo: "Deluxe Dry Shampoo",
  },

  "Styling Products": {
    Gel: "Volume Gel",
    "Texture Paste": "Matte Texture Paste",
    "Fiber Paste": "Shaping Fiber",
    "Cream Paste": "Styling Cream",
  },
}

export default function Slide21({
  onBack,
  onNext,
  updateFormData,
  formData,
  selectedOption: externalSelected,
}: Props) {
  const [openSection, setOpenSection] = useState<string | null>(null)
  const [localSelected, setLocalSelected] = useState<Choice | null>(externalSelected ?? formData.productNamingChoice ?? null)
  const [showConfirmDialog, setShowConfirmDialog] = useState(false)
  const selected = (externalSelected ?? formData.productNamingChoice ?? localSelected) as Choice | null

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
      productNamingChoice: option,
    }

    // Auto-fill product names when SalonID is chosen
    if (option === "salonid") {
      updates.naamNoYellowShampoo = "1. No Yellow Shampoo"
      updates.naamNoYellowConditioner = "1. No Yellow Conditioner"
      updates.naamRepairShampoo = "1. Repair Shampoo"
      updates.naamRepairConditioner = "1. Repair Conditioner"
      updates.naamColorShampoo = "1. Color Shampoo"
      updates.naamColorConditioner = "1. Color Conditioner"
      updates.naamHaarlak = "1. Strong Hairspray"
      updates.naamMousse = "1. Volume Mousse"
      updates.naamDroogshampoo = "1. Deluxe Dry Shampoo"
      updates.naamRepairMask = "1. Repair Mask"
      updates.naamColorMask = "1. Color Mask"
      updates.naamCurlyGirlShampoo = "1. Curly Girl Shampoo"
      updates.naamCurlyGirlConditioner = "1. Curly Girl Conditioner"
      updates.naamCurlyGirlMask = "1. Curly Girl Mask"
      updates.naamGel = "1. Volume Gel"
      updates.naamTexturePaste = "1. Matte Texture Paste"
      updates.naamFiberPaste = "1. Shaping Fiber"
      updates.naamCreamPaste = "1. Styling Cream"
      updates.naamMannenShampoo = "1. Strong Men Shampoo"
      updates.naamHaarserum = "1. Keratin Haarserum"
      updates.naamLeavein = "1. Hydra Leave-In Conditioner"
    }

    // persist in global form state
    updateFormData(updates)

    // optional localStorage (kept from template)
    try {
      localStorage.setItem("salonid:namingChoice", option)
      localStorage.setItem("salonid:dateISO", new Date().toISOString())
    } catch {}
    // Navigation happens via Doorgaan button - no auto-navigation
  }

  const handleConfirmSelfChoice = () => {
    setShowConfirmDialog(false)
    setLocalSelected("self")
    
    const updates: any = {
      productNamingChoice: "self",
    }
    
    updateFormData(updates)
    
    try {
      localStorage.setItem("salonid:namingChoice", "self")
      localStorage.setItem("salonid:dateISO", new Date().toISOString())
    } catch {}
    // Navigation happens via Doorgaan button - no auto-navigation
  }

  const productLines = Object.keys(productsData)

  return (
    <SlideContainer width="wide">
      <section>
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 text-left mb-6">Selecteer de namen voor jouw producten</h2>

          <div className="max-w-[760px] space-y-4">
            <p className="text-gray-700 text-left leading-relaxed">
              Nu gaan we beginnen met het kiezen van de namen voor jouw producten! Op basis van grondig onderzoek hebben
              wij de beste selecties voor jou samengesteld. <span className="underline font-semibold">We adviseren je onze keuze te volgen.</span>
            </p>
            <p className="text-gray-700 text-left leading-relaxed">
              Hieronder kun je zien welke benamingen worden aanbevolen door SalonID.
            </p>
            <p className="text-gray-700 text-left leading-relaxed">Wil je liever zelf kiezen? Dat kan natuurlijk ook!</p>
          </div>
        </div>

        {/* choice cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8 mb-12">
          {/* SalonID Choice */}
          <button
            type="button"
            className={`relative border-2 rounded-xl p-6 transition-all duration-300 ease-out hover:shadow-xl hover:scale-105 hover:-translate-y-1 ${
              selected === "salonid" ? "border-black shadow-xl scale-105 -translate-y-1" : "border-gray-200 hover:border-gray-400"
            }`}
            onClick={() => handleOptionSelect("salonid")}
          >
            <div className="bg-black text-white text-center py-3 rounded-lg">
              <span className="font-semibold">Keuze door SalonID</span>
            </div>
            {selected === "salonid" && (
              <div className="absolute top-4 right-4 z-10 flex items-center justify-center w-8 h-8 bg-white rounded-full shadow-lg pointer-events-none">
                <div className="w-4 h-4 bg-gray-900 rounded-full"></div>
              </div>
            )}
          </button>

          {/* Self Choice */}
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
                    handleOptionSelect("salonid")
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

        {/* read-only recommended naming (accordion) */}
        <div className="p-4">
          {productLines.map((line) => (
            <ExpandableSection key={line} title={line} isOpen={openSection === line} onToggle={() => toggleSection(line)}>
              <div className="space-y-3">
                {Object.entries(productsData[line]).map(([productType, productName], index) => (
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
                      <p className="text-gray-700 hover:text-gray-900 transition-colors duration-200 ml-4">{productName}</p>
                    </div>
                  </div>
                ))}
              </div>
            </ExpandableSection>
          ))}
        </div>
      </section>
    </SlideContainer>
  )
}