"use client"

import { useState, useEffect, useMemo } from "react"
import { SlideContainer } from "@/components/ui/slide-container"
import { getTypographyClasses } from "@/lib/typography"
import { claimsConfig } from "@/lib/claims-config"
import type { StepProps } from "@/lib/form/steps"

/**
 * Unified Claims Step Component
 * 
 * This component handles all claims selection slides (39-45) using configuration-driven approach.
 * It dynamically loads the appropriate claims configuration based on the current step
 * and provides a consistent UI for selecting product claims.
 * 
 * The component follows the same pattern as UnifiedIngredientStep and ProductNamingStep,
 * determining the current slide from form data and loading the corresponding configuration.
 */
export default function UnifiedClaimsStep({ updateFormData, formData, ...props }: StepProps & { stepId?: string }) {
  // Use the stepId prop passed from StepRenderer (which is the displayedStepId)
  // This ensures content doesn't change until fade animation completes
  const stepIdFromProps = props.stepId
  
  // Determine which claims slide we're on
  let stepKey = 'slide39' // Default fallback
  
  const claimsSlides = ['slide39', 'slide40', 'slide41', 'slide42', 'slide43', 'slide44', 'slide45']
  if (stepIdFromProps && claimsSlides.includes(stepIdFromProps)) {
    stepKey = stepIdFromProps
  }
  
  // Get the configuration for this specific slide
  const config = claimsConfig[stepKey]
  
  if (!config) {
    console.error(`[UnifiedClaimsStep] No configuration found for step: ${stepKey}`)
    return null
  }

  // Function to create numbered claim format
  const formatClaimWithNumber = (claim: string, index: number): string => {
    return `${index + 1}. ${claim}`
  }

  // Initialize state with type based on the config
  const getInitialSelections = () => {
    const selections: Record<string, string> = {}
    config.sections.forEach(section => {
      // Check if formData already has selections for this slide
      // Use any type to access dynamic keys on formData
      const existingData = (formData as any)[config.formDataKey] as Record<string, string> | undefined
      // Always default to the first claim if no selection exists
      selections[section.key] = existingData?.[section.key] || formatClaimWithNumber(section.claims[0], 0)
    })
    return selections
  }

  const [selectedClaims, setSelectedClaims] = useState<Record<string, string>>(getInitialSelections)

  // Reset selections when stepKey changes to ensure correct defaults for each slide
  useEffect(() => {
    const newSelections: Record<string, string> = {}
    config.sections.forEach(section => {
      // Check if formData already has selections for this slide
      const existingData = (formData as any)[config.formDataKey] as Record<string, string> | undefined
      // Always default to the first claim if no selection exists
      newSelections[section.key] = existingData?.[section.key] || formatClaimWithNumber(section.claims[0], 0)
    })
    setSelectedClaims(newSelections)
  }, [stepKey, config]) // Reset when step or config changes

  // Smart persistence - ensure defaults are always set on mount
  useEffect(() => {
    // Use any type to access dynamic keys on formData
    const existingData = (formData as any)[config.formDataKey] as Record<string, string> | undefined
    const defaults: Record<string, string> = {}
    const updates: Record<string, any> = {}
    let needsUpdate = false
    
    config.sections.forEach(section => {
      const existingValue = existingData?.[section.key]
      const defaultValue = formatClaimWithNumber(section.claims[0], 0)
      
      // Use existing value if available, otherwise use default
      defaults[section.key] = existingValue || defaultValue
      
      // Check if we need to update formData
      if (!existingValue || existingValue === '') {
        updates[section.fieldName] = defaultValue
        needsUpdate = true
      } else {
        updates[section.fieldName] = existingValue
      }
    })
    
    // Always update the grouped key
    updates[config.formDataKey] = defaults
    
    if (needsUpdate) {
      updateFormData(updates)
    }
  }, [stepKey, config]) // Run when step or config changes to set defaults

  // Check if all products have selections
  const isComplete = useMemo(() => {
    return config.sections.every(section => selectedClaims[section.key] && selectedClaims[section.key] !== '')
  }, [selectedClaims, config.sections])

  const handleClaimSelect = (sectionKey: string, claim: string, index: number) => {
    const formattedClaim = formatClaimWithNumber(claim, index)
    const newSelections = { ...selectedClaims, [sectionKey]: formattedClaim }
    setSelectedClaims(newSelections)

    // Build updates object with both the grouped data and individual fields
    const updates: Record<string, any> = {
      [config.formDataKey]: newSelections
    }
    
    // Add individual field updates
    config.sections.forEach(section => {
      if (section.key === sectionKey) {
        updates[section.fieldName] = formattedClaim
      } else {
        updates[section.fieldName] = newSelections[section.key]
      }
    })
    
    updateFormData(updates)

    // Persist to localStorage (following original pattern)
    try {
      const section = config.sections.find(s => s.key === sectionKey)
      if (section) {
        const storageKey = section.fieldName.replace('standaardClaim', '')
        localStorage.setItem(`salonid:${storageKey}Claim`, formattedClaim)
        localStorage.setItem("salonid:dateISO", new Date().toISOString())
      }
    } catch (error) {
      // localStorage not available, continue silently
    }
  }

  return (
    <SlideContainer width="wide">
      <section>
        <div className="mb-8">
          <h2 className={getTypographyClasses("title", { alignment: "left" })}>
            {config.title}
          </h2>
          <div className="max-w-[760px] space-y-4">
            <p className={getTypographyClasses("paragraph", { alignment: "left" })}>
              {config.description}
            </p>
            {config.instructions && (
              <p className={getTypographyClasses("cardDescription", { alignment: "left" })}>
                {config.instructions}
              </p>
            )}
          </div>
        </div>

        <div className="space-y-8">
          {config.sections.map((section) => (
            <div key={section.key}>
              <h3 className="text-xl font-bold text-gray-900 text-left mb-4">{section.title}</h3>
              
              <div className="space-y-3">
                {section.claims.map((claim, index) => {
                  const formattedClaim = formatClaimWithNumber(claim, index)
                  const isSelected = selectedClaims[section.key] === formattedClaim
                  return (
                    <div
                      key={`${section.key}-${index}`}
                      className={`p-4 rounded-lg border cursor-pointer transition-all hover:shadow-sm hover:scale-105 ${
                        isSelected ? "border-black bg-gray-50" : "border-gray-300 hover:border-gray-400"
                      }`}
                      onClick={() => handleClaimSelect(section.key, claim, index)}
                    >
                      <div className="flex justify-between items-center">
                        <div className="flex items-center space-x-3">
                          <div className="text-gray-800 font-medium">{`${index + 1}. ${claim}`}</div>
                        </div>
                        {isSelected && (
                          <div className="w-3 h-3 rounded-full bg-black flex-shrink-0" />
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Progress indicator */}
        <div className="mt-8 text-center">
          <p className="text-sm text-gray-600">
            {isComplete 
              ? config.sections.length === 1 
                ? "Claim geselecteerd - klik op 'Doorgaan' om verder te gaan"
                : `Alle ${config.sections.length} claims geselecteerd - klik op 'Doorgaan' om verder te gaan`
              : config.sections.length === 1
                ? "Selecteer een claim om door te gaan"
                : `Selecteer claims voor alle ${config.sections.length} producten om door te gaan`
            }
          </p>
        </div>
      </section>
    </SlideContainer>
  )
}