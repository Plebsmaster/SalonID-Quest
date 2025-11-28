"use client"

import { useState, useMemo, useEffect } from "react"
import { SlideContainer } from "@/components/ui/slide-container"
import { getTypographyClasses } from "@/lib/typography"
import type { StepProps } from "@/lib/form/steps"
import { getProductNamingConfig, type ProductCategoryConfig, type ProductSection } from "@/lib/form/product-naming-config"

interface Props extends StepProps {
  stepKey?: string
}

export default function ProductNamingStep({ stepKey, updateFormData, formData, onNext }: Props) {
  const config = getProductNamingConfig(stepKey || '')

  // Handle missing configuration
  if (!config) {
    console.error(`Product naming configuration not found for step: ${stepKey || 'unknown'}`)
    return (
      <SlideContainer width="wide">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-600">Configuration Error</h2>
          <p>Product naming configuration not found for step: {stepKey || 'unknown'}</p>
        </div>
      </SlideContainer>
    )
  }

  // Create dynamic selections type based on config
  type SelectionKey = string
  type Selections = Record<SelectionKey, string>

  // Initialize selections from formData or defaults
  const initialSelections: Selections = useMemo(() => {
    const selections: Selections = {}
    config.sections.forEach(section => {
      // Get current value from formData or default to first option
      const currentValue = (formData as any)[section.formField] || section.options[0].value
      selections[section.key] = currentValue
    })
    return selections
  }, [config, formData])

  const [selectedChoices, setSelectedChoices] = useState<Selections>(initialSelections)

  // Reset selections when stepKey changes to ensure correct defaults for each slide
  useEffect(() => {
    const newSelections: Selections = {}
    config.sections.forEach(section => {
      // Get current value from formData or default to first option
      const currentValue = (formData as any)[section.formField] || section.options[0].value
      newSelections[section.key] = currentValue
    })
    setSelectedChoices(newSelections)
  }, [stepKey, config]) // Reset when step or config changes

  // Persist default selections on mount to ensure they're saved even without user interaction
  useEffect(() => {
    const updates: any = {}
    const localStorageUpdates: Array<{key: string, value: string}> = []
    
    // Always ensure defaults are set on initial mount
    config.sections.forEach(section => {
      const currentValue = (formData as any)[section.formField]
      const defaultOption = section.options[0].value
      
      // Always set the default if the field is empty or undefined
      if (!currentValue || currentValue === '') {
        updates[section.formField] = defaultOption
        localStorageUpdates.push({
          key: `salonid:${section.storageKey}`,
          value: defaultOption
        })
      }
    })
    
    // Update formData if we have any updates
    if (Object.keys(updates).length > 0) {
      updateFormData(updates)
      
      // Set localStorage keys for fields that were updated
      try {
        localStorageUpdates.forEach(({key, value}) => {
          localStorage.setItem(key, value)
        })
        if (localStorageUpdates.length > 0) {
          localStorage.setItem("salonid:dateISO", new Date().toISOString())
        }
      } catch (error) {
        // localStorage not available, continue silently
      }
    }
  }, [stepKey, config]) // Run when step or config changes to set defaults

  // Check if all required products have selections
  const isComplete = useMemo(() => {
    return config.sections.every(section => 
      selectedChoices[section.key] && selectedChoices[section.key].trim() !== ''
    )
  }, [selectedChoices, config.sections])

  const handleOptionSelect = (sectionKey: string, option: string) => {
    const section = config.sections.find(s => s.key === sectionKey)
    if (!section) return

    const newSelections = { ...selectedChoices, [sectionKey]: option }
    setSelectedChoices(newSelections)

    // Build formData updates
    const updates: any = {}
    config.sections.forEach(sec => {
      updates[sec.formField] = newSelections[sec.key] || selectedChoices[sec.key]
    })
    
    updateFormData(updates)

    // Persist to localStorage
    try {
      localStorage.setItem(`salonid:${section.storageKey}`, option)
      localStorage.setItem("salonid:dateISO", new Date().toISOString())
    } catch (error) {
      // localStorage not available, continue silently
    }

    // Use manual continue - don't auto-advance
  }

  // Generate completion message based on number of products
  const getCompletionMessage = () => {
    const productCount = config.sections.length
    if (productCount === 1) {
      return isComplete 
        ? "Product geselecteerd - klik op 'Doorgaan' om verder te gaan" 
        : "Selecteer het product om door te gaan"
    } else if (productCount === 2) {
      return isComplete 
        ? "Beide producten geselecteerd - klik op 'Doorgaan' om verder te gaan" 
        : "Selecteer beide producten om door te gaan"
    } else {
      return isComplete 
        ? `Alle ${productCount} producten geselecteerd - klik op 'Doorgaan' om verder te gaan` 
        : `Selecteer alle ${productCount} producten om door te gaan`
    }
  }

  return (
    <SlideContainer width="wide">
      <section>
        <div className="mb-8">
          <h2 className={getTypographyClasses("title", { alignment: "left" })}>
            {config.title}
          </h2>
          <div className="max-w-[760px] space-y-4">
            <p className={getTypographyClasses("paragraph", { alignment: "left" })}>
              {config.description}
            </p>
            <p className={getTypographyClasses("cardDescription", { alignment: "left" })}>
              {config.instruction}
            </p>
          </div>
        </div>

        <div className="space-y-8">
          {config.sections.map((section) => (
            <div key={section.key}>
              <h3 className="text-xl font-bold text-gray-900 text-left mb-4">{section.title}</h3>
              
              <div className="space-y-3">
                {section.options.map((option) => {
                  const isSelected = selectedChoices[section.key] === option.value
                  return (
                    <div
                      key={option.value}
                      className={`p-4 rounded-lg border cursor-pointer transition-all hover:shadow-sm hover:scale-105 ${
                        isSelected ? "border-black bg-gray-50" : "border-gray-300 hover:border-gray-400"
                      }`}
                      onClick={() => handleOptionSelect(section.key, option.value)}
                    >
                      <div className="flex justify-between items-center">
                        <div className="flex items-center space-x-3">
                          <div className="text-gray-800 font-medium">{option.label}</div>
                        </div>
                        {isSelected && (
                          <div className="w-3 h-3 rounded-full bg-black flex-shrink-0" />
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Progress indicator */}
        <div className="mt-8 text-center">
          <p className="text-sm text-gray-600">
            {getCompletionMessage()}
          </p>
        </div>
      </section>
    </SlideContainer>
  )
}