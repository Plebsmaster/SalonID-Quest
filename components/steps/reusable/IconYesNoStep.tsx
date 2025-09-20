"use client"

import React from "react"
import { CheckCircle, XCircle } from "lucide-react"
import { SlideContainer } from "@/components/ui/slide-container"
import { getTypographyClasses } from "@/lib/typography"
import { useWizard } from "@/lib/form/wizard-context"
import type { StepProps } from "@/lib/form/steps"
import type { FormData } from "@/lib/form/schema"
import type { IconYesNoConfig } from "@/lib/form/step-config"

interface IconYesNoStepProps extends StepProps {
  config: IconYesNoConfig
}

export default function IconYesNoStep({
  onNext,
  updateFormData,
  formData,
  config
}: IconYesNoStepProps) {
  const { goToStep } = useWizard()
  
  const handleChoice = (choice: 'yes' | 'no') => {
    const option = choice === 'yes' ? config.yesOption : config.noOption
    
    // Update form data with the choice
    // Use proper field mapping based on configuration
    const updates: any = {}
    
    if (config.dbColumn === 'iconChoice') {
      updates.iconChoice = option.dbValue
      updates.selectedIcon = option.dbValue === 'with-icon'  // Original logic from Slide9
    } else if (config.dbColumn === 'Icoon ja/nee') {
      updates.icoonJaNee = option.dbValue
    }
    
    updateFormData(updates as any)
    
    // Navigate directly to avoid race condition with state updates
    // Use goToStep to ensure deterministic navigation based on config
    setTimeout(() => {
      goToStep(option.nextSlide)
    }, 50) // Small delay to ensure state is committed
  }
  
  return (
    <SlideContainer width="standard">
      <section>
        <div className="text-center mb-12">
          <h2 className={getTypographyClasses("title", { alignment: "center" })}>
            {config.title}
          </h2>
          {config.subtitle && (
            <p className={getTypographyClasses("subtitle", { alignment: "center" })}>
              {config.subtitle}
            </p>
          )}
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
                  {config.yesOption.text}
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
                  {config.noOption.text}
                </h3>
                <p className="text-gray-600">
                  Houd het minimalistisch zonder icoon
                </p>
              </div>
            </div>
            
            <div className="absolute inset-x-0 bottom-0 h-1 bg-gray-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300" />
          </button>
        </div>
        
        {config.description && (
          <div className="mt-12 max-w-2xl mx-auto">
            <p className={getTypographyClasses("paragraph", { alignment: "center" })}>
              {config.description}
            </p>
          </div>
        )}
      </section>
    </SlideContainer>
  )
}