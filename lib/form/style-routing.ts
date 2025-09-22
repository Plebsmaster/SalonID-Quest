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
        imageSrc: '/img/slide4/elegant1-1.jpg',
        alt: 'Elegant Style 1 Variant 1'
      },
      {
        key: 'elegant1-2', 
        text: 'Elegant 1.2',
        dbValue: 'elegant1-2',
        imageSrc: '/img/slide4/elegant1-2.jpg',
        alt: 'Elegant Style 1 Variant 2'
      },
      {
        key: 'elegant1-3',
        text: 'Elegant 1.3', 
        dbValue: 'elegant1-3',
        imageSrc: '/img/slide4/elegant1-3.jpg',
        alt: 'Elegant Style 1 Variant 3'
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
        imageSrc: '/img/slide5/elegant2-1.jpg',
        alt: 'Elegant Style 2 Variant 1'
      },
      {
        key: 'elegant2-2',
        text: 'Elegant 2.2',
        dbValue: 'elegant2-2', 
        imageSrc: '/img/slide5/elegant2-2.jpg',
        alt: 'Elegant Style 2 Variant 2'
      },
      {
        key: 'elegant2-3',
        text: 'Elegant 2.3',
        dbValue: 'elegant2-3',
        imageSrc: '/img/slide5/elegant2-3.jpg',
        alt: 'Elegant Style 2 Variant 3'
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
      image: '/img/slide3/elegant3.jpg'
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
      image: '/img/slide3/elegant4.jpg'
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
      image: '/img/slide3/elegant5.jpg'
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
        imageSrc: '/img/slide12/modern1-1.jpg',
        alt: 'Modern Style 1 Variant 1'
      },
      {
        key: 'modern1-2',
        text: 'Modern 1.2',
        dbValue: 'modern1-2',
        imageSrc: '/img/slide12/modern1-2.jpg',
        alt: 'Modern Style 1 Variant 2'
      },
      {
        key: 'modern1-3',
        text: 'Modern 1.3',
        dbValue: 'modern1-3',
        imageSrc: '/img/slide12/modern1-3.jpg',
        alt: 'Modern Style 1 Variant 3'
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
        imageSrc: '/img/slide13/modern2-1.jpg',
        alt: 'Modern Style 2 Variant 1'
      },
      {
        key: 'modern2-2',
        text: 'Modern 2.2',
        dbValue: 'modern2-2',
        imageSrc: '/img/slide13/modern2-2.jpg', 
        alt: 'Modern Style 2 Variant 2'
      },
      {
        key: 'modern2-3',
        text: 'Modern 2.3',
        dbValue: 'modern2-3',
        imageSrc: '/img/slide13/modern2-3.jpg',
        alt: 'Modern Style 2 Variant 3'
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
        imageSrc: '/img/slide14/modern3-1.jpg',
        alt: 'Modern Style 3 Variant 1'
      },
      {
        key: 'modern3-2',
        text: 'Modern 3.2',
        dbValue: 'modern3-2',
        imageSrc: '/img/slide14/modern3-2.jpg',
        alt: 'Modern Style 3 Variant 2'
      },
      {
        key: 'modern3-3',
        text: 'Modern 3.3',
        dbValue: 'modern3-3',
        imageSrc: '/img/slide14/modern3-3.jpg',
        alt: 'Modern Style 3 Variant 3'
      }
    ]
  },
  
  // FIX: Modern 4,5 should skip variants and go to slide8
  'modern4': {
    requiresVariant: false,
    nextSlide: 'slide8',  // Direct to slide8 per requirement
    dbFields: {
      styleField: 'modernStyle'
    },
    defaultValues: {
      variant: 'modern4-default',
      image: '/img/slide11/modern4.jpg'
    }
  },
  
  'modern5': {
    requiresVariant: false,
    nextSlide: 'slide8',  // Direct to slide8 per requirement
    dbFields: {
      styleField: 'modernStyle'
    },
    defaultValues: {
      variant: 'modern5-default',
      image: '/img/slide11/modern5.jpg'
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
        imageSrc: '/img/slide15/modern6-1.jpg',
        alt: 'Modern Style 6 Variant 1'
      },
      {
        key: 'modern6-2',
        text: 'Modern 6.2',
        dbValue: 'modern6-2',
        imageSrc: '/img/slide15/modern6-2.jpg',
        alt: 'Modern Style 6 Variant 2'
      },
      {
        key: 'modern6-3',
        text: 'Modern 6.3',
        dbValue: 'modern6-3',
        imageSrc: '/img/slide15/modern6-3.jpg',
        alt: 'Modern Style 6 Variant 3'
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