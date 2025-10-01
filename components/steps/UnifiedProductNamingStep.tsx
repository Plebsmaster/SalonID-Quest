"use client"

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
export default function UnifiedProductNamingStep(props: StepProps & { stepId?: string }) {
  // Use the stepId prop passed from StepRenderer (which is the displayedStepId)
  // This ensures content doesn't change until fade animation completes
  const stepIdFromProps = props.stepId
  
  // Map the step ID to the appropriate slide key
  // Default to slide22 if no specific mapping found
  let effectiveStepKey = 'slide22'
  
  // Check if it's one of the product naming slides
  const productNamingSlides = ['slide22', 'slide23', 'slide24', 'slide25', 'slide26', 'slide27', 'slide28a', 'slide28b']
  if (stepIdFromProps && productNamingSlides.includes(stepIdFromProps)) {
    effectiveStepKey = stepIdFromProps
  }
  
  // Pass the stepKey to ProductNamingStep which will use it to load the correct config
  return <ProductNamingStep {...props} stepKey={effectiveStepKey} />
}