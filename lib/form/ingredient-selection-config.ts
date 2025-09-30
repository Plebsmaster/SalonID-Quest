/**
 * Consolidated configuration for all ingredient selection slides (Slide30-36)
 * This replaces 7 separate .tsx files with a single data-driven approach
 */

import type { FormData } from './schema'
import { Leaf, Droplets, Shield, Grape, Wheat, Sparkles, Droplet, Heart, Zap, Sun } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export interface IngredientOption {
  name: string
  description: string
  icon: LucideIcon
}

export interface IngredientProduct {
  key: string
  title: string
  formField: keyof FormData
  marketingField?: keyof FormData
  storageKey: string
  defaultIngredient: string
}

export interface IngredientCategoryConfig {
  id: string
  title: string
  description: string
  instruction: string
  products: IngredientProduct[]
  availableIngredients: IngredientOption[]
}

// Standard ingredient options used across multiple slides
export const STANDARD_INGREDIENTS: IngredientOption[] = [
  { 
    name: "Aloë Vera", 
    description: "Kalmeert de hoofdhuid en geeft het haar een natuurlijke, stralende glans.", 
    icon: Leaf 
  },
  { 
    name: "Arganolie", 
    description: "Bevat essentiële vetzuren die zorgen voor diepe hydratie en verhoogde vitaliteit.", 
    icon: Droplets 
  },
  { 
    name: "Ceramide", 
    description: "Herstelt de natuurlijke beschermlaag van het haar, voor gladder haar met minder breuk.", 
    icon: Shield 
  },
  { 
    name: "Druivenpit Extract", 
    description: "Bevat krachtige antioxidanten die het haar voeden en beschermen.", 
    icon: Grape 
  },
  { 
    name: "Gehydrolyseerd Tarweproteïne", 
    description: "Versterkt elke haarlok van binnenuit voor sterker en gezonder haar.", 
    icon: Wheat 
  },
  { 
    name: "Jojoba-olie", 
    description: "Biedt intensieve hydratie zonder het haar zwaar te maken, voor een licht en luchtig gevoel.", 
    icon: Sparkles 
  },
  { 
    name: "Hyaluronzuur", 
    description: "Zorgt voor een intensieve hydratatieboost, waardoor het haar luxueus zacht en soepel aanvoelt.", 
    icon: Droplet 
  },
  { 
    name: "Vitamine B5", 
    description: "Behoudt vocht in het haar en biedt bescherming tegen haarbreuk, voor gezond en sterk haar.", 
    icon: Heart 
  },
  { 
    name: "Vitamine C", 
    description: "Stimuleert de collageenproductie en verbetert de natuurlijke elasticiteit, voor veerkrachtiger haar.", 
    icon: Zap 
  },
  { 
    name: "Vitamine E", 
    description: "Bevordert de haargroei en geeft het haar een natuurlijke, gezonde glans.", 
    icon: Sun 
  },
]

export const CURLY_STANDARD_INGREDIENTS: IngredientOption[] = [
  { 
    name: "Aloë Vera", 
    description: "Kalmeert de hoofdhuid en geeft het haar een natuurlijke, stralende glans.", 
    icon: Leaf 
  },
  { 
    name: "Arganolie", 
    description: "Bevat essentiële vetzuren die zorgen voor diepe hydratie en verhoogde vitaliteit.", 
    icon: Droplets 
  },
  { 
    name: "Ceramide", 
    description: "Herstelt de natuurlijke beschermlaag van het haar, voor gladder haar met minder breuk.", 
    icon: Shield 
  },
  { 
    name: "Druivenpit Extract", 
    description: "Bevat krachtige antioxidanten die het haar voeden en beschermen.", 
    icon: Grape 
  },
  { 
    name: "Gehydrolyseerd Tarweproteïne", 
    description: "Versterkt elke haarlok van binnenuit voor sterker en gezonder haar.", 
    icon: Wheat 
  },
  { 
    name: "Sheaboter", 
    description: "Voedt en verzacht intens, helpt vocht vast te houden, vermindert pluis en definieert krul zonder te verzwaren.", 
    icon: Sparkles 
  },
  { 
    name: "Hyaluronzuur", 
    description: "Zorgt voor een intensieve hydratatieboost, waardoor het haar luxueus zacht en soepel aanvoelt.", 
    icon: Droplet 
  },
  { 
    name: "Vitamine B5", 
    description: "Behoudt vocht in het haar en biedt bescherming tegen haarbreuk, voor gezond en sterk haar.", 
    icon: Heart 
  },
  { 
    name: "Vitamine C", 
    description: "Stimuleert de collageenproductie en verbetert de natuurlijke elasticiteit, voor veerkrachtiger haar.", 
    icon: Zap 
  },
  { 
    name: "Vitamine E", 
    description: "Bevordert de haargroei en geeft het haar een natuurlijke, gezonde glans.", 
    icon: Sun 
  },
]
// Reduced ingredient set for men's products and specific categories
export const MEN_INGREDIENTS: IngredientOption[] = [
  { 
    name: "Arganolie", 
    description: "Bevat essentiële vetzuren die zorgen voor diepe hydratie en verhoogde vitaliteit.", 
    icon: Droplets 
  },
  { 
    name: "UV Filter", 
    description: "Beschermt het haar tegen schadelijke UV-straling en voorkomt verkleuring.", 
    icon: Shield 
  },
  { 
    name: "Vitamine B5", 
    description: "Behoudt vocht in het haar en biedt bescherming tegen haarbreuk, voor gezond en sterk haar.", 
    icon: Heart 
  },
  { 
    name: "Vitamine E", 
    description: "Bevordert de haargroei en geeft het haar een natuurlijke, gezonde glans.", 
    icon: Sun 
  },
]

