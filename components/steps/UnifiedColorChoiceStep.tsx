"use client"

import dynamic from "next/dynamic"
import { getStepConfigWithAlias } from "@/lib/form/step-config"
import type { StepProps } from "@/lib/form/steps"

// Dynamically import the reusable component
const ColorChoiceStep = dynamic(() => import("./reusable/ColorChoiceStep"), {
  ssr: false
})

/**
 * Unified Color Choice Step Component
 * 
 * This component acts as a single entry point for all color choice slides.
 * It uses the step configuration to determine which color options to show
 * and handles Template 3 detection for showing the white option.
 * 
 * This replaces ConsolidatedSlide6 and ConsolidatedSlide7.
 */
export default function UnifiedColorChoiceStep(props: StepProps) {
  // Try both slide6 and slide7 aliases to find the configuration
  // Since both map to color-scheme in the aliases, we'll get the same config
  const config = getStepConfigWithAlias('slide6') || 
                 getStepConfigWithAlias('slide7') || 
                 getStepConfigWithAlias('color-scheme')
  
  // Use ColorChoiceStep with the configuration
  if (config && config.type === 'color-choice') {
    return <ColorChoiceStep {...props} config={config} />
  }
  
  // Error fallback - should never happen if config is set up correctly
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