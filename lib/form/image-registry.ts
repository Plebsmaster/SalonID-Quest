/**
 * Image Preload Registry
 * 
 * Maps step IDs to their required images for preloading.
 * This eliminates loading delays by preloading images alongside component code.
 * 
 * When a step is preloaded via preloadStep(), both the component JavaScript
 * and its required images are loaded in parallel during idle time, ensuring
 * instant rendering when the user navigates to the step.
 */

export const stepImageRegistry: Record<string, string[]> = {
  // Welcome Screen (Slide1)
  'welcome': [
    '/img/slide1/testimonials/salon-owner-woman-portrait.jpg',
    '/img/slide1/testimonials/salon-owner-man-portrait.jpg',
    '/img/slide1/testimonials/hair-stylist-woman-portrait.jpg',
    '/img/slide1/logos/salon-logo-modern.jpg',
    '/img/slide1/logos/hair-salon-brand-logo.jpg',
    '/img/slide1/logos/beauty-salon-logo-elegant.jpg',
    '/img/slide1/logos/modern-hair-studio-logo.jpg',
    '/img/slide1/logos/luxury-salon-branding.jpg',
    '/img/slide1/success-stories/salon-owner-with-custom-products.jpg',
    '/img/slide1/success-stories/success-story-portrait.jpg'
  ],
  'slide1': [
    '/img/slide1/testimonials/salon-owner-woman-portrait.jpg',
    '/img/slide1/testimonials/salon-owner-man-portrait.jpg',
    '/img/slide1/testimonials/hair-stylist-woman-portrait.jpg',
    '/img/slide1/logos/salon-logo-modern.jpg',
    '/img/slide1/logos/hair-salon-brand-logo.jpg',
    '/img/slide1/logos/beauty-salon-logo-elegant.jpg',
    '/img/slide1/logos/modern-hair-studio-logo.jpg',
    '/img/slide1/logos/luxury-salon-branding.jpg',
    '/img/slide1/success-stories/salon-owner-with-custom-products.jpg',
    '/img/slide1/success-stories/success-story-portrait.jpg'
  ],

  // Style Selection (Slide2)
  'style-selection': [
    '/img/slide2/E1.1.webp',
      '/img/slide2/E2.1.webp',
      '/img/slide2/E3.webp',
      '/img/slide2/E4.webp',
      '/img/slide2/E5.webp',
      '/img/slide2/M1.1.webp',
      '/img/slide2/M2.1.webp',
      '/img/slide2/M3.1.webp',
      '/img/slide2/M4.webp',
      '/img/slide2/M5.webp',
      '/img/slide2/M6.1.webp'
  ],
  'slide2': [
    '/img/slide2/E1.1.webp',
    '/img/slide2/E2.1.webp',
    '/img/slide2/E3.webp',
    '/img/slide2/E4.webp',
    '/img/slide2/E5.webp',
    '/img/slide2/M1.1.webp',
    '/img/slide2/M2.1.webp',
    '/img/slide2/M3.1.webp',
    '/img/slide2/M4.webp',
    '/img/slide2/M5.webp',
    '/img/slide2/M6.1.webp'
  ],

  // Elegant Style Selection (Slide3)
  'elegant-styles': [
    '/img/slide3/E1.1.webp',
    '/img/slide3/E1.2.webp',
      '/img/slide3/E2.1.webp',
    '/img/slide3/E2.2.webp',
      '/img/slide3/E3.webp',
      '/img/slide3/E4.webp',
      '/img/slide3/E5.webp'
  ],
  'slide3': [
    '/img/slide3/E1.1.webp',
      '/img/slide3/E1.2.webp',
        '/img/slide3/E2.1.webp',
      '/img/slide3/E2.2.webp',
        '/img/slide3/E3.webp',
        '/img/slide3/E4.webp',
        '/img/slide3/E5.webp'
  ],

  // Elegant Variant Selection (Slide4 & Slide5)
  'elegant-variant1': [
    '/img/slide4/E1.1.webp',
    '/img/slide4/E1.2.webp'
  ],
  'slide4': [
    '/img/slide4/E1.1.webp',
    '/img/slide4/E1.2.webp'
  ],
  'elegant-variant2': [
    '/img/slide5/E2.1.webp',
    '/img/slide5/E2.2.webp'
  ],
  'slide5': [
    '/img/slide5/E2.1.webp',
    '/img/slide5/E2.2.webp'
  ],

  // Color Scheme Selection (Slide6)
  'color-scheme': [
    '/img/slide6/E3-Black.webp',
    '/img/slide6/E3-White.webp',
    '/img/slide6/E3.webp',
    '/img/slide6/E4-Black.webp',
    '/img/slide6/E4.webp',
    '/img/slide6/M4-Black.webp',
    '/img/slide6/M4.webp',
    '/img/slide6/M3.1-Black.webp',
    '/img/slide6/M3.1.webp',
    '/img/slide6/M3.1-White.webp',
    '/img/slide6/M3.2-Black.webp',
    '/img/slide6/M3.2.webp',
    '/img/slide6/M3.2-White.webp'
  ],
  'slide6': [
    '/img/slide6/E3-Black.webp',
    '/img/slide6/E3-White.webp',
    '/img/slide6/E3.webp',
    '/img/slide6/E4-Black.webp',
    '/img/slide6/E4.webp',
    '/img/slide6/M4-Black.webp',
    '/img/slide6/M4.webp',
    '/img/slide6/M3.1-Black.webp',
    '/img/slide6/M3.1.webp',
    '/img/slide6/M3.1-White.webp',
    '/img/slide6/M3.2-Black.webp',
    '/img/slide6/M3.2.webp',
    '/img/slide6/M3.2-White.webp'
  ],

  // Final Color Selection (Slide7)
  'final-color': [
    '/img/slide7/black.jpg',
    '/img/slide7/white.jpg'
  ],
  'slide7': [
    '/img/slide7/black.jpg',
    '/img/slide7/white.jpg'
  ],

  // Color Palette (Slide8)
  'color-palette': [
    '/img/slide8/variant1.jpg',
    '/img/slide8/variant2.jpg'
  ],
  'slide8': [
    '/img/slide8/variant1.jpg',
    '/img/slide8/variant2.jpg'
  ],

  // Modern Style Selection (Slide11)
  'modern-styles': [
    '/img/slide11/M1.1.webp',
    '/img/slide11/M1.2.webp',
    '/img/slide11/M2.1.webp',
    '/img/slide11/M2.2.webp',
    '/img/slide11/M3.1.webp',
    '/img/slide11/M3.2.webp',
    '/img/slide11/M4.webp',
    '/img/slide11/M5.webp',
    '/img/slide11/M6.1.webp',
    '/img/slide11/M6.2.webp'
    
  ],
  'slide11': [
    '/img/slide11/M1.1.webp',
      '/img/slide11/M1.2.webp',
      '/img/slide11/M2.1.webp',
      '/img/slide11/M2.2.webp',
      '/img/slide11/M3.1.webp',
      '/img/slide11/M3.2.webp',
      '/img/slide11/M4.webp',
      '/img/slide11/M5.webp',
      '/img/slide11/M6.1.webp',
      '/img/slide11/M6.2.webp'
  ],

  // Modern Variant Selection (Slide12-15)
  'modern1-variant': [
    '/img/slide12/M1.1.webp',
    '/img/slide12/M1.2.webp'
  ],
  'slide12': [
    '/img/slide12/M1.1.webp',
      '/img/slide12/M1.2.webp'
  ],
  'modern2-variant': [
    '/img/slide13/M2.1.webp',
    '/img/slide13/M2.2.webp'
  ],
  'slide13': [
    '/img/slide13/M2.1.webp',
    '/img/slide13/M2.2.webp'
  ],
  'modern3-variant': [
    '/img/slide14/M3.1.webp',
    '/img/slide14/M3.2.webp'
  ],
  'slide14': [
    '/img/slide14/M3.1.webp',
    '/img/slide14/M3.2.webp'
  ],
  'modern6-variant': [
    '/img/slide15/M6.1.webp',
    '/img/slide15/M6.2.webp'
  ],
  'slide15': [
    '/img/slide15/M6.1.webp',
    '/img/slide15/M6.2.webp'
  ],

  // Icon Selection (UnifiedIconSelection) - Elegant icons (Icoon 16-23)
  'icon-selection': [
    '/img/icons/Icoon 16.png',
    '/img/icons/Icoon 17.png',
    '/img/icons/Icoon 18.png',
    '/img/icons/Icoon 19.png',
    '/img/icons/Icoon 20.png',
    '/img/icons/Icoon 21.png',
    '/img/icons/Icoon 22.png',
    '/img/icons/Icoon 23.png'
  ],
  'slide10': [
    '/img/icons/Icoon 16.png',
    '/img/icons/Icoon 17.png',
    '/img/icons/Icoon 18.png',
    '/img/icons/Icoon 19.png',
    '/img/icons/Icoon 20.png',
    '/img/icons/Icoon 21.png',
    '/img/icons/Icoon 22.png',
    '/img/icons/Icoon 23.png'
  ],

  // Icon Choice Unified - Yes/No decision images only (icons load later if user chooses "Met icoon")
  'icon-choice-unified': [
    '/img/slide19/E4.webp',
    '/img/slide19/E4-No-icon.webp',
    '/img/slide19/M4.webp',
    '/img/slide19/M4-No-icon.webp',
    '/img/slide19/E3-Black.webp',
    '/img/slide19/E3-No-icon-Black.webp',
    '/img/slide19/E3-No-icon-White.webp',
    '/img/slide19/E3-With-icon-White.webp',
    '/img/slide19/M3.1-Black.webp',
    '/img/slide19/M3.1-White.webp',
    '/img/slide19/M3.1.webp',
    '/img/slide19/M3.2-No-icon-Black.webp',
    '/img/slide19/M3.2-No-icon-White.webp',
    '/img/slide19/M3.2-No-icon.webp',
    '/img/slide19/M3.2-With-icon-Black.webp',
    '/img/slide19/M3.2-With-icon-White.webp',
    '/img/slide19/M3.2.webp',
    '/img/slide19/E3-No-icon.webp',
    '/img/slide19/E3.webp'
  ],

  // Icon Selection Unified (All icons - Modern 1-15, Elegant 16-23)
  'icon-selection-unified': [
    '/img/icons/Icoon 1.png',
    '/img/icons/Icoon 2.png',
    '/img/icons/Icoon 3.png',
    '/img/icons/Icoon 4.png',
    '/img/icons/Icoon 5.png',
    '/img/icons/Icoon 6.png',
    '/img/icons/Icoon 7.png',
    '/img/icons/Icoon 8.png',
    '/img/icons/Icoon 9.png',
    '/img/icons/Icoon 10.png',
    '/img/icons/Icoon 11.png',
    '/img/icons/Icoon 12.png',
    '/img/icons/Icoon 13.png',
    '/img/icons/Icoon 14.png',
    '/img/icons/Icoon 15.png',
    '/img/icons/Icoon 16.png',
    '/img/icons/Icoon 17.png',
    '/img/icons/Icoon 18.png',
    '/img/icons/Icoon 19.png',
    '/img/icons/Icoon 20.png',
    '/img/icons/Icoon 21.png',
    '/img/icons/Icoon 22.png',
    '/img/icons/Icoon 23.png'
  ],

  // Product Naming (Slide21)
  'slide21': [
    '/img/slide21/variant1.jpg',
    '/img/slide21/variant2.jpg'
  ],

  // Slogan Selection (Slide48)
  'slide48': [
    '/img/slide48/variant1.jpg',
    '/img/slide48/variant2.jpg'
  ],

  // QR Code Selection (Slide50)
  'slide50': [
    '/img/slide50/variant1.jpg',
    '/img/slide50/variant2.jpg'
  ],

  // Brand Name vs Logo (Slide51)
  'slide51': [
    '/img/slide51/Merknaam.webp',
    '/img/slide51/Logo.webp'
  ]
}

/**
 * Get images to preload for a given step ID
 * Returns empty array if step has no registered images
 */
export function getStepImages(stepId: string): string[] {
  return stepImageRegistry[stepId] || []
}

/**
 * Check if a step has images registered for preloading
 */
export function hasStepImages(stepId: string): boolean {
  const images = stepImageRegistry[stepId]
  return images !== undefined && images.length > 0
}
