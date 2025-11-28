"use client"

import React, { useEffect } from "react"
import { useWizard } from "@/lib/form/wizard-context"
import { SlideContainer } from "@/components/ui/slide-container"
import { ResponsiveCarousel } from "@/components/ui/responsive-carousel"
import { getTypographyClasses } from "@/lib/typography"
import { preloadImages } from "@/lib/utils/image-preloader"
import { getStepImages } from "@/lib/form/image-registry"
import { getStepConfigWithAlias } from "@/lib/form/step-config"
import type { StepProps } from "@/lib/form/steps"

/**
 * Unified Color Choice Step Component
 * 
 * Consolidated component that handles all color choice functionality.
 * Loads configuration and renders the complete color selection interface.
 * This replaces the previous UnifiedColorChoiceStep + ColorChoiceStep architecture.
 */
export default function UnifiedColorChoiceStep(props: StepProps & { stepId?: string }) {
  const { formData, updateFormData, goToStep } = useWizard()
  
  useEffect(() => {
    const nextImages = [
      ...getStepImages('icon-choice-unified'),
      ...getStepImages('icon-selection-unified'),
    ]
    if (nextImages.length > 0) {
      preloadImages(nextImages).catch(console.warn)
    }
  }, [])
  
  // Use the stepId prop to determine which configuration to load
  const stepIdToUse = props.stepId || 'slide6'
  
  // Get the configuration based on the step ID
  const config = getStepConfigWithAlias(stepIdToUse) || 
                 getStepConfigWithAlias('color-scheme')
  
  // Error fallback - should never happen if config is set up correctly
  if (!config || config.type !== 'color-choice') {
    console.error('[UnifiedColorChoiceStep] No valid color-choice config found:', { config })
    return (
      <div className="p-8 text-center">
        <h2 className="text-2xl font-bold text-red-600 mb-4">Configuration Error</h2>
        <p className="text-gray-600">
          Color selection configuration is missing. Please check step-config.ts
        </p>
      </div>
    )
  }
  
  // Template 3 detection logic - using actual form field values
  // Modern 3.1 and 3.2 should also show 3 color options like Template 3
  const isTemplate3 = (
    formData.elegantStyle === 'elegant3' ||
    formData.modernStyle === 'modern3' ||
    formData.styleVariant === 'Modern 3.1' ||
    formData.styleVariant === 'Modern 3.2'
  )
  
  // Determine which image prefix to use based on style selection
  const getImagePrefix = () => {
    // Check for specific Modern 3.1 and 3.2 variants first (stored in styleVariant field)
    if (formData.styleVariant === 'Modern 3.1') {
      return 'M3.1'  // Modern 3.1: M3.1-Black, M3.1, M3.1-White
    }
    if (formData.styleVariant === 'Modern 3.2') {
      return 'M3.2'  // Modern 3.2: M3.2-Black, M3.2, M3.2-White
    }
    if (isTemplate3) {
      return 'E3'  // Template 3 (elegant3 or modern3): E3-Black, E3, E3-White
    }
    if (formData.elegantStyle) {
      return 'E4'  // Elegant styles (not template 3): E4-Black, E4
    }
    if (formData.modernStyle) {
      return 'M4'  // Modern styles (not template 3): M4-Black, M4
    }
    return 'E3'  // Fallback to E3 if no style detected yet
  }
  
  const imagePrefix = getImagePrefix()
  
  // Get options based on template (3 options for Template 3, otherwise filter to 2)
  const getOptionsForTemplate = () => {
    const baseOptions = config.options
    
    if (isTemplate3) {
      // For Template 3: Show all 3 options from config (including white)
      return baseOptions
    } else {
      // For other templates: Show only first 2 options (Zwart, Kleur)
      return baseOptions.slice(0, 2)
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
      // If user selected 'Kleur' (color), go to color-palette (which uses slide8 for both elegant and modern)
      if (colorChoice === 'Kleur') {
        // CONSOLIDATED: Always route to color-palette - let step registry handle template-specific logic
        return 'color-palette'
      }
      // For Zwart (black) or Wit (white), route to unified icon selection
      // Both elegant and modern now use the same unified component
      return 'icon-choice-unified'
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

  // Convert effective options to carousel format with dynamic image paths
  const carouselOptions = effectiveOptions.map(option => {
    // Build dynamic image path based on imagePrefix and color option
    let imageSrc = option.imageSrc // fallback to config default
    
    if (option.key === 'Zwart') {
      imageSrc = `/img/slide6/${imagePrefix}-Black.webp`
    } else if (option.key === 'Kleur') {
      imageSrc = `/img/slide6/${imagePrefix}.webp`
    } else if (option.key === 'Wit') {
      imageSrc = `/img/slide6/${imagePrefix}-White.webp`
    }
    
    return {
      key: option.key,
      label: option.text,
      imageSrc,
      alt: option.alt || `${option.text} color scheme`
    }
  })

  return (
    <SlideContainer width="extraWide">
      <section>
        <h2 className={getTypographyClasses("title", { alignment: "left" })}>
          Let op!
        </h2>

          <div className="max-w-[760px] space-y-4 mb-6">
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
          onItemClick={(key: string) => {
            const selectedOption = effectiveOptions.find(opt => opt.key === key)
            if (selectedOption) {
              handleChooseColor(selectedOption.key)
            }
          }}
          columns={2}
        />
      </section>
    </SlideContainer>
  )
}