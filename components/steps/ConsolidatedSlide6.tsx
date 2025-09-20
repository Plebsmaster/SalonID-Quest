"use client"

import dynamic from "next/dynamic"
import { getStepConfigWithAlias } from "@/lib/form/step-config"
import type { StepProps } from "@/lib/form/steps"

// Dynamically import the reusable component
const ColorChoiceStep = dynamic(() => import("./reusable/ColorChoiceStep"), {
  ssr: false
})

// Legacy component no longer needed - consolidation always uses ColorChoiceStep

export default function ConsolidatedSlide6(props: StepProps) {
  // Get configuration for this slide (maps to 'color-scheme')
  const config = getStepConfigWithAlias('slide6')
  
  // ALWAYS use ColorChoiceStep - no fallback to legacy components
  // This ensures Template 3 detection and white option work correctly
  if (config && config.type === 'color-choice') {
    return <ColorChoiceStep {...props} config={config} />
  }
  
  // Error fallback - should never happen if config is set up correctly
  console.error('[ConsolidatedSlide6] No valid color-choice config found:', { config })
  return (
    <div className="p-8 text-center">
      <h2 className="text-2xl font-bold text-red-600 mb-4">Configuration Error</h2>
      <p className="text-gray-600">
        Color selection configuration is missing. Please check step-config.ts
      </p>
    </div>
  )
}