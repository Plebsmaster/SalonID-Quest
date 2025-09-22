"use client"

import { useWizard } from "@/lib/form/wizard-context"
import type { StepProps } from "@/lib/form/steps"
import ProductNamingStep from "./ProductNamingStep"

/**
 * Unified Product Naming Step Component
 * 
 * This component acts as a single entry point for all product naming slides (22-28).
 * It dynamically determines which product naming slide is currently active based on the wizard context
 * and passes the appropriate stepKey to the ProductNamingStep component,
 * which uses that key to load the correct configuration from product-naming-config.ts
 * 
 * This eliminates the need for 7 separate ConsolidatedSlide wrapper components.
 */
export default function UnifiedProductNamingStep(props: StepProps) {
  // Get the current step ID from the wizard context
  const { formData } = useWizard()
  
  // Determine the stepKey based on the wizard's internal tracking
  const currentStepFromDebug = formData.__debugCurrentStep
  
  // Map the step ID to the appropriate slide key
  // Default to slide22 if no specific mapping found
  let effectiveStepKey = 'slide22'
  
  if (currentStepFromDebug) {
    // Check if it's one of the product naming slides
    const productNamingSlides = ['slide22', 'slide23', 'slide24', 'slide25', 'slide26', 'slide27', 'slide28']
    if (productNamingSlides.includes(currentStepFromDebug)) {
      effectiveStepKey = currentStepFromDebug
    }
  }
  
  // Pass the stepKey to ProductNamingStep which will use it to load the correct config
  return <ProductNamingStep {...props} stepKey={effectiveStepKey} />
}