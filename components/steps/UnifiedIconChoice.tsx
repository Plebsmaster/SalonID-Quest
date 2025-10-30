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
  
  // Create the appropriate configuration dynamically with style-specific images
  const config: IconYesNoConfig = isElegant ? {
    type: 'icon-yes-no',
    id: 'icon-choice-unified',
    title: 'Wil je een icoon toevoegen?',
    subtitle: 'Kies of je een icoon wilt gebruiken voor je producten',
    dbColumn: 'Icoon ja/nee',  // Elegant field
    yesOption: {
      text: 'Met icoon',
      dbValue: 'Met icoon',
      nextSlide: 'icon-selection-unified',  // Unified icon selection for both styles
      imageSrc: '/img/slide19/E4.webp'  // Elegant style with icon
    },
    noOption: {
      text: 'Zonder icoon',
      dbValue: 'Zonder icoon',
      nextSlide: 'slide21',
      imageSrc: '/img/slide19/E4-No-icon.webp'  // Elegant style without icon
    }
  } : {
    type: 'icon-yes-no',
    id: 'icon-choice-unified',
    title: 'Wil je een icoon toevoegen?',
    subtitle: 'Kies of je een icoon wilt gebruiken voor je producten',
    dbColumn: 'Icoon ja/nee',  // Modern field
    yesOption: {
      text: 'Met icoon',
      dbValue: 'Met icoon',
      nextSlide: 'icon-selection-unified',  // Unified icon selection for both styles
      imageSrc: '/img/slide19/M4.webp'  // Modern style with icon
    },
    noOption: {
      text: 'Zonder icoon',
      dbValue: 'Zonder icoon',
      nextSlide: 'slide21',
      imageSrc: '/img/slide19/M4-No-icon.webp'  // Modern style without icon
    }
  }
  
  // Use the reusable component with the appropriate configuration
  return <IconYesNoStep {...props} config={config} />
}