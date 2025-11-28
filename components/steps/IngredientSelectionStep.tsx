"use client"

import { useState, useMemo, useEffect } from "react"
import { SlideContainer } from "@/components/ui/slide-container"
import { getTypographyClasses } from "@/lib/typography"
import type { StepProps } from "@/lib/form/steps"
import { getIngredientSelectionConfig, type IngredientCategoryConfig, type IngredientProduct, type IngredientOption } from "@/lib/form/ingredient-selection-config"
import type { FormData } from "@/lib/form/schema"

interface Props extends StepProps {
  stepKey?: string
}

export default function IngredientSelectionStep({ stepKey, updateFormData, formData, onNext }: Props) {
  const config = getIngredientSelectionConfig(stepKey || '')

  // Handle missing configuration
  if (!config) {
    console.error(`Ingredient selection configuration not found for step: ${stepKey || 'unknown'}`)
    return (
      <SlideContainer width="wide">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-600">Configuration Error</h2>
          <p>Ingredient selection configuration not found for step: {stepKey || 'unknown'}</p>
        </div>
      </SlideContainer>
    )
  }

  // Helper function to get the correct ingredients for a product
  const getIngredientsForProduct = (
    product: IngredientProduct, 
    categoryIngredients: IngredientOption[]
  ): IngredientOption[] => {
    return product.availableIngredients || categoryIngredients;
  }

  // Create dynamic selections type based on config
  type SelectionKey = string
  type Selections = Record<SelectionKey, string>

  // Helper function to detect if a formField is a single-value field or object-based
  const isSingleValueField = (formField: keyof FormData): boolean => {
    // Single-value fields end with "Ingredient" (like mannenShampooIngredient)
    // Object-based fields end with "Ingredients" (like curlyGirlIngredients, treatmentIngredients)
    return formField.toString().endsWith('Ingredient')
  }

  // Helper function to get current selection for a product
  const getCurrentSelection = (product: IngredientProduct): string => {
    if (isSingleValueField(product.formField)) {
      // Single value fields
      return (formData as any)[product.formField] || product.defaultIngredient
    } else {
      // Object-based fields (like noYellowIngredients.shampoo)
      const categoryData = (formData as any)[product.formField] || {}
      return categoryData[product.key] || product.defaultIngredient
    }
  }

  // Initialize selections from formData or defaults
  const initialSelections: Selections = useMemo(() => {
    const selections: Selections = {}
    config.products.forEach(product => {
      selections[product.key] = getCurrentSelection(product)
    })
    return selections
  }, [config, formData])

  const [selectedChoices, setSelectedChoices] = useState<Selections>(initialSelections)

  // Reset selections when stepKey changes to ensure correct defaults for each slide
  useEffect(() => {
    const newSelections: Selections = {}
    config.products.forEach(product => {
      newSelections[product.key] = getCurrentSelection(product)
    })
    setSelectedChoices(newSelections)
  }, [stepKey, config]) // Reset when step or config changes

  // Persist default selections on mount to ensure they're saved even without user interaction
  useEffect(() => {
    const updates: any = {}
    const localStorageUpdates: Array<{key: string, value: string}> = []

    let hasUpdates = false

    // Check each product individually and only set defaults for missing ones
    config.products.forEach(product => {
      const currentValue = getCurrentSelection(product)
      const isCurrentlyEmpty = !currentValue || currentValue === ''

      if (isCurrentlyEmpty) {
        const defaultValue = product.defaultIngredient

        if (isSingleValueField(product.formField)) {
          // Single value fields
          updates[product.formField] = defaultValue
          if (product.marketingField) {
            updates[product.marketingField] = defaultValue
          }
        } else {
          // Object-based fields
          if (!updates[product.formField]) {
            updates[product.formField] = { ...((formData as any)[product.formField] || {}) }
          }
          updates[product.formField][product.key] = defaultValue

          if (product.marketingField) {
            updates[product.marketingField] = defaultValue
          }
        }

        localStorageUpdates.push({
          key: `salonid:${product.storageKey}`,
          value: defaultValue
        })
        hasUpdates = true
      }
    })

    // Only update if there are actual changes needed
    if (hasUpdates) {
      updateFormData(updates)

      // Only set localStorage keys for fields that were updated
      try {
        localStorageUpdates.forEach(({key, value}) => {
          localStorage.setItem(key, value)
        })
        localStorage.setItem("salonid:dateISO", new Date().toISOString())
      } catch (error) {
        // localStorage not available, continue silently
      }

      // Sync selectedChoices state with final values (existing + applied defaults)
      const finalSelections: Selections = {}
      config.products.forEach(product => {
        const finalValue = getCurrentSelection(product) || product.defaultIngredient
        finalSelections[product.key] = finalValue
      })
      setSelectedChoices(finalSelections)
    }
  }, [stepKey, config]) // Run when step or config changes to set defaults

  // Check if all required products have selections
  const isComplete = useMemo(() => {
    return config.products.every(product => 
      selectedChoices[product.key] && selectedChoices[product.key].trim() !== ''
    )
  }, [selectedChoices, config.products])

  // Ensure formData is synchronized with current selections when step loads
  // This fixes the issue where pre-selected ingredients don't enable global navigation
  useEffect(() => {
    if (isComplete) {
      const updates: any = {}
      let hasUpdates = false

      // Ensure all current selections are properly reflected in formData
      config.products.forEach(product => {
        const currentSelection = selectedChoices[product.key]
        if (currentSelection && currentSelection.trim() !== '') {
          if (isSingleValueField(product.formField)) {
            // Single value fields
            const currentValue = (formData as any)[product.formField]
            if (currentValue !== currentSelection) {
              updates[product.formField] = currentSelection
              if (product.marketingField) {
                updates[product.marketingField] = currentSelection
              }
              hasUpdates = true
            }
          } else {
            // Object-based fields
            const categoryData = (formData as any)[product.formField] || {}
            if (categoryData[product.key] !== currentSelection) {
              if (!updates[product.formField]) {
                updates[product.formField] = { ...categoryData }
              }
              updates[product.formField][product.key] = currentSelection
              if (product.marketingField) {
                updates[product.marketingField] = currentSelection
              }
              hasUpdates = true
            }
          }
        }
      })

      // Only update if there are changes needed
      if (hasUpdates) {
        updateFormData(updates)
      }
    }
  }, [isComplete, selectedChoices, config.products, formData, updateFormData])

  const handleOptionSelect = (productKey: string, ingredientName: string) => {
    const product = config.products.find(p => p.key === productKey)
    if (!product) return

    const newSelections = { ...selectedChoices, [productKey]: ingredientName }
    setSelectedChoices(newSelections)

    // Build formData updates
    const updates: any = {}

    if (isSingleValueField(product.formField)) {
      // Single value fields
      updates[product.formField] = ingredientName
      if (product.marketingField) {
        updates[product.marketingField] = ingredientName
      }
    } else {
      // Object-based fields - build the complete object
      const categoryUpdates: any = {}
      config.products.forEach(prod => {
        if (prod.formField === product.formField) {
          categoryUpdates[prod.key] = prod.key === productKey ? ingredientName : (newSelections[prod.key] || selectedChoices[prod.key])
        }
      })
      updates[product.formField] = categoryUpdates

      // Update marketing fields individually
      if (product.marketingField) {
        updates[product.marketingField] = ingredientName
      }
    }

    updateFormData(updates)

    // Persist to localStorage
    try {
      localStorage.setItem(`salonid:${product.storageKey}`, ingredientName)
      localStorage.setItem("salonid:dateISO", new Date().toISOString())
    } catch (error) {
      // localStorage not available, continue silently
    }

    // Use manual continue - don't auto-advance
  }

  // Generate completion message based on number of products
  const getCompletionMessage = () => {
    const productCount = config.products.length
    if (productCount === 1) {
      return isComplete 
        ? "Ingrediënt geselecteerd - klik op 'Doorgaan' om verder te gaan" 
        : "Selecteer het ingrediënt om door te gaan"
    } else if (productCount === 2) {
      return isComplete 
        ? "Beide ingrediënten geselecteerd - klik op 'Doorgaan' om verder te gaan" 
        : "Selecteer beide ingrediënten om door te gaan"
    } else {
      return isComplete 
        ? `Alle ${productCount} ingrediënten geselecteerd - klik op 'Doorgaan' om verder te gaan` 
        : `Selecteer alle ${productCount} ingrediënten om door te gaan`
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
          {config.products.map((product) => {
            // Get the correct ingredients for this specific product
            const ingredients = getIngredientsForProduct(product, config.availableIngredients)

            return (
              <div key={product.key}>
                <h3 className="text-xl font-bold text-gray-900 text-left mb-4">{product.title}</h3>

                <div className="space-y-3 mt-4">
                  {ingredients.map((ingredient) => {
                    const selected = selectedChoices[product.key] === ingredient.name
                    const IconComponent = ingredient.icon

                    return (
                      <div
                        key={ingredient.name}
                        className={`p-4 rounded-lg border cursor-pointer transition-all hover:shadow-sm hover:scale-105 ${
                          selected ? "border-black bg-gray-50" : "border-gray-300 hover:border-gray-400"
                        }`}
                        onClick={() => handleOptionSelect(product.key, ingredient.name)}
                      >
                        <div className="flex justify-between items-center">
                          <div className="flex items-center space-x-4">
                            <div className="flex-shrink-0">
                              <IconComponent className="w-6 h-6 text-gray-600" />
                            </div>
                            <div className="flex-1">
                              <div className="text-gray-800 font-medium mb-1">{ingredient.name}</div>
                              <p className="text-sm text-gray-600">{ingredient.description}</p>
                            </div>
                          </div>
                          {selected && (
                            <div className="w-3 h-3 rounded-full bg-black flex-shrink-0" />
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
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