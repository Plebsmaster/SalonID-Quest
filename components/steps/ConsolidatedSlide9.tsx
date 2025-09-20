"use client"

import dynamic from "next/dynamic"
import { getStepConfigWithAlias } from "@/lib/form/step-config"
import type { StepProps } from "@/lib/form/steps"

// Dynamically import the reusable component
const IconYesNoStep = dynamic(() => import("./reusable/IconYesNoStep"), {
  ssr: false
})

// Import the legacy component as fallback
const LegacySlide9 = dynamic(() => import("./Slide9"), {
  ssr: false
})

export default function ConsolidatedSlide9(props: StepProps) {
  // Get configuration for this slide (maps to 'icon-choice')
  const config = getStepConfigWithAlias('slide9')
  
  // Use feature flag to determine which component to render
  const useMigrated = process.env.NEXT_PUBLIC_MIGRATED_SLIDES?.includes('slide9') || 
                      process.env.NEXT_PUBLIC_MIGRATED_SLIDES?.includes('*')
  
  if (useMigrated && config && config.type === 'icon-yes-no') {
    return <IconYesNoStep {...props} config={config} />
  }
  
  // Fallback to legacy component
  return <LegacySlide9 {...props} />
}