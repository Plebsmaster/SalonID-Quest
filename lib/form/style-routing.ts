/**
 * Centralized routing configuration for style variants
 * Controls navigation, database output, and image associations
 */

import type { FormData } from './schema'

export interface VariantOption {
  key: string
  text: string
  dbValue: string
  imageSrc: string
  alt?: string
}

export interface StyleRouteConfig {
  // Navigation configuration
  requiresVariant: boolean
  nextSlide: string  // Where to go after variant selection (or if skipping)
  
  // Database configuration
  dbFields: {
    styleField: string     // Main style field (elegantStyle/modernStyle)
    variantField?: string  // Variant field (styleVariant)
    imageField?: string    // Associated image field
  }
  
  // Variant options (if requiresVariant = true)
  variants?: VariantOption[]
  
  // Default values for skipped variants
  defaultValues?: {
    variant?: string
    image?: string
  }
}

// Centralized route table mapping each style to its configuration
export const STYLE_ROUTES: Record<string, StyleRouteConfig> = {
  // === ELEGANT STYLES ===
  'elegant1': {
    requiresVariant: true,
    nextSlide: 'color-scheme',
    dbFields: {
      styleField: 'elegantStyle',
      variantField: 'styleVariant',
      imageField: 'selectedStyleImage'
    },
    variants: [
      {
        key: 'elegant1-1',
        text: 'Elegant 1.1',
        dbValue: 'elegant1-1',
        imageSrc: '/img/slide4/variant1.jpg',
        alt: 'Elegant Style 1 Variant 1'
      },
      {
        key: 'elegant1-2', 
        text: 'Elegant 1.2',
        dbValue: 'elegant1-2',
        imageSrc: '/img/slide4/variant2.jpg',
        alt: 'Elegant Style 1 Variant 2'
      }
    ]
  },
  
  'elegant2': {
    requiresVariant: true,
    nextSlide: 'color-scheme',
    dbFields: {
      styleField: 'elegantStyle',
      variantField: 'styleVariant',
      imageField: 'selectedStyleImage'
    },
    variants: [
      {
        key: 'elegant2-1',
        text: 'Elegant 2.1',
        dbValue: 'elegant2-1',
        imageSrc: '/img/slide5/variant1.jpg',
        alt: 'Elegant Style 2 Variant 1'
      },
      {
        key: 'elegant2-2',
        text: 'Elegant 2.2',
        dbValue: 'elegant2-2', 
        imageSrc: '/img/slide5/variant2.jpg',
        alt: 'Elegant Style 2 Variant 2'
      }
    ]
  },
  
  // Template 3, 4, 5 skip variants
  'elegant3': {
    requiresVariant: false,
    nextSlide: 'color-scheme',
    dbFields: {
      styleField: 'elegantStyle'
    },
    defaultValues: {
      variant: 'elegant3-default',
      image: '/img/slide3/e3.jpg'
    }
  },
  
  'elegant4': {
    requiresVariant: false,
    nextSlide: 'color-scheme', 
    dbFields: {
      styleField: 'elegantStyle'
    },
    defaultValues: {
      variant: 'elegant4-default',
      image: '/img/slide3/e4.jpg'
    }
  },
  
  'elegant5': {
    requiresVariant: false,
    nextSlide: 'color-scheme',
    dbFields: {
      styleField: 'elegantStyle'
    },
    defaultValues: {
      variant: 'elegant5-default',
      image: '/img/slide3/e5.jpg'
    }
  },
  
  // === MODERN STYLES ===
  'modern1': {
    requiresVariant: true,
    nextSlide: 'color-scheme',
    dbFields: {
      styleField: 'modernStyle',
      variantField: 'styleVariant',
      imageField: 'selectedStyleImage'
    },
    variants: [
      {
        key: 'modern1-1',
        text: 'Modern 1.1',
        dbValue: 'modern1-1',
        imageSrc: '/img/slide12/variant1.jpg',
        alt: 'Modern Style 1 Variant 1'
      },
      {
        key: 'modern1-2',
        text: 'Modern 1.2',
        dbValue: 'modern1-2',
        imageSrc: '/img/slide12/variant2.jpg',
        alt: 'Modern Style 1 Variant 2'
      }
    ]
  },
  
  'modern2': {
    requiresVariant: true,
    nextSlide: 'color-scheme',
    dbFields: {
      styleField: 'modernStyle',
      variantField: 'styleVariant',
      imageField: 'selectedStyleImage'
    },
    variants: [
      {
        key: 'modern2-1',
        text: 'Modern 2.1',
        dbValue: 'modern2-1',
        imageSrc: '/img/slide13/variant1.jpg',
        alt: 'Modern Style 2 Variant 1'
      },
      {
        key: 'modern2-2',
        text: 'Modern 2.2',
        dbValue: 'modern2-2',
        imageSrc: '/img/slide13/variant2.jpg', 
        alt: 'Modern Style 2 Variant 2'
      }
    ]
  },
  
  'modern3': {
    requiresVariant: true,
    nextSlide: 'color-scheme',
    dbFields: {
      styleField: 'modernStyle',
      variantField: 'styleVariant', 
      imageField: 'selectedStyleImage'
    },
    variants: [
      {
        key: 'modern3-1',
        text: 'Modern 3.1',
        dbValue: 'modern3-1',
        imageSrc: '/img/slide14/color.jpg',
        alt: 'Modern Style 3 Variant 1'
      },
      {
        key: 'modern3-2',
        text: 'Modern 3.2',
        dbValue: 'modern3-2',
        imageSrc: '/img/slide14/black.jpg',
        alt: 'Modern Style 3 Variant 2'
      }
    ]
  },
  
  // FIX: Modern 4,5 should skip variants and go to slide8
  'modern4': {
    requiresVariant: false,
    nextSlide: 'color-scheme',  // Direct to slide8 per requirement
    dbFields: {
      styleField: 'modernStyle'
    },
    defaultValues: {
      variant: 'modern4-default',
      image: '/img/slide11/e1.jpg'
    }
  },
  
  'modern5': {
    requiresVariant: false,
    nextSlide: 'color-scheme',  // Direct to slide8 per requirement
    dbFields: {
      styleField: 'modernStyle'
    },
    defaultValues: {
      variant: 'modern5-default',
      image: '/img/slide11/e2.jpg'
    }
  },
  
  'modern6': {
    requiresVariant: true,
    nextSlide: 'color-scheme',
    dbFields: {
      styleField: 'modernStyle',
      variantField: 'styleVariant',
      imageField: 'selectedStyleImage'
    },
    variants: [
      {
        key: 'modern6-1',
        text: 'Modern 6.1',
        dbValue: 'modern6-1',
        imageSrc: '/img/slide15/variant1.jpg',
        alt: 'Modern Style 6 Variant 1'
      },
      {
        key: 'modern6-2',
        text: 'Modern 6.2',
        dbValue: 'modern6-2',
        imageSrc: '/img/slide15/variant2.jpg',
        alt: 'Modern Style 6 Variant 2'
      }
    ]
  }
}

