"use client"

import React, { useState } from "react"
import { SlideContainer } from "@/components/ui/slide-container"
import { ResponsiveCarousel } from "@/components/ui/responsive-carousel"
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
  
  // Get current selection based on config dbColumn
  const getCurrentSelection = () => {
    if (config.dbColumn === 'iconChoice') {
      const iconChoice = formData.iconChoice
      return iconChoice === 'with-icon' ? 'yes' : iconChoice === 'without-icon' ? 'no' : null
    } else if (config.dbColumn === 'Icoon ja/nee') {
      const icoonJaNee = formData.icoonJaNee
      return icoonJaNee === 'met-icoon' ? 'yes' : icoonJaNee === 'zonder-icoon' ? 'no' : null
    }
    return null
  }
  
  const [selectedChoice, setSelectedChoice] = useState<'yes' | 'no' | null>(getCurrentSelection())

  const handleChoice = (choice: 'yes' | 'no') => {
    setSelectedChoice(choice)
    const option = choice === 'yes' ? config.yesOption : config.noOption
    
    // Update form data with the choice
    // Use proper field mapping based on configuration
    const updates: any = {}
    
    if (config.dbColumn === 'iconChoice') {
      updates.iconChoice = option.dbValue
      updates.selectedIcon = option.dbValue === 'with-icon'  // Original logic from Slide9
    } else if (config.dbColumn === 'Icoon ja/nee') {
      updates.icoonJaNee = option.dbValue
      updates.selectedIcon = choice === 'yes'  // Fix: Set selectedIcon for modern branch too
    }
    
    updateFormData(updates as any)
    
    // Navigate immediately like Slide2 pattern - no setTimeout needed
    goToStep(option.nextSlide)
  }

  // Use existing images from slide19 directory 
  const carouselItems = [
    {
      key: "yes",
      label: config.yesOption.text,
      imageSrc: "/img/slide19/icon-with.png", // Existing image
      alt: `${config.yesOption.text} option`
    },
    {
      key: "no", 
      label: config.noOption.text,
      imageSrc: "/img/slide19/icon-without.png", // Existing image
      alt: `${config.noOption.text} option`
    }
  ]

  return (
    <SlideContainer width="wide">
      <section>
        <div className="mb-8">
          <h2 className={getTypographyClasses("title", { alignment: "left" })}>
            {config.title}
          </h2>
          <div className="max-w-2xl space-y-4">
            {config.subtitle && (
              <p className={getTypographyClasses("paragraph", { alignment: "left" })}>
                {config.subtitle}
              </p>
            )}
            <p className={getTypographyClasses("paragraph", { alignment: "left" })}>
              <strong>Met icoon:</strong> Voeg een icoon toe aan je producten voor extra herkenning en visuele impact.
            </p>
            <p className={getTypographyClasses("paragraph", { alignment: "left" })}>
              <strong>Zonder icoon:</strong> Houd het minimalistisch en laat de tekst voor zich spreken.
            </p>
            <p className={getTypographyClasses("cardDescription", { alignment: "left" })}>
              Klik op <strong>Met icoon</strong> of <strong>Zonder icoon</strong> om je keuze te maken.
            </p>
          </div>
        </div>

        <ResponsiveCarousel
          items={carouselItems}
          selectedItem={selectedChoice}
          onItemClick={(choice) => handleChoice(choice as 'yes' | 'no')}
          columns={2}
        />
        
        {config.description && (
          <div className="mt-8 max-w-2xl mx-auto">
            <p className={getTypographyClasses("paragraph", { alignment: "center" })}>
              {config.description}
            </p>
          </div>
        )}
      </section>
    </SlideContainer>
  )
}