"use client"

import dynamic from "next/dynamic"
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
export default function UnifiedIngredientStep(props: StepProps & { stepId?: string }) {
  // Use the stepId prop passed from StepRenderer (which is the displayedStepId)
  // This ensures content doesn't change until fade animation completes
  const stepIdFromProps = props.stepId
  
  // Map the step ID to the appropriate slide key
  // When navigating to 'ingredients', it should be 'slide30'
  // When navigating to 'slide31' through 'slide36', use those directly
  let effectiveStepKey = 'slide30' // Default to slide30
  
  if (stepIdFromProps === 'ingredients') {
    effectiveStepKey = 'slide30'
  } else if (stepIdFromProps && stepIdFromProps.startsWith('slide3') && ['slide31', 'slide32', 'slide33', 'slide34', 'slide35', 'slide36', 'slide36a', 'slide36b'].includes(stepIdFromProps)) {
    effectiveStepKey = stepIdFromProps
  }
  
  // Pass the stepKey to IngredientSelectionStep which will use it to load the correct config
  return <IngredientSelectionStep {...props} stepKey={effectiveStepKey} />
}