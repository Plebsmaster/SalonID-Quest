"use client"

import React from "react"
import { CheckCircle, XCircle } from "lucide-react"
import { SlideContainer } from "@/components/ui/slide-container"
import { getTypographyClasses } from "@/lib/typography"
import { useWizard } from "@/lib/form/wizard-context"
import type { StepProps } from "@/lib/form/steps"
import type { FormData } from "@/lib/form/schema"

export default function IconChoiceStep({
  onNext,
  updateFormData,
  formData,
}: StepProps) {
  const { goToStep } = useWizard()
  
  // Detect style context to determine behavior
  const isElegant = formData.style === 'elegant'
  
  // Style-specific configuration
  const config = isElegant ? {
    dbField: 'iconChoice',
    yesValue: 'with-icon',
    noValue: 'without-icon',
    yesNextSlide: 'icon-selection', // Elegant goes to slide10 (icon-selection)
    noNextSlide: 'slide21'
  } : {
    dbField: 'icoonJaNee', 
    yesValue: 'met-icoon',
    noValue: 'zonder-icoon',
    yesNextSlide: 'slide20', // Modern goes to slide20
    noNextSlide: 'slide21'
  }
  
  const handleChoice = (choice: 'yes' | 'no') => {
    // Update form data based on style context
    const updates: any = {}
    
    if (isElegant) {
      updates.iconChoice = choice === 'yes' ? config.yesValue : config.noValue
      updates.selectedIcon = choice === 'yes'  // Original logic from Slide9
    } else {
      updates.icoonJaNee = choice === 'yes' ? config.yesValue : config.noValue
    }
    
    updateFormData(updates as any)
    
    // Navigate directly to avoid race condition with state updates
    const nextSlide = choice === 'yes' ? config.yesNextSlide : config.noNextSlide
    setTimeout(() => {
      goToStep(nextSlide)
    }, 50) // Small delay to ensure state is committed
  }
  
  return (
    <SlideContainer width="standard">
      <section>
        <div className="text-center mb-12">
          <h2 className={getTypographyClasses("title", { alignment: "center" })}>
            Wil je een icoon toevoegen?
          </h2>
          <p className={getTypographyClasses("subtitle", { alignment: "center" })}>
            Kies of je een icoon wilt gebruiken voor je producten
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Met icoon option */}
          <button
            type="button"
            className="group relative overflow-hidden rounded-xl border-2 border-gray-200 hover:border-black transition-all duration-300 hover:shadow-lg hover:scale-105 p-8"
            onClick={() => handleChoice('yes')}
          >
            <div className="flex flex-col items-center space-y-4">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle className="w-12 h-12 text-green-600" />
              </div>
              
              <div className="space-y-2 text-center">
                <h3 className="text-xl font-bold text-gray-900">
                  Met icoon
                </h3>
                <p className="text-gray-600">
                  Voeg een icoon toe aan je producten voor extra herkenning
                </p>
              </div>
            </div>
            
            <div className="absolute inset-x-0 bottom-0 h-1 bg-green-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300" />
          </button>

          {/* Zonder icoon option */}
          <button
            type="button"
            className="group relative overflow-hidden rounded-xl border-2 border-gray-200 hover:border-black transition-all duration-300 hover:shadow-lg hover:scale-105 p-8"
            onClick={() => handleChoice('no')}
          >
            <div className="flex flex-col items-center space-y-4">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center">
                <XCircle className="w-12 h-12 text-gray-600" />
              </div>
              
              <div className="space-y-2 text-center">
                <h3 className="text-xl font-bold text-gray-900">
                  Zonder icoon
                </h3>
                <p className="text-gray-600">
                  Houd het minimalistisch zonder icoon
                </p>
              </div>
            </div>
            
            <div className="absolute inset-x-0 bottom-0 h-1 bg-gray-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300" />
          </button>
        </div>
        
        <div className="mt-12 max-w-2xl mx-auto">
          <p className={getTypographyClasses("paragraph", { alignment: "center" })}>
            Iconen kunnen helpen bij het herkennen van producten en geven een visuele identiteit aan je lijn.
          </p>
        </div>
      </section>
    </SlideContainer>
  )
}