// Styling products ingredients (limited set)
export const STYLING_INGREDIENTS: IngredientOption[] = [
  { 
    name: "Arganolie", 
    description: "Bevat essentiële vetzuren die zorgen voor diepe hydratie en verhoogde vitaliteit.", 
    icon: Droplets 
  },
  { 
    name: "UV Filter", 
    description: "Biedt bescherming tegen schadelijke UV-stralen en behoudt de kleurintensiteit.", 
    icon: Shield 
  },
  { 
    name: "Vitamine B5", 
    description: "Behoudt vocht in het haar en biedt bescherming tegen haarbreuk, voor gezond en sterk haar.", 
    icon: Leaf 
  },
  { 
    name: "Vitamine E", 
    description: "Bevordert de haargroei en geeft het haar een natuurlijke, gezonde glans.", 
    icon: Sun 
  },
]

// All ingredient selection configurations
export const INGREDIENT_SELECTION_CONFIG: Record<string, IngredientCategoryConfig> = {
  'slide30': {
    id: 'slide30',
    title: 'No Yellow - Kies het ingrediënt',
    description: 'Er zijn verschillende ingrediënten die worden gebruikt voor de diverse soorten shampoos en conditioners.',
    instruction: 'Selecteer het ingrediënt dat het beste past bij jouw haarverzorgingsbehoeften voor elk product.',
    products: [
      {
        key: 'shampoo',
        title: 'No Yellow Shampoo',
        formField: 'noYellowIngredients',
        marketingField: 'marketingIngredientenNoYellowShampoo',
        storageKey: 'No Yellow ShampooIngredient',
        defaultIngredient: 'Hyaluronzuur'
      },
      {
        key: 'conditioner',
        title: 'No Yellow Conditioner',
        formField: 'noYellowIngredients',
        marketingField: 'marketingIngredientenNoYellowConditioner',
        storageKey: 'No Yellow ConditionerIngredient',
        defaultIngredient: 'Jojoba-olie'
      }
    ],
    availableIngredients: STANDARD_INGREDIENTS
  },

  'slide31': {
    id: 'slide31',
    title: 'Repair - Kies het ingrediënt',
    description: 'Er zijn verschillende ingrediënten die worden gebruikt voor de diverse soorten Repair producten.',
    instruction: 'Selecteer het ingrediënt dat het beste past bij jouw haarreparatiebehoeften voor elk product.',
    products: [
      {
        key: 'shampoo',
        title: 'Repair Shampoo',
        formField: 'repairIngredients',
        marketingField: 'marketingIngredientenRepairShampoo',
        storageKey: 'Repair ShampooIngredient',
        defaultIngredient: 'Gehydrolyseerd Tarweproteïne'
      },
      {
        key: 'conditioner',
        title: 'Repair Conditioner',
        formField: 'repairIngredients',
        marketingField: 'marketingIngredientenRepairConditioner',
        storageKey: 'Repair ConditionerIngredient',
        defaultIngredient: 'Vitamine E'
      },
      {
        key: 'mask',
        title: 'Repair Mask',
        formField: 'repairIngredients',
        marketingField: 'marketingIngredientenRepairMask',
        storageKey: 'Repair MaskIngredient',
        defaultIngredient: 'Vitamine B5'
      }
    ],
    availableIngredients: STANDARD_INGREDIENTS
  },

  'slide32': {
    id: 'slide32',
    title: 'Color - Kies het ingrediënt',
    description: 'Er zijn verschillende ingrediënten die worden gebruikt voor de diverse soorten Color producten.',
    instruction: 'Selecteer het ingrediënt dat het beste past bij jouw kleurverzorgingsbehoeften voor elk product.',
    products: [
      {
        key: 'shampoo',
        title: 'Color Shampoo',
        formField: 'colorIngredients',
        marketingField: 'marketingIngredientenColorShampoo',
        storageKey: 'Color ShampooIngredient',
        defaultIngredient: 'Vitamine C'
      },
      {
        key: 'conditioner',
        title: 'Color Conditioner',
        formField: 'colorIngredients',
        marketingField: 'marketingIngredientenColorConditioner',
        storageKey: 'Color ConditionerIngredient',
        defaultIngredient: 'Arganolie'
      },
      {
        key: 'mask',
        title: 'Color Mask',
        formField: 'colorIngredients',
        marketingField: 'marketingIngredientenColorMask',
        storageKey: 'Color MaskIngredient',
        defaultIngredient: 'Vitamine E'
      }
    ],
    availableIngredients: STANDARD_INGREDIENTS
  },

  'slide33': {
    id: 'slide33',
    title: 'Curly Girl - Kies het ingrediënt',
    description: 'Er zijn verschillende ingrediënten die worden gebruikt voor de diverse soorten Curly Girl producten.',
    instruction: 'Selecteer het ingrediënt dat het beste past bij jouw krullenverzorgingsbehoeften voor elk product.',
    products: [
      {
        key: 'shampoo',
        title: 'Curly Girl Shampoo',
        formField: 'curlyGirlIngredients',
        marketingField: 'marketingIngredientenCurlyGirlShampoo',
        storageKey: 'Curly Girl ShampooIngredient',
        defaultIngredient: 'Aloë Vera'
      },
      {
        key: 'conditioner',
        title: 'Curly Girl Conditioner',
        formField: 'curlyGirlIngredients',
        marketingField: 'marketingIngredientenCurlyGirlConditioner',
        storageKey: 'Curly Girl ConditionerIngredient',
        defaultIngredient: 'Sheaboter'
      },
      {
        key: 'mask',
        title: 'Curly Girl Mask',
        formField: 'curlyGirlIngredients',
        marketingField: 'marketingIngredientenCurlyGirlMask',
        storageKey: 'Curly Girl MaskIngredient',
        defaultIngredient: 'Hyaluronzuur'
      }
    ],
    availableIngredients: CURLY_STANDARD_INGREDIENTS
  },

  'slide34': {
    id: 'slide34',
    title: 'Mannen Shampoo - Kies het ingrediënt',
    description: 'Er zijn verschillende ingrediënten die worden gebruikt voor Mannen Shampoo.',
    instruction: 'Selecteer het ingrediënt dat het beste past bij jouw mannenhaar verzorgingsbehoeften.',
    products: [
      {
        key: 'shampoo',
        title: 'Mannen Shampoo',
        formField: 'mannenShampooIngredient',
        marketingField: 'marketingIngredientenMannenShampoo',
        storageKey: 'Mannen ShampooIngredient',
        defaultIngredient: 'Vitamine B5'
      }
    ],
    availableIngredients: STANDARD_INGREDIENTS
  },

  'slide35': {
    id: 'slide35',
    title: 'Treatment - Kies de ingrediënten',
    description: 'Er zijn verschillende ingrediënten die worden gebruikt voor de treatment producten.',
    instruction: 'Selecteer het ingrediënt dat het beste past bij jouw verzorgingsbehoeften.',
    products: [
      {
        key: 'serum',
        title: 'Haarserum',
        formField: 'treatmentIngredients',
        marketingField: 'marketingIngredientenHaarserum',
        storageKey: 'HaarserumIngredient',
        defaultIngredient: 'Vitamine B5'
      },
      {
        key: 'leavein',
        title: 'Leave-in conditioner',
        formField: 'treatmentIngredients',
        marketingField: 'marketingIngredientenLeaveinConditioner',
        storageKey: 'LeaveinConditionerIngredient',
        defaultIngredient: 'Vitamine B5'
      }
    ],
    availableIngredients: MEN_INGREDIENTS
  },

  'slide36a': {
    id: 'slide36a',
    title: 'Styling – Ingrediënten (Hairspray & Mousse)',
    description: 'Er zijn verschillende ingrediënten die worden gebruikt voor Hairspray en Mousse producten.',
    instruction: 'Selecteer het ingrediënt dat het beste past bij jouw styling behoeften voor elk product.',
    products: [
      {
        key: 'haarlak',
        title: 'Haarlak',
        formField: 'stylingProductsIngredientsGroup1',
        marketingField: 'marketingIngredientenHaarlak',
        storageKey: 'HaarlakIngredient',
        defaultIngredient: 'UV Filter'
      },
      {
        key: 'mousse',
        title: 'Mousse',
        formField: 'stylingProductsIngredientsGroup1',
        marketingField: 'marketingIngredientenMousse',
        storageKey: 'MousseIngredient',
        defaultIngredient: 'Vitamine B5'
      }
    ],
    availableIngredients: STYLING_INGREDIENTS
  },

  'slide36b': {
    id: 'slide36b',
    title: 'Styling – Ingrediënten (Dry Shampoo, Gel, Texture Paste, Fiber Paste, Cream Paste)',
    description: 'Er zijn verschillende ingrediënten die worden gebruikt voor de overige styling producten.',
    instruction: 'Selecteer het ingrediënt dat het beste past bij jouw styling behoeften voor elk product.',
    products: [
      {
        key: 'droogshampoo',
        title: 'Droogshampoo',
        formField: 'stylingProductsIngredientsGroup2',
        marketingField: 'marketingIngredientenDroogshampoo',
        storageKey: 'DroogshampooIngredient',
        defaultIngredient: 'Arganolie'
      },
      {
        key: 'gel',
        title: 'Gel',
        formField: 'stylingProductsIngredientsGroup2',
        marketingField: 'marketingIngredientenGel',
        storageKey: 'GelIngredient',
        defaultIngredient: 'Vitamine B5'
      },
      {
        key: 'texturePaste',
        title: 'Texture Paste',
        formField: 'stylingProductsIngredientsGroup2',
        marketingField: 'marketingIngredientenTexturePaste',
        storageKey: 'TexturePasteIngredient',
        defaultIngredient: 'Vitamine E'
      },
      {
        key: 'fiberPaste',
        title: 'Fiber Paste',
        formField: 'stylingProductsIngredientsGroup2',
        marketingField: 'marketingIngredientenFiberPaste',
        storageKey: 'FiberPasteIngredient',
        defaultIngredient: 'Vitamine E'
      },
      {
        key: 'creamPaste',
        title: 'Cream Paste',
        formField: 'stylingProductsIngredientsGroup2',
        marketingField: 'marketingIngredientenCreamPaste',
        storageKey: 'CreamPasteIngredient',
        defaultIngredient: 'Vitamine B5'
      }
    ],
    availableIngredients: STYLING_INGREDIENTS
  },

  // Legacy configuration for backward compatibility
  'slide36': {
    id: 'slide36',
    title: 'Styling Products - Kies de ingrediënten',
    description: 'Er zijn verschillende ingrediënten die worden gebruikt voor de diverse styling producten.',
    instruction: 'Selecteer het ingrediënt dat het beste past bij jouw styling behoeften voor elk product.',
    products: [
      {
        key: 'haarlak',
        title: 'Haarlak',
        formField: 'stylingProductsIngredients',
        marketingField: 'marketingIngredientenHaarlak',
        storageKey: 'HaarlakIngredient',
        defaultIngredient: 'UV Filter'
      },
      {
        key: 'mousse',
        title: 'Mousse',
        formField: 'stylingProductsIngredients',
        marketingField: 'marketingIngredientenMousse',
        storageKey: 'MousseIngredient',
        defaultIngredient: 'Vitamine B5'
      },
      {
        key: 'droogshampoo',
        title: 'Droogshampoo',
        formField: 'stylingProductsIngredients',
        marketingField: 'marketingIngredientenDroogshampoo',
        storageKey: 'DroogshampooIngredient',
        defaultIngredient: 'Arganolie'
      },
      {
        key: 'gel',
        title: 'Gel',
        formField: 'stylingProductsIngredients',
        marketingField: 'marketingIngredientenGel',
        storageKey: 'GelIngredient',
        defaultIngredient: 'Vitamine B5'
      },
      {
        key: 'texturePaste',
        title: 'Texture Paste',
        formField: 'stylingProductsIngredients',
        marketingField: 'marketingIngredientenTexturePaste',
        storageKey: 'TexturePasteIngredient',
        defaultIngredient: 'Vitamine E'
      },
      {
        key: 'fiberPaste',
        title: 'Fiber Paste',
        formField: 'stylingProductsIngredients',
        marketingField: 'marketingIngredientenFiberPaste',
        storageKey: 'FiberPasteIngredient',
        defaultIngredient: 'Vitamine E'
      },
      {
        key: 'creamPaste',
        title: 'Cream Paste',
        formField: 'stylingProductsIngredients',
        marketingField: 'marketingIngredientenCreamPaste',
        storageKey: 'CreamPasteIngredient',
        defaultIngredient: 'Vitamine B5'
      },
    ],
    availableIngredients: STYLING_INGREDIENTS
  }
}

  
/**
 * Get configuration for a specific step
 */
export function getIngredientSelectionConfig(stepId: string): IngredientCategoryConfig | null {
  return INGREDIENT_SELECTION_CONFIG[stepId] || null
}

/**
 * Get all available ingredient selection step IDs
 */
export function getIngredientSelectionStepIds(): string[] {
  return Object.keys(INGREDIENT_SELECTION_CONFIG)
}