"use client"

import dynamic from "next/dynamic"
import type { StepProps } from "@/lib/form/steps"
import type { IconYesNoConfig } from "@/lib/form/step-config"

// Dynamically import the reusable component
const IconYesNoStep = dynamic(() => import("./reusable/IconYesNoStep"), {
  ssr: false
})

export default function UnifiedIconChoice(props: StepProps) {
  const { formData } = props
  
  // Determine configuration based on style context
  const isElegant = formData.style === 'elegant'
  
  // Create the appropriate configuration dynamically
  const config: IconYesNoConfig = isElegant ? {
    type: 'icon-yes-no',
    id: 'icon-choice-unified',
    title: 'Wil je een icoon toevoegen?',
    subtitle: 'We bieden de mogelijkheid om een icoon toe te voegen aan je verpakkingsontwerp. Een icoon kan je merk visueel versterken en een extra dimensie toevoegen aan het design. Het kan helpen om specifieke productkenmerken te benadrukken of gewoon een stijlvolle aanvulling zijn.',
    dbColumn: 'Icoon ja/nee',  // Elegant field
    yesOption: {
      text: 'Met icoon',
      dbValue: 'Met icoon',
      nextSlide: 'icon-selection-unified'  // Unified icon selection for both styles
    },
    noOption: {
      text: 'Zonder icoon',
      dbValue: 'Zonder icoon',
      nextSlide: 'slide21'
    }
  } : {
    type: 'icon-yes-no',
    id: 'icon-choice-unified',
    title: 'Wil je een icoon toevoegen?',
    subtitle: 'We bieden de mogelijkheid om een icoon toe te voegen aan je verpakkingsontwerp. Een icoon kan je merk visueel versterken en een extra dimensie toevoegen aan het design. Het kan helpen om specifieke productkenmerken te benadrukken of gewoon een stijlvolle aanvulling zijn.',
    dbColumn: 'Icoon ja/nee',  // Modern field
    yesOption: {
      text: 'Met icoon',
      dbValue: 'Met icoon',
      nextSlide: 'icon-selection-unified'  // Unified icon selection for both styles
    },
    noOption: {
      text: 'Zonder icoon',
      dbValue: 'Zonder icoon',
      nextSlide: 'slide21'
    }
  }
  
  // Use the reusable component with the appropriate configuration
  return <IconYesNoStep {...props} config={config} />
}