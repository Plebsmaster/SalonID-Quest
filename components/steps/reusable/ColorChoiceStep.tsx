"use client"

import React from "react"
import { useWizard } from "@/lib/form/wizard-context"
import { SlideContainer } from "@/components/ui/slide-container"
import { ResponsiveCarousel } from "@/components/ui/responsive-carousel"
import { getTypographyClasses } from "@/lib/typography"
import type { StepProps } from "@/lib/form/steps"
import type { ColorChoiceConfig } from "@/lib/form/step-config"

interface ColorChoiceStepProps extends StepProps {
  config: ColorChoiceConfig
}

export default function ColorChoiceStep({
  onNext,
  config
}: ColorChoiceStepProps) {
  const { formData, updateFormData, goToStep } = useWizard()
  
  // Template 3 detection logic - using actual form field values
  const isTemplate3 = (
    formData.elegantStyle === 'elegant3' ||
    formData.modernStyle === 'modern3'
  )
  
  // DEBUG: Log Template 3 detection in ColorChoiceStep
  console.log('🟡 COLOR-SCHEME STEP - Template3:', isTemplate3, 'elegantStyle:', formData.elegantStyle, 'modernStyle:', formData.modernStyle)
  
  // Get options based on template (3 options for Template 3, otherwise filter to 2)
  const getOptionsForTemplate = () => {
    if (isTemplate3) {
      // For Template 3: Show all 3 options from config (including white)
      return config.options
    } else {
      // For other templates: Show only first 2 options (Zwart, Kleur)
      return config.options.slice(0, 2)
    }
  }
  
  const effectiveOptions = getOptionsForTemplate()

  const handleChooseColor = (colorChoice: string) => {
    // Update form data with the choice based on configuration
    const updates: any = {}
    
    if (config.dbColumn === 'colorScheme') {
      updates.colorScheme = colorChoice
    } else if (config.dbColumn === 'finalColorChoice') {
      updates.finalColorChoice = colorChoice
    } else if (config.dbColumn === 'kleurZwartWit') {
      updates.kleurZwartWit = colorChoice
    }
    
    updateFormData(updates)
    
    // Smart navigation: Dynamic routing based on style and color choice
    const getNextSlide = () => {
      // TEMPLATE 3 SPECIAL CASE: Always go to color-palette for single-page flow
      if (isTemplate3) {
        return 'color-palette'
      }
      
      // If user selected 'Kleur' (color), go to color-palette (which uses slide8 for both elegant and modern)
      if (colorChoice === 'Kleur') {
        // CONSOLIDATED: Always route to color-palette - let step registry handle template-specific logic
        return 'color-palette'
      }
      // For Zwart (black) or Wit (white), route to appropriate icon selection
      // Elegant uses icon-choice (slide9), Modern uses slide19
      return formData.style === 'elegant' ? 'icon-choice' : 'slide19'
    }
    
    // Navigate to the determined next slide
    setTimeout(() => {
      goToStep(getNextSlide())
    }, 50) // Small delay to ensure state is committed
  }

  // Get the current selection based on the field
  const getCurrentSelection = () => {
    if (config.dbColumn === 'colorScheme') {
      return formData.colorScheme
    } else if (config.dbColumn === 'finalColorChoice') {
      return formData.finalColorChoice
    } else if (config.dbColumn === 'kleurZwartWit') {
      return formData.kleurZwartWit
    }
    return null
  }

  // Convert effective options to carousel format
  const carouselOptions = effectiveOptions.map(option => ({
    key: option.key,
    label: option.text,
    imageSrc: option.imageSrc,
    alt: option.alt || `${option.text} color scheme`
  }))

  return (
    <SlideContainer width="extraWide">
      <section>
        <h2 className={getTypographyClasses("title", { alignment: "left" })}>
          {config.title}
        </h2>

        <div className="max-w-[760px] space-y-4">
          {config.contentType === 'warning' && (
            <>
              <p className={getTypographyClasses("paragraph", { alignment: "left" })}>
                Vanaf dit punt gebruiken we een representatieve afbeelding die kan afwijken van je uiteindelijke ontwerp. Om
                alle ontwerpen te bekijken bezoek je deze pagina{" "}
                <a href="#" className="text-black underline">
                  [Ontwerpen Bekijken]
                </a>
                .
              </p>

              <div className="mb-4">
                <h3 className={getTypographyClasses("subtitle", { alignment: "left" })}>
                  Wat is een representatieve afbeelding?
                </h3>
                <p className={getTypographyClasses("paragraph", { alignment: "left" })}>
                  Dit is een visual die een indruk geeft van hoe het eindproduct eruit zou kunnen zien, maar het is niet het
                  definitieve ontwerp. De afbeelding ondersteunt je bij het visualiseren van je designkeuzes en maakt het
                  selectieproces eenvoudiger.
                </p>
              </div>

              <div className="mb-6">
                <h3 className={getTypographyClasses("subtitle", { alignment: "left" })}>
                  Kleurselectie
                </h3>
                <p className={getTypographyClasses("paragraph", { alignment: "left" })}>
                  Maak je ontwerp persoonlijk door te kiezen tussen{" "}
                  {effectiveOptions.length === 2 
                    ? 'een zwart schema of levendige kleuren.'
                    : `${effectiveOptions.slice(0, -1).map(o => o.text.toLowerCase()).join(', ')} of ${effectiveOptions[effectiveOptions.length - 1].text.toLowerCase()}.`
                  }
                </p>
              </div>
            </>
          )}

          {config.contentType === 'simple' && (
            <>
              <p className={getTypographyClasses("paragraph", { alignment: "left" })}>
                Maak je ontwerp persoonlijk door te kiezen tussen{" "}
                {effectiveOptions.length === 2 
                  ? `${effectiveOptions[0].text.toLowerCase()} of ${effectiveOptions[1].text.toLowerCase()} schema.`
                  : `${effectiveOptions.slice(0, -1).map(o => o.text.toLowerCase()).join(', ')} of ${effectiveOptions[effectiveOptions.length - 1].text.toLowerCase()} schema.`
                }
              </p>
            </>
          )}

          {/* Color descriptions */}
          <div className="space-y-2">
            {effectiveOptions.map(option => (
              <div key={option.key} className={getTypographyClasses("paragraph", { alignment: "left" })}>
                <strong>{option.text}:</strong> {option.description}
              </div>
            ))}
          </div>
        </div>

        <ResponsiveCarousel
          items={carouselOptions}
          selectedItem={getCurrentSelection()}
          onItemClick={handleChooseColor}
          columns={effectiveOptions.length === 3 ? 3 : 2}
        />
      </section>
    </SlideContainer>
  )
}