// Helper functions for route management
export function getStyleRoute(styleKey: string): StyleRouteConfig | null {
  return STYLE_ROUTES[styleKey] || null
}

export function getNextSlideForStyle(formData: Partial<FormData>): string {
  const selectedStyle = formData.elegantStyle || formData.modernStyle
  if (!selectedStyle) return 'color-scheme' // fallback
  
  const route = getStyleRoute(selectedStyle)
  return route ? route.nextSlide : 'color-scheme'
}

export function requiresVariantSelection(styleKey: string): boolean {
  const route = getStyleRoute(styleKey)
  return route ? route.requiresVariant : false
}

export function getVariantsForStyle(styleKey: string): VariantOption[] {
  const route = getStyleRoute(styleKey)
  return route && route.variants ? route.variants : []
}

export function getDefaultValuesForStyle(styleKey: string) {
  const route = getStyleRoute(styleKey)
  return route ? route.defaultValues : {}
}

export function applyDefaultValuesForStyle(styleKey: string, updateFormData: (data: any) => void) {
  const route = getStyleRoute(styleKey)
  if (route && !route.requiresVariant && route.defaultValues) {
    // Apply default values for styles that skip variants
    const updates: any = {}
    
    if (route.defaultValues.variant) {
      updates.styleVariant = route.defaultValues.variant
    }
    
    if (route.defaultValues.image) {
      updates.selectedStyleImage = route.defaultValues.image
    }
    
    if (Object.keys(updates).length > 0) {
      updateFormData(updates)
    }
  }
}