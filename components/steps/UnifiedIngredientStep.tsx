"use client"

import dynamic from "next/dynamic"
import { useWizard } from "@/lib/form/wizard-context"
import type { StepProps } from "@/lib/form/steps"

// Dynamically import the IngredientSelectionStep component
const IngredientSelectionStep = dynamic(() => import('./IngredientSelectionStep'), {
  ssr: false
})

/**
 * Unified Ingredient Step Component
 * 
 * This component acts as a single entry point for all ingredient selection slides (30-36).
 * It dynamically determines which ingredient slide is currently active based on the wizard context
 * and passes the appropriate stepKey to the IngredientSelectionStep component,
 * which uses that key to load the correct configuration from ingredient-selection-config.ts
 * 
 * This eliminates the need for 7 separate ConsolidatedSlide wrapper components.
 */
export default function UnifiedIngredientStep(props: StepProps) {
  // Get the current step ID from the wizard context
  const { formData } = useWizard()
  
  // Determine the stepKey based on the wizard's internal tracking
  // The __debugCurrentStep is used for debugging but we can also derive from formData progress
  const currentStepFromDebug = formData.__debugCurrentStep
  
  // Map the step ID to the appropriate slide key
  // When navigating to 'ingredients', it should be 'slide30'
  // When navigating to 'slide31' through 'slide36', use those directly
  let effectiveStepKey = 'slide30' // Default to slide30
  
  if (currentStepFromDebug) {
    if (currentStepFromDebug === 'ingredients') {
      effectiveStepKey = 'slide30'
    } else if (currentStepFromDebug.startsWith('slide3') && ['slide31', 'slide32', 'slide33', 'slide34', 'slide35', 'slide36'].includes(currentStepFromDebug)) {
      effectiveStepKey = currentStepFromDebug
    }
  }
  
  // Pass the stepKey to IngredientSelectionStep which will use it to load the correct config
  return <IngredientSelectionStep {...props} stepKey={effectiveStepKey} />
}