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
  
  // Get options based on template (3 options for Template 3, otherwise use config)
  const getOptionsForTemplate = () => {
    // If this is slide16 and it's Template 3, show all 3 options
    if (config.id === 'slide16' && isTemplate3) {
      return [
        {
          key: 'Zwart',
          text: 'Zwart',
          description: 'Kies voor een krachtige en stijlvolle uitstraling met diepzwarte accenten. Perfect voor een moderne en strakke look.',
          imageSrc: '/img/slide16/black.jpg'
        },
        {
          key: 'Kleur',
          text: 'Kleur',
          description: 'Voeg dynamiek toe met een volledig kleurenpalnet dat je ontwerp levendiger en opvallender maakt.',
          imageSrc: '/img/slide16/color.jpg'
        },
        {
          key: 'Wit',
          text: 'Wit',
          description: 'Kies voor een frisse en verfijnde uitstraling met zuivere witte tinten. Deze optie straalt eenvoud en rust uit.',
          imageSrc: '/img/slide17/white.jpg'
        }
      ]
    }
    // Otherwise use the configured options
    return config.options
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
    
    // Smart navigation: Skip slide17 for Template 3 when on slide16
    const getNextSlide = () => {
      if (config.id === 'slide16' && isTemplate3) {
        // For Template 3, go directly to color-palette, skipping slide17
        return 'color-palette'
      }
      // Otherwise use the configured next slide
      return config.nextSlide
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