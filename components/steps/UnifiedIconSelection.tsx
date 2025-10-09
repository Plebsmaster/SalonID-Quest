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
    title: 'Selecteer jouw icoon',
    subtitle: 'Nu je hebt gekozen om een icoon aan je verpakkingsontwerp toe te voegen, is het tijd om het perfecte icoon te selecteren dat het beste bij jou past.',
    dbColumn: 'Icoon',
    nextSlide: 'slide21',
    icons: [
      { key: 'icon16', text: 'Icoon 16', dbValue: 'Icoon 16', imageSrc: '/img/icons/Icoon 16.png' },
      { key: 'icon17', text: 'Icoon 17', dbValue: 'Icoon 17', imageSrc: '/img/icons/Icoon 17.png' },
      { key: 'icon18', text: 'Icoon 18', dbValue: 'Icoon 18', imageSrc: '/img/icons/Icoon 18.png' },
      { key: 'icon19', text: 'Icoon 19', dbValue: 'Icoon 19', imageSrc: '/img/icons/Icoon 19.png' },
      { key: 'icon20', text: 'Icoon 20', dbValue: 'Icoon 20', imageSrc: '/img/icons/Icoon 20.png' },
      { key: 'icon21', text: 'Icoon 21', dbValue: 'Icoon 21', imageSrc: '/img/icons/Icoon 21.png' },
      { key: 'icon22', text: 'Icoon 22', dbValue: 'Icoon 22', imageSrc: '/img/icons/Icoon 22.png' },
      { key: 'icon23', text: 'Icoon 23', dbValue: 'Icoon 23', imageSrc: '/img/icons/Icoon 23.png' }
    ]
  } : {
    type: 'icon-grid',
    id: 'icon-selection-unified',
    title: 'Selecteer jouw icoon',
    subtitle: 'Nu je hebt gekozen om een icoon aan je verpakkingsontwerp toe te voegen, is het tijd om het perfecte icoon te selecteren dat het beste bij jou past.',
    dbColumn: 'Icoon',
    nextSlide: 'slide21',
    icons: [
      
      { key: 'icon1', text: 'Icoon 1', dbValue: 'Icoon 1', imageSrc: '/img/icons/Icoon 1.png' },
      { key: 'icon2', text: 'Icoon 2', dbValue: 'Icoon 2', imageSrc: '/img/icons/Icoon 2.png' },
      { key: 'icon3', text: 'Icoon 3', dbValue: 'Icoon 3', imageSrc: '/img/icons/Icoon 3.png' },
      { key: 'icon4', text: 'Icoon 4', dbValue: 'Icoon 4', imageSrc: '/img/icons/Icoon 4.png' },
      { key: 'icon5', text: 'Icoon 5', dbValue: 'Icoon 5', imageSrc: '/img/icons/Icoon 5.png' },
      { key: 'icon6', text: 'Icoon 6', dbValue: 'Icoon 6', imageSrc: '/img/icons/Icoon 6.png' },
      { key: 'icon7', text: 'Icoon 7', dbValue: 'Icoon 7', imageSrc: '/img/icons/Icoon 7.png' },
      { key: 'icon8', text: 'Icoon 8', dbValue: 'Icoon 8', imageSrc: '/img/icons/Icoon 8.png' },
      { key: 'icon9', text: 'Icoon 9', dbValue: 'Icoon 9', imageSrc: '/img/icons/Icoon 9.png' },
      { key: 'icon10', text: 'Icoon 10', dbValue: 'Icoon 10', imageSrc: '/img/icons/Icoon 10.png' },
      { key: 'icon11', text: 'Icoon 11', dbValue: 'Icoon 11', imageSrc: '/img/icons/Icoon 11.png' },
      { key: 'icon12', text: 'Icoon 12', dbValue: 'Icoon 12', imageSrc: '/img/icons/Icoon 12.png' },
      { key: 'icon13', text: 'Icoon 13', dbValue: 'Icoon 13', imageSrc: '/img/icons/Icoon 13.png' },
      { key: 'icon14', text: 'Icoon 14', dbValue: 'Icoon 14', imageSrc: '/img/icons/Icoon 14.png' },
      { key: 'icon15', text: 'Icoon 15', dbValue: 'Icoon 15', imageSrc: '/img/icons/Icoon 15.png' }
    ]
  }
  
  // Use the reusable component with the appropriate configuration
  return <IconGridStep {...props} config={config} />
}