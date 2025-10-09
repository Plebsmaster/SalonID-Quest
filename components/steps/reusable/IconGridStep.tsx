"use client"

import React, { useState, useEffect } from "react"
import { Check } from "lucide-react"
import { SlideContainer } from "@/components/ui/slide-container"
import { getTypographyClasses } from "@/lib/typography"
import type { StepProps } from "@/lib/form/steps"
import type { FormData } from "@/lib/form/schema"
import type { IconGridConfig } from "@/lib/form/step-config"

interface IconGridStepProps extends StepProps {
  config: IconGridConfig
}

// Icons SVG components - placeholders for actual icon designs
const IconPlaceholder = ({ number }: { number: string }) => (
  <div className="w-full h-full flex items-center justify-center bg-gray-100 rounded-lg">
    <span className="text-2xl font-bold text-gray-600">{number}</span>
  </div>
)

export default function IconGridStep({
  onNext,
  updateFormData,
  formData,
  config
}: IconGridStepProps) {
  // Initialize with previously selected icon from formData (lazy initialization)
  const [selectedIcon, setSelectedIcon] = useState<string | null>(() => {
    if (formData.iconChoice) {
      // Find the icon that matches the saved dbValue
      const savedIcon = config.icons.find(icon => icon.dbValue === formData.iconChoice)
      return savedIcon ? savedIcon.key : null
    }
    return null
  })
  
  // Sync selectedIcon with formData when it changes (for robustness if component doesn't unmount)
  useEffect(() => {
    const savedIcon = formData.iconChoice 
      ? config.icons.find(icon => icon.dbValue === formData.iconChoice)
      : undefined
    setSelectedIcon(savedIcon ? savedIcon.key : null)
  }, [formData.iconChoice, config.icons])
  
  const handleIconSelect = (icon: typeof config.icons[0]) => {
    setSelectedIcon(icon.key)
    
    // Update form data with icon selection
    // Use type assertion since icoon field exists in schema
    const updates = {
      iconChoice: icon.dbValue
    }
    
    updateFormData(updates as any)
    
    // Auto-navigate after selection
    // The step registry will handle navigation to the configured next slide
    setTimeout(() => {
      queueMicrotask(() => onNext())
    }, 300) // Small delay for visual feedback
  }
  
  // Determine grid layout based on number of icons
  const gridCols = config.icons.length <= 8 ? 4 : 5
  const gridClass = gridCols === 4 ? 'grid-cols-2 md:grid-cols-4' : 'grid-cols-3 md:grid-cols-5'
  
  return (
    <SlideContainer width="wide">
      <section>
        <div className="text-center mb-12">
          <h2 className={getTypographyClasses("title", { alignment: "center" })}>
            {config.title}
          </h2>
          {config.subtitle && (
            <p className={getTypographyClasses("subtitle", { alignment: "center" })}>
              {config.subtitle}
            </p>
          )}

          <p className={getTypographyClasses("cardDescription", { alignment: "center" })}>
            Kies het icoon dat bij jouw merk past.
          </p>
        </div>

        

        <div className={`grid ${gridClass} gap-6 max-w-6xl mx-auto`}>
          {config.icons.map((icon) => (
            <button
              key={icon.key}
              type="button"
              className="relative group cursor-pointer transition-all duration-300 hover:scale-105"
              onClick={() => handleIconSelect(icon)}
              aria-label={icon.text}
            >
              <div className={`
                relative aspect-square rounded-xl overflow-hidden transition-all duration-300
                ${selectedIcon === icon.key 
                  ? 'md:ring-4 md:ring-gray-900 md:ring-offset-2' 
                  : ''
                }
              `}>
                {/* Mobile selection overlay - internal border that won't get clipped */}
                {selectedIcon === icon.key && (
                  <div className="md:hidden absolute inset-0 z-10 pointer-events-none">
                    <div className="absolute inset-0 rounded-xl ring-2 ring-gray-900/90"></div>
                  </div>
                )}

                {/* Desktop selection indicator - only show on larger screens */}
                {selectedIcon === icon.key && (
                  <div className="hidden md:flex absolute top-4 right-4 z-20 items-center justify-center w-8 h-8 bg-white rounded-full shadow-lg">
                    <div className="w-4 h-4 bg-gray-900 rounded-full"></div>
                  </div>
                )}

                {/* Mobile selection badge - clear and prominent at bottom */}
                {selectedIcon === icon.key && (
                  <div className="md:hidden absolute bottom-3 left-1/2 -translate-x-1/2 z-30 bg-black/90 text-white text-xs font-medium px-3 py-1.5 rounded-full flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5" />
                    <span>GESELECTEERD</span>
                  </div>
                )}

                {/* Icon image or placeholder */}
                {icon.imageSrc ? (
                  <img 
                    src={icon.imageSrc} 
                    alt={icon.text}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <IconPlaceholder number={icon.text.replace('Icoon ', '')} />
                )}
              </div>
              
              {/* Icon label */}
              <p className={`
                mt-3 text-sm font-medium transition-colors duration-300
                ${selectedIcon === icon.key 
                  ? 'text-black' 
                  : 'text-gray-700 group-hover:text-black'
                }
              `}>
                {icon.text}
              </p>
            </button>
          ))}
        </div>
        
        {config.description && (
          <div className="mt-12 max-w-2xl mx-auto">
            <p className={getTypographyClasses("paragraph", { alignment: "center" })}>
              {config.description}
            </p>
          </div>
        )}
      </section>
    </SlideContainer>
  )
}