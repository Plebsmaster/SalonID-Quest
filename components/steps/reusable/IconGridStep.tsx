"use client"

import React, { useState } from "react"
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
  const [selectedIcon, setSelectedIcon] = useState<string | null>(null)
  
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
        </div>

        <div className={`grid ${gridClass} gap-6 max-w-6xl mx-auto`}>
          {config.icons.map((icon) => (
            <button
              key={icon.key}
              type="button"
              className={`
                relative group cursor-pointer transition-all duration-300
                ${selectedIcon === icon.key 
                  ? 'scale-110 transform' 
                  : 'hover:scale-105'
                }
              `}
              onClick={() => handleIconSelect(icon)}
              aria-label={icon.text}
            >
              <div className={`
                aspect-square rounded-2xl overflow-hidden border-4 transition-all duration-300
                ${selectedIcon === icon.key 
                  ? 'border-black shadow-xl' 
                  : 'border-gray-200 hover:border-gray-400 hover:shadow-lg'
                }
              `}>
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
                
                {/* Selection indicator */}
                {selectedIcon === icon.key && (
                  <div className="absolute inset-0 bg-black bg-opacity-20 flex items-center justify-center">
                    <div className="bg-white rounded-full p-2">
                      <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  </div>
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