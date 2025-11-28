"use client"

import React, { useState, useEffect } from "react"
import { SlideContainer } from "@/components/ui/slide-container"
import { ResponsiveCarousel } from "@/components/ui/responsive-carousel"
import { getTypographyClasses } from "@/lib/typography"
import { preloadImages } from "@/lib/utils/image-preloader"
import { getStepImages } from "@/lib/form/image-registry"
import { useWizard } from "@/lib/form/wizard-context"
import { 
  getStyleRoute, 
  getVariantsForStyle, 
  getDefaultValuesForStyle 
} from "@/lib/form/style-routing"
import { emitDebugSelection } from "@/lib/debug/debug-emitter"
import type { StepProps } from "@/lib/form/steps"
import type { FormData } from "@/lib/form/schema"

/**
 * Unified variant selection component that works for both elegant and modern styles
 * Uses the route table to determine which variants to show and handles database output
 */
export default function VariantChoiceStep({
  onNext,
  updateFormData,
  formData,
}: StepProps) {
  const { goToStep } = useWizard()
  const [selectedVariant, setSelectedVariant] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  
  // Get the currently selected style (elegant or modern)
  // Fix: Determine which style is currently active based on step context
  // Check which style was selected most recently or determine from route context
  const selectedStyle = formData.modernStyle || formData.elegantStyle
  
  // Get route configuration for this style
  const route = selectedStyle ? getStyleRoute(selectedStyle) : null
  const variants = selectedStyle ? getVariantsForStyle(selectedStyle) : []
  const defaultValues = selectedStyle ? getDefaultValuesForStyle(selectedStyle) : {}
  
  // Early return if no style selected or no route config
  if (!selectedStyle || !route || !route.requiresVariant) {
    // This component should only render for styles that require variants
    console.warn('[VariantChoiceStep] Component rendered for style that does not require variants:', selectedStyle)
    return null
  }
  
  useEffect(() => {
    const colorImages = getStepImages('color-scheme')
    if (colorImages.length > 0) {
      preloadImages(colorImages).catch(console.warn)
    }
  }, [])

  // Initialize with existing selection if available
  // formData.styleVariant contains the dbValue (e.g., "Elegant 2.1")
  // but selectedVariant needs the key (e.g., "elegant2-1")
  // So we need to find the variant by dbValue and get its key
  useEffect(() => {
    if (formData.styleVariant && !selectedVariant) {
      const existingVariant = variants.find(v => v.dbValue === formData.styleVariant)
      if (existingVariant) {
        setSelectedVariant(existingVariant.key)
      }
    }
  }, [formData.styleVariant, selectedVariant, variants])
  
  const handleVariantSelect = async (variantKey: string) => {
    const variant = variants.find(v => v.key === variantKey)
    if (!variant) return
    
    setIsLoading(true)
    setSelectedVariant(variantKey)
    
    try {
      // Update form data with variant selection and associated image
      const updates = {
        styleVariant: variant.dbValue,
        selectedStyleImage: variant.imageSrc
      }
      
      await updateFormData(updates)
      
      // Emit debug information
      const parts = variant.text.split(' '); // ["Elegant", "1.1"]
      const styleType = parts[0];             // "Elegant" 
      const styleNumber = parts[1];  
      emitDebugSelection(
        `${styleType} ${styleNumber}`,
        'Template',
        variant.dbValue,
        variant.imageSrc
      )
      
      // Navigate to next step after brief delay for visual feedback
      setTimeout(() => {
        goToStep(route.nextSlide)
      }, 300)
      
    } catch (error) {
      console.error('[VariantChoiceStep] Error updating form data:', error)
      setIsLoading(false)
    }
  }
  
  // Determine the style type for display purposes
  // Fix: Base this on the actual selected style, not just formData precedence
  const isModern = selectedStyle?.startsWith('modern') || false
  const styleType = isModern ? 'Modern' : 'Elegant'
  const styleNumber = selectedStyle?.replace(/elegant|modern/g, '') || ''
  
  // Convert variants to ResponsiveCarousel format
  const carouselItems = variants.map(variant => ({
    key: variant.key,
    label: variant.text,
    imageSrc: variant.imageSrc,
    alt: variant.alt || variant.text
  }))

  return (
    <SlideContainer width="extraWide">
      <section>
        <div className="mb-8">
          <h2 className={getTypographyClasses("title", { alignment: "left" })}>Selecteer jouw specifieke variant</h2>
          <div className="max-w-2xl space-y-4">
            <p className={getTypographyClasses("paragraph", { alignment: "left" })}>
              Je hebt gekozen voor een {styleType.toLowerCase()} ontwerp met meerdere varianten. Selecteer nu de optie die het beste aansluit bij
              jouw visie. Elke variant heeft zijn eigen unieke kenmerken, waardoor jij de stijl kunt kiezen die perfect
              past bij jouw merk.
            </p>
          </div>
        </div>

        <ResponsiveCarousel
          items={carouselItems}
          selectedItem={selectedVariant}
          onItemClick={handleVariantSelect}
          columns={2}
        />
      </section>
    </SlideContainer>
  )
}