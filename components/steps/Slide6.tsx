"use client"

// DEPRECATED: This component has been replaced by ConsolidatedSlide6 + ColorChoiceStep
// The old hardcoded version only supported 2 options and lacked Template 3 detection
// Use ConsolidatedSlide6 instead which uses ColorChoiceStep with proper Template 3 logic

import ConsolidatedSlide6 from "./ConsolidatedSlide6"
import type { StepProps } from "@/lib/form/steps"

export default function Slide6(props: StepProps) {
  // Redirect to the consolidated component that supports Template 3
  return <ConsolidatedSlide6 {...props} />
}