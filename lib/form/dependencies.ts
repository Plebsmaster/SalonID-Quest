/**
 * Field dependency configuration for cascade clearing in the form wizard.
 * When a field changes, all its dependent fields are automatically cleared
 * to ensure data consistency and prevent navigation errors.
 */

import type { FormData } from './schema'

interface ConditionalClear {
  condition: (oldValue: any, newValue: any) => boolean
  fields: string[]
}

interface FieldDependency {
  clearFields: string[]
  conditionalClears?: ConditionalClear[]
}

type DependencyMap = Record<string, FieldDependency>

/**
 * Complete field dependency map.
 * When a key field changes, all fields in clearFields are reset.
 * ConditionalClears are applied based on specific value transitions.
 */
export const fieldDependencies: DependencyMap = {
  // ===== STYLE SELECTION =====
  'style': {
    clearFields: [
      'elegantStyle',
      'modernStyle', 
      'styleVariant',
      'selectedStyleImage',
      'variantNumber',
      'kleurZwartWit', // Slide16 color choice
      'textColor'      // May be style-specific
    ],
    conditionalClears: [
      {
        // When switching from elegant to modern, clear elegant-specific fields
        condition: (oldValue, newValue) => oldValue === 'elegant' && newValue === 'modern',
        fields: ['elegantStyle']
      },
      {
        // When switching from modern to elegant, clear modern-specific fields  
        condition: (oldValue, newValue) => oldValue === 'modern' && newValue === 'elegant',
        fields: ['modernStyle']
      }
    ]
  },

  // ===== ELEGANT STYLE CHANGES =====
  'elegantStyle': {
    clearFields: [
      'styleVariant',
      'selectedStyleImage',
      'variantNumber'
    ],
    conditionalClears: [
      {
        // Clear variants when switching between styles with/without variants
        condition: (oldValue, newValue) => {
          const hasVariantsOld = ['elegant1', 'elegant2'].includes(oldValue)
          const hasVariantsNew = ['elegant1', 'elegant2'].includes(newValue)
          return hasVariantsOld !== hasVariantsNew || (hasVariantsOld && oldValue !== newValue)
        },
        fields: ['styleVariant', 'variantNumber', 'selectedStyleImage']
      }
    ]
  },

  // ===== MODERN STYLE CHANGES =====
  'modernStyle': {
    clearFields: [
      'styleVariant',
      'selectedStyleImage',
      'variantNumber'
    ],
    conditionalClears: [
      {
        // Clear variants when switching between styles with/without variants
        condition: (oldValue, newValue) => {
          const hasVariantsOld = ['modern1', 'modern2'].includes(oldValue)
          const hasVariantsNew = ['modern1', 'modern2'].includes(newValue)
          return hasVariantsOld !== hasVariantsNew || (hasVariantsOld && oldValue !== newValue)
        },
        fields: ['styleVariant', 'variantNumber', 'selectedStyleImage']
      }
    ]
  },

  // ===== COLOR SCHEME CHANGES =====
  'colorScheme': {
    clearFields: [],
    conditionalClears: [
      {
        // Only clear color palette fields when changing AWAY from color mode
        // Don't clear when selecting color mode for the first time
        condition: (oldValue, newValue) => {
          // Clear when going from "Kleur" to something else (Zwart/Wit)
          return oldValue === 'Kleur' && newValue !== 'Kleur'
        },
        fields: ['colorPalette', 'finalColorChoice', 'productColors', 'colorMode']
      }
    ]
  },

  'kleurZwartWit': {
    clearFields: [],
    conditionalClears: [
      {
        // Only clear color palette fields when changing AWAY from "Kleur" (to Zwart or Wit)
        // Don't clear when selecting "Kleur" for the first time or changing back to "Kleur"
        condition: (oldValue, newValue) => oldValue === 'Kleur' && newValue !== 'Kleur',
        fields: ['colorPalette', 'productColors', 'colorMode']
      }
    ]
  },

  // ===== ICON SELECTION =====
  'icoonJaNee': {
    clearFields: [
      'iconChoice',
      'Icoon',
      'selectedIcon'
    ]
  },

  // ===== PRODUCT NAMING =====
  'productNamingChoice': {
    clearFields: [
      // No Yellow products
      'naamNoYellowShampoo',
      'naamNoYellowConditioner',
      // Repair products
      'naamRepairShampoo',
      'naamRepairConditioner',
      'naamRepairMask',
      // Color products
      'naamColorShampoo',
      'naamColorConditioner',
      'naamColorMask',
      // Curly Girl products
      'naamCurlyGirlShampoo',
      'naamCurlyGirlConditioner',
      'naamCurlyGirlMask',
      // Styling products
      'naamHaarlak',
      'naamMousse',
      'naamDroogshampoo',
      'naamGel',
      'naamTexturePaste',
      'naamFiberPaste',
      'naamCreamPaste',
      // Other products
      'naamMannenShampoo',
      'naamHaarserum',
      'naamLeavein'
    ]
  },

  // ===== CLAIM CHOICE =====
  'metZonderClaim': {
    clearFields: [
      'claimChoice',
      // No Yellow claims
      'standaardClaimNoYellowShampoo',
      'standaardClaimNoYellowConditioner',
      'noYellowClaims',
      // Repair claims
      'standaardClaimRepairShampoo',
      'standaardClaimRepairConditioner',
      'standaardClaimRepairMask',
      'repairClaims',
      // Color claims
      'standaardClaimColorShampoo',
      'standaardClaimColorConditioner',
      'standaardClaimColorMask',
      'colorClaims',
      // Curly Girl claims
      'standaardClaimCurlyGirlShampoo',
      'standaardClaimCurlyGirlConditioner',
      'standaardClaimCurlyGirlMask',
      'curlyGirlClaims',
      // Men's claims
      'standaardClaimMannenShampoo',
      'mannenClaims',
      // Treatment claims
      'standaardClaimHaarserum',
      'standaardClaimLeavein',
      'haarseurumClaims',
      // Styling claims
      'standaardClaimHaarlak',
      'standaardClaimMousse',
      'standaardClaimDroogShampoo',
      'stylingClaims'
    ]
  },

  // ===== INGREDIENT CHOICE =====
  'ingredientChoice': {
    clearFields: [
      'ingredients',
      // No Yellow ingredients
      'noYellowIngredients',
      'marketingIngredientenNoYellowShampoo',
      'marketingIngredientenNoYellowConditioner',
      // Repair ingredients
      'repairIngredients',
      'marketingIngredientenRepairShampoo',
      'marketingIngredientenRepairConditioner',
      'marketingIngredientenRepairMask',
      // Color ingredients
      'colorIngredients',
      'marketingIngredientenColorShampoo',
      'marketingIngredientenColorConditioner',
      'marketingIngredientenColorMask',
      // Curly Girl ingredients
      'curlyGirlIngredients',
      'marketingIngredientenCurlyGirlShampoo',
      'marketingIngredientenCurlyGirlConditioner',
      'marketingIngredientenCurlyGirlMask',
      // Men's ingredients
      'mannenShampooIngredient',
      'marketingIngredientenMannenShampoo',
      // Treatment ingredients
      'treatmentIngredients',
      'marketingIngredientenHaarserum',
      'marketingIngredientenLeaveinConditioner',
      // Styling ingredients
      'stylingProductsIngredients',
      'marketingIngredientenHaarlak',
      'marketingIngredientenMousse',
      'marketingIngredientenDroogshampoo',
      'marketingIngredientenGel',
      'marketingIngredientenTexturePaste',
      'marketingIngredientenFiberPaste',
      'marketingIngredientenCreamPaste'
    ]
  },

  // ===== QR CODE CHOICE =====
  'qrCodeChoice': {
    clearFields: [
      'qrCode',
      'qrCodeNormalized',
      'qrCodeSource',
      'qrCodeIsValid'
    ]
  },

  // ===== SLOGAN CHOICE =====
  'sloganChoice': {
    clearFields: [
      'quote'
    ]
  },

  // ===== LOGO/BRAND CHOICE =====
  'logoOfMerknaam': {
    clearFields: [
      'merknaam',
      'naamLogo',
      'afbeeldingsURL'
    ]
  },

  // ===== COLOR MODE =====
  'colorMode': {
    clearFields: [
      'productColors'
    ]
  }
}

