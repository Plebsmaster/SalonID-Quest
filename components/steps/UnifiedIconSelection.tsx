"use client"

import dynamic from "next/dynamic"
import type { StepProps } from "@/lib/form/steps"
import type { IconGridConfig } from "@/lib/form/step-config"

// Dynamically import the reusable component
const IconGridStep = dynamic(() => import("./reusable/IconGridStep"), {
  ssr: false
})

export default function UnifiedIconSelection(props: StepProps) {
  const { formData } = props
  
  // Determine configuration based on style context
  const isElegant = formData.style === 'elegant'
  
  // Create the appropriate configuration dynamically
  const config: IconGridConfig = isElegant ? {
    type: 'icon-grid',
    id: 'icon-selection-unified',
    title: 'Kies je icoon',
    subtitle: 'Selecteer een icoon voor de Elegant stijl',
    dbColumn: 'Icoon',
    nextSlide: 'slide21',
    icons: [
      { key: 'icon16', text: 'Icoon 16', dbValue: 'Icoon 16', imageSrc: undefined },
      { key: 'icon17', text: 'Icoon 17', dbValue: 'Icoon 17', imageSrc: undefined },
      { key: 'icon18', text: 'Icoon 18', dbValue: 'Icoon 18', imageSrc: undefined },
      { key: 'icon19', text: 'Icoon 19', dbValue: 'Icoon 19', imageSrc: undefined },
      { key: 'icon20', text: 'Icoon 20', dbValue: 'Icoon 20', imageSrc: undefined },
      { key: 'icon21', text: 'Icoon 21', dbValue: 'Icoon 21', imageSrc: undefined },
      { key: 'icon22', text: 'Icoon 22', dbValue: 'Icoon 22', imageSrc: undefined },
      { key: 'icon23', text: 'Icoon 23', dbValue: 'Icoon 23', imageSrc: undefined }
    ]
  } : {
    type: 'icon-grid',
    id: 'icon-selection-unified',
    title: 'Kies je icoon',
    subtitle: 'Selecteer een icoon voor de Modern stijl',
    dbColumn: 'Icoon',
    nextSlide: 'slide21',
    icons: [
      { key: 'icon1', text: 'Icoon 1', dbValue: 'Icoon 1', imageSrc: undefined },
      { key: 'icon2', text: 'Icoon 2', dbValue: 'Icoon 2', imageSrc: undefined },
      { key: 'icon3', text: 'Icoon 3', dbValue: 'Icoon 3', imageSrc: undefined },
      { key: 'icon4', text: 'Icoon 4', dbValue: 'Icoon 4', imageSrc: undefined },
      { key: 'icon5', text: 'Icoon 5', dbValue: 'Icoon 5', imageSrc: undefined },
      { key: 'icon6', text: 'Icoon 6', dbValue: 'Icoon 6', imageSrc: undefined },
      { key: 'icon7', text: 'Icoon 7', dbValue: 'Icoon 7', imageSrc: undefined },
      { key: 'icon8', text: 'Icoon 8', dbValue: 'Icoon 8', imageSrc: undefined },
      { key: 'icon9', text: 'Icoon 9', dbValue: 'Icoon 9', imageSrc: undefined },
      { key: 'icon10', text: 'Icoon 10', dbValue: 'Icoon 10', imageSrc: undefined },
      { key: 'icon11', text: 'Icoon 11', dbValue: 'Icoon 11', imageSrc: undefined },
      { key: 'icon12', text: 'Icoon 12', dbValue: 'Icoon 12', imageSrc: undefined },
      { key: 'icon13', text: 'Icoon 13', dbValue: 'Icoon 13', imageSrc: undefined },
      { key: 'icon14', text: 'Icoon 14', dbValue: 'Icoon 14', imageSrc: undefined },
      { key: 'icon15', text: 'Icoon 15', dbValue: 'Icoon 15', imageSrc: undefined }
    ]
  }
  
  // Use the reusable component with the appropriate configuration
  return <IconGridStep {...props} config={config} />
}