"use client"

import React, { useState, useEffect } from "react"
import { SlideContainer } from "@/components/ui/slide-container"
import { getTypographyClasses } from "@/lib/typography"
import { useWizard } from "@/lib/form/wizard-context"
import { 
  getStyleRoute, 
  getVariantsForStyle, 
  getDefaultValuesForStyle 
} from "@/lib/form/style-routing"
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
  const selectedStyle = formData.elegantStyle || formData.modernStyle
  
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
  
  // Initialize with existing selection if available
  useEffect(() => {
    if (formData.styleVariant && !selectedVariant) {
      setSelectedVariant(formData.styleVariant)
    }
  }, [formData.styleVariant, selectedVariant])
  
  const handleVariantSelect = async (variantKey: string) => {
    const variant = variants.find(v => v.key === variantKey)
    if (!variant) return
    
    setIsLoading(true)
    setSelectedVariant(variantKey)
    
    try {
      // Update form data with variant selection and associated image
      const updates: Partial<FormData> = {
        styleVariant: variant.dbValue,
        selectedStyleImage: variant.imageSrc
      }
      
      await updateFormData(updates as any)
      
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
  const styleType = formData.elegantStyle ? 'Elegant' : 'Modern'
  const styleNumber = selectedStyle?.replace(/elegant|modern/g, '') || ''
  
  return (
    <SlideContainer width="wide">
      <section>
        <div className="text-center mb-12">
          <h2 className={getTypographyClasses("title", { alignment: "center" })}>
            Kies je {styleType} {styleNumber} variant
          </h2>
          <p className={getTypographyClasses("subtitle", { alignment: "center" })}>
            Selecteer de variant die het beste past bij jouw stijl
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {variants.map((variant) => {
            const isSelected = selectedVariant === variant.key
            
            return (
              <button
                key={variant.key}
                type="button"
                disabled={isLoading}
                className={`
                  group relative overflow-hidden rounded-xl border-2 transition-all duration-300
                  ${isSelected 
                    ? 'border-black ring-2 ring-black ring-offset-2 scale-105' 
                    : 'border-gray-200 hover:border-gray-400 hover:shadow-lg hover:scale-[1.02]'
                  }
                  ${isLoading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                `}
                onClick={() => handleVariantSelect(variant.key)}
              >
                {/* Variant Image */}
                <div className="aspect-[4/3] bg-gray-100 overflow-hidden">
                  <img
                    src={variant.imageSrc}
                    alt={variant.alt || variant.text}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={(e) => {
                      // Fallback for missing images
                      const target = e.target as HTMLImageElement
                      target.style.display = 'none'
                    }}
                  />
                  
                  {/* Fallback content if image fails to load */}
                  <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-500">
                    <div className="text-center">
                      <div className="text-4xl font-bold mb-2">{styleNumber}.{variant.key.slice(-1)}</div>
                      <div className="text-sm">{variant.text}</div>
                    </div>
                  </div>
                </div>
                
                {/* Variant Label */}
                <div className="p-4 bg-white">
                  <h3 className="font-semibold text-center text-gray-900 mb-1">
                    {variant.text}
                  </h3>
                  
                  {/* Selection Indicator */}
                  {isSelected && (
                    <div className="flex items-center justify-center mt-2">
                      <div className="w-2 h-2 rounded-full bg-black"></div>
                    </div>
                  )}
                </div>
                
                {/* Loading Overlay */}
                {isLoading && isSelected && (
                  <div className="absolute inset-0 bg-white bg-opacity-50 flex items-center justify-center">
                    <div className="w-8 h-8 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
                  </div>
                )}
              </button>
            )
          })}
        </div>
        
        {/* Debug Info in Development */}
        {process.env.NODE_ENV === 'development' && (
          <div className="mt-8 p-4 bg-gray-100 rounded-lg text-xs text-gray-600">
            <strong>Debug Info:</strong><br/>
            Selected Style: {selectedStyle}<br/>
            Route: {route.nextSlide}<br/>
            Variants Available: {variants.length}<br/>
            Current Selection: {selectedVariant}<br/>
            Form Data Variant: {formData.styleVariant}<br/>
            Form Data Image: {formData.selectedStyleImage}
          </div>
        )}
      </section>
    </SlideContainer>
  )
}