"use client"

import dynamic from "next/dynamic"
import { getStepConfigWithAlias } from "@/lib/form/step-config"
import type { StepProps } from "@/lib/form/steps"

// Dynamically import the reusable component
const IconGridStep = dynamic(() => import("./reusable/IconGridStep"), {
  ssr: false
})

// Import the legacy component as fallback
const LegacySlide10 = dynamic(() => import("./Slide10"), {
  ssr: false
})

export default function ConsolidatedSlide10(props: StepProps) {
  // Get configuration for this slide (maps to 'icon-selection' for Elegant path icons)
  const config = getStepConfigWithAlias('slide10')
  
  // Use feature flag to determine which component to render
  const useMigrated = process.env.NEXT_PUBLIC_MIGRATED_SLIDES?.includes('slide10') || 
                      process.env.NEXT_PUBLIC_MIGRATED_SLIDES?.includes('*')
  
  if (useMigrated && config && config.type === 'icon-grid') {
    return <IconGridStep {...props} config={config} />
  }
  
  // Fallback to legacy component
  return <LegacySlide10 {...props} />
}