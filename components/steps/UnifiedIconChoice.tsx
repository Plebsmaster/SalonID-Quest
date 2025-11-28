"use client"

import { useEffect } from "react"
import dynamic from "next/dynamic"
import { preloadImages } from "@/lib/utils/image-preloader"
import { getStepImages } from "@/lib/form/image-registry"
import type { StepProps } from "@/lib/form/steps"
import type { IconYesNoConfig } from "@/lib/form/step-config"

// Dynamically import the reusable component
const IconYesNoStep = dynamic(() => import("./reusable/IconYesNoStep"), {
  ssr: false
})

export default function UnifiedIconChoice(props: StepProps) {
  const { formData } = props
  
  useEffect(() => {
    const iconImages = getStepImages('icon-selection-unified')
    if (iconImages.length > 0) {
      preloadImages(iconImages).catch(console.warn)
    }
  }, [])
  
  // Determine which images to show based on style variant and color choice
  const getIconImages = () => {
    // Normalize kleurZwartWit to lowercase for consistent comparison
    const rawColorScheme = formData.kleurZwartWit || 'Zwart'
    const colorScheme = rawColorScheme.toLowerCase() // Convert to lowercase
    
    // Check for Modern 3.1
    if (formData.styleVariant === 'Modern 3.1') {
      if (colorScheme === 'zwart' || colorScheme === 'black') {
        return {
          withIcon: '/img/slide19/M3.1-Black.webp',
          withoutIcon: '/img/slide19/M3.2-No-icon-Black.webp'
        }
      } else if (colorScheme === 'wit' || colorScheme === 'white') {
        return {
          withIcon: '/img/slide19/M3.1-White.webp',
          withoutIcon: '/img/slide19/M3.2-No-icon-White.webp'
        }
      } else { // Kleur / Color
        return {
          withIcon: '/img/slide19/M3.1.webp',
          withoutIcon: '/img/slide19/M3.2-No-icon.webp'
        }
      }
    }
    
    // Check for Modern 3.2
    if (formData.styleVariant === 'Modern 3.2') {
      if (colorScheme === 'zwart' || colorScheme === 'black') {
        return {
          withIcon: '/img/slide19/M3.2-With-icon-Black.webp',
          withoutIcon: '/img/slide19/M3.2-No-icon-Black.webp'
        }
      } else if (colorScheme === 'wit' || colorScheme === 'white') {
        return {
          withIcon: '/img/slide19/M3.2-With-icon-White.webp',
          withoutIcon: '/img/slide19/M3.2-No-icon-White.webp'
        }
      } else { // Kleur / Color
        return {
          withIcon: '/img/slide19/M3.2.webp',
          withoutIcon: '/img/slide19/M3.2-No-icon.webp'
        }
      }
    }
    
    // Check for Template 3 (Elegant 3) - check both styleVariant and slug fields
    if (formData.styleVariant === 'Elegant 3' || formData.styleVariant === 'Elegant 3.' || 
        formData.elegantStyle === 'elegant3' || formData.modernStyle === 'modern3') {
      if (colorScheme === 'zwart' || colorScheme === 'black') {
        return {
          withIcon: '/img/slide19/E3-Black.webp',
          withoutIcon: '/img/slide19/E3-No-icon-Black.webp'
        }
      } else if (colorScheme === 'wit' || colorScheme === 'white') {
        return {
          withIcon: '/img/slide19/E3-With-icon-White.webp',
          withoutIcon: '/img/slide19/E3-No-icon-White.webp'
        }
      } else { // Kleur / Color
        return {
          withIcon: '/img/slide19/E3.webp',
          withoutIcon: '/img/slide19/E3-No-icon.webp'
        }
      }
    }
    
    // Check for Elegant styles (non-Template 3)
    if (formData.elegantStyle) {
      return {
        withIcon: '/img/slide19/E4.webp',
        withoutIcon: '/img/slide19/E4-No-icon.webp'
      }
    }
    
    // Default to Modern styles (non-Template 3)
    return {
      withIcon: '/img/slide19/M4.webp',
      withoutIcon: '/img/slide19/M4-No-icon.webp'
    }
  }
  
  const iconImages = getIconImages()
  
  // Create the configuration dynamically with style and color-specific images
  const config: IconYesNoConfig = {
    type: 'icon-yes-no',
    id: 'icon-choice-unified',
    title: 'Wil je een icoon toevoegen?',
    subtitle: 'Kies of je een icoon wilt gebruiken voor je producten',
    dbColumn: 'Icoon ja/nee',
    yesOption: {
      text: 'Met icoon',
      dbValue: 'Met icoon',
      nextSlide: 'icon-selection-unified',
      imageSrc: iconImages.withIcon
    },
    noOption: {
      text: 'Zonder icoon',
      dbValue: 'Zonder icoon',
      nextSlide: 'slide21',
      imageSrc: iconImages.withoutIcon
    }
  }
  
  // Use the reusable component with the appropriate configuration
  return <IconYesNoStep {...props} config={config} />
}