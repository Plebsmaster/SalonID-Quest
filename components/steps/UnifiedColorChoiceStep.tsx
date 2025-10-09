"use client"

import React from "react"
import { useWizard } from "@/lib/form/wizard-context"
import { SlideContainer } from "@/components/ui/slide-container"
import { ResponsiveCarousel } from "@/components/ui/responsive-carousel"
import { getTypographyClasses } from "@/lib/typography"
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
  const isTemplate3 = (
    formData.elegantStyle === 'elegant3' ||
    formData.modernStyle === 'modern3'
  )
  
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
        <h2
          className={getTypographyClasses("title", { alignment: "left" })}
          style={{ margin: 0, marginBottom: 12, lineHeight: 1.1 }}
        >
          Let op!
        </h2>

        <div className="max-w-[760px] mb-6">
          {config.contentType === "warning" && (
            <>
              {/* Intro */}
              <p
                className={getTypographyClasses("paragraph", { alignment: "left" })}
                style={{ margin: 0, marginBottom: 14, lineHeight: 1.35 }}
              >
                Vanaf dit punt gebruiken we een representatieve afbeelding die kan afwijken van je uiteindelijke ontwerp.
                Om alle ontwerpen te bekijken bezoek je deze pagina{" "}
                <a
                  href="https://salonid.com/pages/alle-ontwerpen"
                  className="text-black underline"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  [Ontwerpen Bekijken]
                </a>
                .
              </p>

              {/* Blok 1 */}
              <div style={{ marginTop: 0, marginBottom: 16 }}>
                <h3
                  className={getTypographyClasses("subtitle", { alignment: "left" })}
                  style={{ margin: 0, marginBottom: 8, lineHeight: 1.15, fontWeight: 700  }}
                >
                  Wat is een representatieve afbeelding?
                </h3>
                <p
                  className={getTypographyClasses("paragraph", { alignment: "left" })}
                  style={{ margin: 0, lineHeight: 1.35 }}
                >
                  Dit is een visual die een indruk geeft van hoe het eindproduct eruit zou kunnen zien, maar het is niet
                  het definitieve ontwerp. De afbeelding ondersteunt je bij het visualiseren van je designkeuzes en maakt
                  het selectieproces eenvoudiger.
                </p>
              </div>

              {/* Blok 2 — zelfde spacing als blok 1 */}
              <div style={{ marginTop: 0, marginBottom: 16 }}>
                <h3
                  className={getTypographyClasses("subtitle", { alignment: "left" })}
                  style={{ margin: 0, marginBottom: 8, lineHeight: 1.15, fontWeight: 700  }}
                >
                  Kleurselectie
                </h3>
                <p
                  className={getTypographyClasses("paragraph", { alignment: "left" })}
                  style={{ margin: 0, lineHeight: 1.35 }}
                >
                  Maak je ontwerp persoonlijk door te kiezen tussen{" "}
                  {effectiveOptions.length === 2
                    ? "een zwart schema of levendige kleuren."
                    : `${effectiveOptions
                        .slice(0, -1)
                        .map(o => String(o?.text || "").toLowerCase())
                        .join(", ")} of ${String(
                        effectiveOptions[effectiveOptions.length - 1]?.text || ""
                      ).toLowerCase()}.`}
                </p>
              </div>
            </>
          )}

          {config.contentType === "simple" && (
            <>
              <p
                className={getTypographyClasses("paragraph", { alignment: "left" })}
                style={{ margin: 0, marginBottom: 12, lineHeight: 1.35 }}
              >
                Maak je ontwerp persoonlijk door te kiezen tussen{" "}
                {effectiveOptions.length === 2
                  ? `${effectiveOptions[0].text.toLowerCase()} of ${effectiveOptions[1].text.toLowerCase()} schema.`
                  : `${effectiveOptions
                      .slice(0, -1)
                      .map(o => String(o?.text || "").toLowerCase())
                      .join(", ")} of ${String(
                      effectiveOptions[effectiveOptions.length - 1]?.text || ""
                    ).toLowerCase()} schema.`}
              </p>
            </>
          )}

          {/* Color descriptions */}
          <div style={{ marginTop: 8 }}>
            {effectiveOptions.map(option => (
              <div
                key={option.key}
                className={getTypographyClasses("paragraph", { alignment: "left" })}
                style={{ margin: 0, marginBottom: 8, lineHeight: 1.35 }}
              >
                <strong>{option.text}:</strong> {option.description}
              </div>
            ))}
          </div>
        </div>
        <p
          className={getTypographyClasses("cardDescription", { alignment: "left" })}
          style={{ margin: 0, marginTop: 24, marginBottom: 24, lineHeight: 1.35 }}
        >
          Kies het kleurenschema dat bij jouw merk past.
        </p>

        <ResponsiveCarousel
          items={carouselOptions}
          selectedItem={getCurrentSelection()}
          onItemClick={(key: string) => {
            const selectedOption = effectiveOptions.find(opt => opt.key === key);
            if (selectedOption) {
              handleChooseColor(selectedOption.key);
            }
          }}
          columns={2}
        />
      </section>
    </SlideContainer>
  )

}