/**
 * Get all fields that should be cleared when a field changes.
 * This includes direct dependencies and conditional dependencies.
 */
export function getDependentFields(
  changedField: string,
  oldValue: any,
  newValue: any
): string[] {
  const dependency = fieldDependencies[changedField]
  if (!dependency) return []

  const fieldsToCleer: string[] = []

  // Always clear direct dependencies
  fieldsToCleer.push(...dependency.clearFields)

  // Check conditional clears
  if (dependency.conditionalClears) {
    for (const conditional of dependency.conditionalClears) {
      if (conditional.condition(oldValue, newValue)) {
        fieldsToCleer.push(...conditional.fields)
      }
    }
  }

  // Remove duplicates
  return [...new Set(fieldsToCleer)]
}

/**
 * Build an object that sets all specified fields to their empty/null state.
 */
export function buildClearObject(fieldsToClear: string[]): Partial<FormData> {
  const clearObject: Partial<FormData> = {}

  for (const field of fieldsToClear) {
    // Set appropriate empty value based on field type
    // Most fields can be set to null, but some need specific empty values
    switch (field) {
      case 'ingredients':
        clearObject[field] = []
        break
      case 'productColors':
        clearObject[field] = {} as any
        break
      case 'noYellowIngredients':
      case 'repairIngredients':
      case 'colorIngredients':
      case 'curlyGirlIngredients':
      case 'treatmentIngredients':
      case 'stylingProductsIngredients':
        clearObject[field] = {} as any
        break
      case 'selectedIcon':
      case 'qrCodeIsValid':
        clearObject[field] = false
        break
      default:
        // For strings and enums, set to empty string or null
        clearObject[field as keyof FormData] = null as any
    }
  }

  return clearObject
}

/**
 * Debug helper to log clearing operations.
 */
export function logClearingOperation(
  changedFields: string[],
  clearedFields: string[],
  oldValues: Record<string, any>
): void {
  if (clearedFields.length > 0) {
    console.log('[Form Clear] Cascade clearing triggered:', {
      changed: changedFields,
      clearing: clearedFields,
      oldValues: clearedFields.reduce((acc, field) => {
        if (oldValues[field] !== null && oldValues[field] !== undefined && oldValues[field] !== '') {
          acc[field] = oldValues[field]
        }
        return acc
      }, {} as Record<string, any>)
    })
  }
}