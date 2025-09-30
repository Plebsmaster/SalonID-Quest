/**
 * Consolidated configuration for all product naming slides (Slide22-28)
 * This replaces 7 separate .tsx files with a single data-driven approach
 */

import type { FormData } from './schema'

export interface ProductOption {
  value: string
  label: string
}

export interface ProductSection {
  key: string
  title: string
  options: ProductOption[]
  formField: keyof FormData
  storageKey: string
}

export interface ProductCategoryConfig {
  id: string
  title: string
  description: string
  instruction: string
  sections: ProductSection[]
}

// Product option generators for consistent naming
const generateOptions = (baseName: string, variants: string[]): ProductOption[] => {
  return variants.map((variant, index) => ({
    value: `${index + 1}. ${variant}`,
    label: `${index + 1}. ${variant}`
  }))
}

// All product naming configurations
export const PRODUCT_NAMING_CONFIG: Record<string, ProductCategoryConfig> = {
  'slide22': {
    id: 'slide22',
    title: 'No Yellow - Kies je productnamen',
    description: 'Kies de namen voor je No Yellow producten. Deze producten zijn speciaal ontwikkeld om gele tinten te neutraliseren en je haar een stralende uitstraling te geven.',
    instruction: 'Selecteer één optie voor elk product. De selectie gaat automatisch door naar de volgende stap.',
    sections: [
      {
        key: 'shampoo',
        title: 'No Yellow Shampoo',
        options: generateOptions('No Yellow Shampoo', [
          'No Yellow Shampoo',
          'Anti-Yellow Shampoo',
          'Goodbye Yellow Shampoo',
          'Silver Shampoo',
          'Cool Blonde Shampoo'
        ]),
        formField: 'naamNoYellowShampoo',
        storageKey: 'NoYellowShampoo'
      },
      {
        key: 'conditioner',
        title: 'No Yellow Conditioner',
        options: generateOptions('No Yellow Conditioner', [
          'No Yellow Conditioner',
          'Anti-Yellow Conditioner',
          'Goodbye Yellow Conditioner',
          'Silver Conditioner',
          'Cool Blonde Conditioner'
        ]),
        formField: 'naamNoYellowConditioner',
        storageKey: 'NoYellowConditioner'
      }
    ]
  },

  'slide23': {
    id: 'slide23',
    title: 'Repair - Kies de benaming',
    description: 'Kies de namen voor je Repair producten. Deze producten zijn speciaal ontwikkeld om beschadigd haar te herstellen en te versterken.',
    instruction: 'Selecteer één optie voor elk product. Nadat alle drie de producten zijn geselecteerd, kun je doorgaan naar de volgende stap.',
    sections: [
      {
        key: 'shampoo',
        title: 'Repair Shampoo',
        options: generateOptions('Repair Shampoo', [
          'Repair Shampoo',
          'Deep Care Shampoo',
          'Reconstruct Shampoo',
          'Moisturizing Shampoo',
          'Intense Hydrate Shampoo'
        ]),
        formField: 'naamRepairShampoo',
        storageKey: 'RepairShampoo'
      },
      {
        key: 'conditioner',
        title: 'Repair Conditioner',
        options: generateOptions('Repair Conditioner', [
          'Repair Conditioner',
          'Deep Care Conditioner',
          'Reconstruct Conditioner',
          'Moisturizing Conditioner',
          'Intense Hydrate Conditioner'
        ]),
        formField: 'naamRepairConditioner',
        storageKey: 'RepairConditioner'
      },
      {
        key: 'mask',
        title: 'Repair Mask',
        options: generateOptions('Repair Mask', [
          'Repair Mask',
          'Deep Care Mask',
          'Reconstruct Mask',
          'Moisturizing Mask',
          'Intense Hydrate Mask'
        ]),
        formField: 'naamRepairMask',
        storageKey: 'RepairMask'
      }
    ]
  },

  'slide24': {
    id: 'slide24',
    title: 'Color - Kies de benaming',
    description: 'Kies de namen voor je Color producten. Deze producten zijn speciaal ontwikkeld om de kleur van je haar te beschermen en te versterken.',
    instruction: 'Selecteer één optie voor elk product. Nadat alle drie de producten zijn geselecteerd, kun je doorgaan naar de volgende stap.',
    sections: [
      {
        key: 'shampoo',
        title: 'Color Shampoo',
        options: generateOptions('Color Shampoo', [
          'Color Shampoo',
          'Color Protect Shampoo',
          'Color Brilliance Shampoo',
          'Vibrant Color Shampoo',
          'Color Shine Shampoo'
        ]),
        formField: 'naamColorShampoo',
        storageKey: 'ColorShampoo'
      },
      {
        key: 'conditioner',
        title: 'Color Conditioner',
        options: generateOptions('Color Conditioner', [
          'Color Conditioner',
          'Color Protect Conditioner',
          'Color Brilliance Conditioner',
          'Vibrant Color Conditioner',
          'Color Shine Conditioner'
        ]),
        formField: 'naamColorConditioner',
        storageKey: 'ColorConditioner'
      },
      {
        key: 'mask',
        title: 'Color Mask',
        options: generateOptions('Color Mask', [
          'Color Mask',
          'Color Protect Mask',
          'Color Brilliance Mask',
          'Vibrant Color Mask',
          'Color Shine Mask'
        ]),
        formField: 'naamColorMask',
        storageKey: 'ColorMask'
      }
    ]
  },

  'slide25': {
    id: 'slide25',
    title: 'Curly Girl Product Namen',
    description: 'Kies de namen voor je Curly Girl producten. Deze producten zijn speciaal ontwikkeld voor krullend haar en volgen de Curly Girl Method principes.',
    instruction: 'Selecteer één optie voor elk product. Nadat alle drie de producten zijn geselecteerd, kun je doorgaan naar de volgende stap.',
    sections: [
      {
        key: 'shampoo',
        title: 'Curly Girl Shampoo',
        options: generateOptions('Curly Girl Shampoo', [
          'Curly Girl Shampoo',
          'Curly Care Shampoo',
          'Curly Balance Shampoo',
          'Curl Control Shampoo',
          'Curl Hydrate Shampoo'
        ]),
        formField: 'naamCurlyGirlShampoo',
        storageKey: 'CurlyGirlShampoo'
      },
      {
        key: 'conditioner',
        title: 'Curly Girl Conditioner',
        options: generateOptions('Curly Girl Conditioner', [
          'Curly Girl Conditioner',
          'Curly Care Conditioner',
          'Curly Balance Conditioner',
          'Curl Control Conditioner',
          'Curl Hydrate Conditioner'
        ]),
        formField: 'naamCurlyGirlConditioner',
        storageKey: 'CurlyGirlConditioner'
      },
      {
        key: 'mask',
        title: 'Curly Girl Mask',
        options: generateOptions('Curly Girl Mask', [
          'Curly Girl Mask',
          'Curly Care Mask',
          'Curly Balance Mask',
          'Curl Control Mask',
          'Curl Hydrate Mask'
        ]),
        formField: 'naamCurlyGirlMask',
        storageKey: 'CurlyGirlMask'
      }
    ]
  },

  'slide26': {
    id: 'slide26',
    title: 'Mannen Shampoo - Kies de benaming',
    description: 'Kies de naam voor je Mannen Shampoo. Dit product is speciaal ontwikkeld voor mannenhaar en biedt krachtige reiniging en verzorging.',
    instruction: 'Selecteer één optie. Na selectie kun je doorgaan naar de volgende stap.',
    sections: [
      {
        key: 'shampoo',
        title: 'Mannen Shampoo',
        options: generateOptions('Men Shampoo', [
          'Strong Men Shampoo',
          'Daily Men Shampoo',
          'Pure Men Shampoo',
          'Urban Men Shampoo',
          'Gentlemen\'s Shampoo'
        ]),
        formField: 'naamMannenShampoo',
        storageKey: 'MannenShampoo'
      }
    ]
  },

  'slide27': {
    id: 'slide27',
    title: 'Treatment - Kies de benaming',
    description: 'Kies de naam voor je treatment producten. Deze producten bieden intensieve verzorging en glans voor alle haartypes.',
    instruction: 'Selecteer één optie. Na selectie kun je doorgaan naar de volgende stap.',
    sections: [
      {
        key: 'serum',
        title: 'Haarserum',
        options: generateOptions('Haarserum', [
          'Keratin Haarserum',
          'Argan Haarserum',
          'Elixir Haarserum',
          'Silk & Shine Haarserum',
          'Crystal Care Haarserum'
        ]),
        formField: 'naamHaarserum',
        storageKey: 'Haarserum'
      },{
        key: 'leavein',
        title: 'Leave-in conditioner',
        options: generateOptions('Leave-in conditioner', [
          'Hydra Leave-In Conditioner',
          'Silk & Care Leave-In Conditioner',
          'Pro Repair Leave-In Conditioner',
          'Daily Balance Leave-In Conditioner',
          'Luxury Smooth Leave-In Conditioner'
        ]),
        formField: 'naamLeavein',
        storageKey: 'Leavein'
      }
    ]
  },

  'slide28a': {
    id: 'slide28a',
    title: 'Styling – Namen (Hairspray & Mousse)',
    description: 'Kies de namen voor je Hairspray en Mousse producten.',
    instruction: 'Selecteer één optie voor elk product. Nadat alle producten zijn geselecteerd, kun je doorgaan naar de volgende stap.',
    sections: [
      {
        key: 'haarspray',
        title: 'Haarspray',
        options: generateOptions('Haarspray', [
          'Strong Hairspray',
          'Strong Fix Hairspray',
          'Extreme Hold Hairspray',
          'Fix It Spray',
          'Flexible Hold Hairspray'
        ]),
        formField: 'naamHaarlak',
        storageKey: 'Haarspray'
      },
      {
        key: 'mousse',
        title: 'Volume Mousse',
        options: generateOptions('Volume Mousse', [
          'Volume Mousse',
          'Full Body Mousse',
          'Natural Volume Mousse',
          'Styling Mousse',
          'Extreme Hold Mousse'
        ]),
        formField: 'naamMousse',
        storageKey: 'VolumeMousse'
      }
    ]
  },

  'slide28b': {
    id: 'slide28b',
    title: 'Styling – Namen (Dry Shampoo, Gel, Texture Paste, Fiber Paste, Cream Paste)',
    description: 'Kies de namen voor je overige Styling producten.',
    instruction: 'Selecteer één optie voor elk product. Nadat alle producten zijn geselecteerd, kun je doorgaan naar de volgende stap.',
    sections: [
      {
        key: 'droogshampoo',
        title: 'Droogshampoo',
        options: generateOptions('Dry Shampoo', [
          'Dry Shampoo',
          'Refreshing Dry Shampoo',
          'Bodifying Dry Shampoo',
          'Detox Dry Shampoo',
          'Fresh Volume Dry Shampoo'
        ]),
        formField: 'naamDroogshampoo',
        storageKey: 'Droogshampoo'
      },
      {
        key: 'gel',
        title: 'Volume Gel',
        options: generateOptions('Volume Gel', [
          'Volume Gel',
          'Volume Boost Gel',
          'Strong Grip Gel',
          'Power Hold Gel',
          'Ultra Hold Gel'
        ]),
        formField: 'naamGel',
        storageKey: 'VolumeGel'
      },
      {
        key: 'texturePaste',
        title: 'Texture Paste',
        options: generateOptions('Texture Paste', [
          'Matte Texture Paste',
          'Texture Boost Paste',
          'Urban Control Paste',
          'Flex Control Paste',
          'Ultra Flex Paste'
        ]),
        formField: 'naamTexturePaste',
        storageKey: 'TexturePaste'
      },
      {
        key: 'fiberPaste',
        title: 'Fiber Paste',
        options: generateOptions('Fiber Paste', [
          'Shaping Fiber',
          'Texture Control Fiber',
          'Matte Finish Fiber',
          'Ultimate Hold Fiber',
          'Flex Style Fiber'
        ]),
        formField: 'naamFiberPaste',
        storageKey: 'FiberPaste'
      },
      {
        key: 'creamPaste',
        title: 'Control Cream',
        options: generateOptions('Control Cream', [
          'Styling Cream',
          'Smooth Control Cream',
          'Creative Styling Cream',
          'Flexible Style Cream',
          'Prestige Styling Cream'
        ]),
        formField: 'naamCreamPaste',
        storageKey: 'ControlCream'
      }
    ]
  },

  // Legacy configuration for backward compatibility
  'slide28': {
    id: 'slide28',
    title: 'Styling Products - Kies je productnamen',
    description: 'Kies de namen voor je Styling producten. Deze producten bieden verschillende styling opties voor elke gewenste look.',
    instruction: 'Selecteer één optie voor elk product. Nadat alle producten zijn geselecteerd, kun je doorgaan naar de volgende stap.',
    sections: [
      {
        key: 'haarspray',
        title: 'Haarspray',
        options: generateOptions('Haarspray', [
          'Strong Hairspray',
          'Strong Fix Hairspray',
          'Extreme Hold Hairspray',
          'Fix It Spray',
          'Flexible Hold Hairspray'
        ]),
        formField: 'naamHaarlak',
        storageKey: 'Haarspray'
      },
      {
        key: 'mousse',
        title: 'Volume Mousse',
        options: generateOptions('Volume Mousse', [
          'Volume Mousse',
          'Full Body Mousse',
          'Natural Volume Mousse',
          'Styling Mousse',
          'Extreme Hold Mousse'
        ]),
        formField: 'naamMousse',
        storageKey: 'VolumeMousse'
      },
      {
        key: 'droogshampoo',
        title: 'Droogshampoo',
        options: generateOptions('Dry Shampoo', [
          'Dry Shampoo',
          'Refreshing Dry Shampoo',
          'Bodifying Dry Shampoo',
          'Detox Dry Shampoo',
          'Fresh Volume Dry Shampoo'
        ]),
        formField: 'naamDroogshampoo',
        storageKey: 'Droogshampoo'
      },
      {
        key: 'gel',
        title: 'Volume Gel',
        options: generateOptions('Volume Gel', [
          'Volume Gel',
          'Volume Boost Gel',
          'Strong Grip Gel',
          'Power Hold Gel',
          'Ultra Hold Gel'
        ]),
        formField: 'naamGel',
        storageKey: 'VolumeGel'
      },
      {
        key: 'texturePaste',
        title: 'Texture Paste',
        options: generateOptions('Texture Paste', [
          'Matte Texture Paste',
          'Texture Boost Paste',
          'Urban Control Paste',
          'Flex Control Paste',
          'Ultra Flex Paste'
        ]),
        formField: 'naamTexturePaste',
        storageKey: 'TexturePaste'
      },
      {
        key: 'fiberPaste',
        title: 'Fiber Paste',
        options: generateOptions('Fiber Paste', [
          'Shaping Fiber',
          'Texture Control Fiber',
          'Matte Finish Fiber',
          'Ultimate Hold Fiber',
          'Flex Style Fiber'
        ]),
        formField: 'naamFiberPaste',
        storageKey: 'FiberPaste'
      },
      {
        key: 'creamPaste',
        title: 'Control Cream',
        options: generateOptions('Control Cream', [
          'Styling Cream',
          'Smooth Control Cream',
          'Creative Styling Cream',
          'Flexible Style Cream',
          'Prestige Styling Cream'
        ]),
        formField: 'naamCreamPaste',
        storageKey: 'ControlCream'
      }
    ]
  }
}

/**
 * Get configuration for a specific step
 */
export function getProductNamingConfig(stepId: string): ProductCategoryConfig | null {
  return PRODUCT_NAMING_CONFIG[stepId] || null
}

/**
 * Get all available product naming step IDs
 */
export function getProductNamingStepIds(): string[] {
  return Object.keys(PRODUCT_NAMING_CONFIG)
}