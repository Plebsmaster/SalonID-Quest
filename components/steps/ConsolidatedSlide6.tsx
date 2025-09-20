"use client"

import dynamic from "next/dynamic"
import { getStepConfigWithAlias, isMigrationEnabled } from "@/lib/form/step-config"
import type { StepProps } from "@/lib/form/steps"

// Dynamically import the reusable component
const ColorChoiceStep = dynamic(() => import("./reusable/ColorChoiceStep"), {
  ssr: false
})

// Import the legacy component as fallback
const LegacySlide6 = dynamic(() => import("./Slide6"), {
  ssr: false
})

export default function ConsolidatedSlide6(props: StepProps) {
  // Get configuration for this slide (maps to 'color-scheme')
  const config = getStepConfigWithAlias('slide6')
  
  // Use feature flag to determine which component to render
  const useMigrated = isMigrationEnabled('slide6')
  
  if (useMigrated && config && config.type === 'color-choice') {
    return <ColorChoiceStep {...props} config={config} />
  }
  
  // Fallback to legacy component
  return <LegacySlide6 {...props} />
}