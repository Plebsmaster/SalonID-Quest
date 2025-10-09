/**
 * Consolidated configuration for all ingredient selection slides (Slide30-36)
 * This replaces 7 separate .tsx files with a single data-driven approach
 */

import type { FormData } from './schema'
import { Leaf, Droplets, Shield, Grape, Wheat, Sparkles, Droplet, Heart, Zap, Sun, Flame, Coffee, TreePine, Flower2, Candy, PillBottle  } from 'lucide-react'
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
  availableIngredients?: IngredientOption[] 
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

// Standard ingredient options used across multiple slides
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
    name: "Hyaluronzuur", 
    description: "Zorgt voor een intensieve hydratatieboost, waardoor het haar luxueus zacht en soepel aanvoelt.", 
    icon: Droplet 
  },
  { 
    name: "Sheaboter", 
    description: "Voedt en verzacht intens, helpt vocht vast te houden, vermindert pluis en definieert krul zonder te verzwaren.", 
    icon: Sparkles 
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

// Styling products ingredients (limited set)
export const STYLING_INGREDIENTS_PRODUCTS: IngredientOption[] = [
  { 
    name: "Aloë Vera",
    description: "Kalmeert de hoofdhuid en geeft lichte hydratatie zonder de hold of matte finish te verstoren.",
    icon: Leaf
  },
  { 
    name: "Arganolie",
    description: "Temt pluis en voegt een subtiele, verzorgde glans toe met een flexibele finish.",
    icon: Droplets
  },
  { 
    name: "Jojoba-olie",
    description: "Lichtgewicht slip voor gelijkmatige verdeling en easy restyle, zonder te verzwaren.",
    icon: Sparkles
  },
  { 
    name: "Kokosolie",
    description: "Verzorgt en geeft controle over flyaways; helpt tegen droogte in stevige pastes.",
    icon: Droplets
  },
  { 
    name: "Sheaboter",
    description: "Maakt de pasta kneedbaar voor herwerkbare hold met een zachte, matte look.",
    icon: Candy
  },
  { 
    name: "Keratine",
    description: "Versterkt de haarvezel voor voller ogende textuur en betere definitie.",
    icon: Shield
  },
  { 
    name: "Kaolien",
    description: "Voegt grip en volume toe met een droge, matte finish.",
    icon: PillBottle 
  },
  { 
    name: "Hyaluronzuur",
    description: "Houdt vocht vast zodat de pasta soepel blijft en het haar niet uitdroogt.",
    icon: Droplet
  },
  { 
    name: "Vitamine B5",
    description: "Verdikt zichtbaar, geeft body en verbetert de ‘memory’ van flexibele hold.",
    icon: Heart
  },
  { 
    name: "Rozemarijnolie",
    description: "Verfrist de hoofdhuid en geeft een schone, kruidige finishbeleving.",
    icon: Flower2 
  },
]
export const VOLUME_GEL_INGREDIENTS: IngredientOption[] = [
  {
    name: "Gehydrolyseerd Tarweproteïne",
    description: "Vergroot de haardiameter voor direct meer body met flexibele, niet-harde hold.",
    icon: Wheat
  },
  {
    name: "Gehydrolyseerde Rijstproteïne",
    description: "Lichtgewicht verdikking en ‘lift’ vanaf de aanzet voor veerkracht en bounce.",
    icon: Wheat
  },
  {
    name: "Vitamine B5",
    description: "Bindt vocht voor voller ogend haar, verbetert grip en houdt volume langer vast.",
    icon: Heart
  },
  {
    name: "Aloë Vera",
    description: "Hydrateert zonder te verzwaren en helpt een schone, luchtige finish te behouden.",
    icon: Leaf
  },
  {
    name: "Cafeïne",
    description: "Verfrist de hoofdhuid en geeft een energieke feel, ideaal voor ‘root-lift’.",
    icon: Coffee
  },
  {
    name: "Bamboe Extract",
    description: "Silicarijk voor extra stevigheid en structuur; ondersteunt langdurige volume-hold.",
    icon: TreePine
  },
  {
    name: "Hyaluronzuur",
    description: "Plumpt en hydrateert, voorkomt uitdroging door gel en houdt het haar soepel.",
    icon: Droplet
  },
  {
    name: "Keratine Amino Zuren",
    description: "Versterkt en vult aan voor gladde vezels met meer body en controle.",
    icon: Shield
  },
  {
    name: "Ginseng Extract",
    description: "Verkwikt de hoofdhuid en draagt bij aan een fris, licht volumegevoel.",
    icon: Zap
  },
  {
    name: "Acacia Gom",
    description: "Natuurlijke volumizer en fixatief: bouwt luchtige dikte met flexibele, niet-plakkerige hold en betere humiditeitsweerstand.",
    icon: Droplets 
  },
]
// All ingredient selection configurations
export const INGREDIENT_SELECTION_CONFIG: Record<string, IngredientCategoryConfig> = {
  'slide30': {
    id: 'slide30',
    title: 'No Yellow lijn - Kies je ingrediënten',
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
    title: 'Repair lijn - Kies je ingrediënten',
    description: 'Er zijn verschillende ingrediënten die worden gebruikt voor de diverse soorten Repair producten.',
    instruction: 'Selecteer het ingrediënt dat het beste past bij jouw haarreparatiebehoeften voor elk product.',
    products: [
      {
        key: 'shampoo',
        title: 'Repair Shampoo',
        formField: 'repairIngredients',
        marketingField: 'marketingIngredientenRepairShampoo',
        storageKey: 'Repair ShampooIngredient',
        defaultIngredient: 'Biotine'
      },
      {
        key: 'conditioner',
        title: 'Repair Conditioner',
        formField: 'repairIngredients',
        marketingField: 'marketingIngredientenRepairConditioner',
        storageKey: 'Repair ConditionerIngredient',
        defaultIngredient: 'Arganolie'
      },
      {
        key: 'mask',
        title: 'Repair Mask',
        formField: 'repairIngredients',
        marketingField: 'marketingIngredientenRepairMask',
        storageKey: 'Repair MaskIngredient',
        defaultIngredient: 'Gehydrolyseerd Tarweproteïne'
      }
    ],
    availableIngredients: STANDARD_INGREDIENTS
  },

  'slide32': {
    id: 'slide32',
    title: 'Color lijn - Kies je ingrediënten',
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
        defaultIngredient: 'Vitamine E'
      },
      {
        key: 'mask',
        title: 'Color Mask',
        formField: 'colorIngredients',
        marketingField: 'marketingIngredientenColorMask',
        storageKey: 'Color MaskIngredient',
        defaultIngredient: 'Druivenpit Extract'
      }
    ],
    availableIngredients: STANDARD_INGREDIENTS
  },

  'slide33': {
    id: 'slide33',
    title: 'Curly Girl lijn - Kies je ingrediënten',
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
    title: 'Mannen Shampoo - Kies je ingrediënt',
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
    availableIngredients: MEN_INGREDIENTS
  },

  'slide35': {
    id: 'slide35',
    title: 'Treatment - Kies je ingrediënten',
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
    title: 'Styling Sprays - Kies je ingrediënten',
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
    ],
    availableIngredients: STYLING_INGREDIENTS
  },

  'slide36b': {
    id: 'slide36b',
    title: 'Styling Products - Kies je ingrediënten',
    description: 'Er zijn verschillende ingrediënten die worden gebruikt voor de diverse styling producten.',
    instruction: 'Selecteer het ingrediënt dat het beste past bij jouw styling behoeften voor elk product.',
    products: [
      {
        key: 'gel',
        title: 'Gel',
        formField: 'stylingProductsIngredients',
        marketingField: 'marketingIngredientenGel',
        storageKey: 'GelIngredient',
        defaultIngredient: 'Vitamine B5',
        availableIngredients: VOLUME_GEL_INGREDIENTS,
      },
      {
        key: 'texturePaste',
        title: 'Texture Paste',
        formField: 'stylingProductsIngredients',
        marketingField: 'marketingIngredientenTexturePaste',
        storageKey: 'TexturePasteIngredient',
        defaultIngredient: 'Kaolien'
      },
      {
        key: 'fiberPaste',
        title: 'Fiber Paste',
        formField: 'stylingProductsIngredients',
        marketingField: 'marketingIngredientenFiberPaste',
        storageKey: 'FiberPasteIngredient',
        defaultIngredient: 'Keratine'
      },
      {
        key: 'creamPaste',
        title: 'Cream Paste',
        formField: 'stylingProductsIngredients',
        marketingField: 'marketingIngredientenCreamPaste',
        storageKey: 'CreamPasteIngredient',
        defaultIngredient: 'Sheaboter'
      },
    ],
    availableIngredients: STYLING_INGREDIENTS_PRODUCTS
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