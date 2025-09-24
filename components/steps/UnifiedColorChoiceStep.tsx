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
export default function UnifiedColorChoiceStep(props: StepProps & { stepId?: string }) {
  // Use the stepId prop to determine which configuration to load
  // This ensures content doesn't change until fade animation completes
  const stepIdToUse = props.stepId || 'slide6'
  
  // Try to get the configuration based on the step ID
  const config = getStepConfigWithAlias(stepIdToUse) || 
                 getStepConfigWithAlias('color-scheme')
  
  // Use ColorChoiceStep with the configuration, but override the title
  if (config && config.type === 'color-choice') {
    const configWithHardcodedTitle = {
      ...config,
      title: 'Let op!' // Hardcoded title
    }
    return <ColorChoiceStep {...props} config={configWithHardcodedTitle} />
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