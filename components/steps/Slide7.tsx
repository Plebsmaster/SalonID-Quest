"use client"

// DEPRECATED: This component has been replaced by ConsolidatedSlide7 + ColorChoiceStep  
// The old hardcoded version only supported 2 options and lacked Template 3 detection
// Use ConsolidatedSlide7 instead which uses ColorChoiceStep with proper Template 3 logic

import ConsolidatedSlide7 from "./ConsolidatedSlide7"
import type { StepProps } from "@/lib/form/steps"

export default function Slide7(props: StepProps) {
  // Redirect to the consolidated component that supports Template 3
  return <ConsolidatedSlide7 {...props} />
}