// No component imports needed - all components loaded via lazy-step-loader
import { z } from 'zod'
import {
  welcomeSchema,
  emailStepSchema,
  namePhoneSchema,
  otpSchema,
  styleSelectionSchema,
  elegantStyleSchema,
  styleVariantSchema,
  colorSchemeSchema,
  colorPaletteSchema,
  textColorSchema,
  iconSelectionSchema,
  modernStyleSchema,
  productNamingChoiceSchema,
  slide27HaarserumSchema,
  slide28aStylingProductsSchema,
  slide28bStylingProductsSchema,
  slide30NoYellowIngredientsSchema,
  slide31RepairIngredientsSchema,
  slide32ColorIngredientsSchema,
  slide33CurlyGirlIngredientsSchema,
  slide34MannenShampooIngredientsSchema,
  slide35TreatmentIngredientsSchema,
  slide36aStylingProductsIngredientsSchema,
  slide36bStylingProductsIngredientsSchema,
  slide37MetZonderClaimSchema,
  claimChoiceSchema,
  slide39NoYellowClaimsSchema,
  slide40RepairClaimsSchema,
  slide41ColorClaimsSchema,
  slide42CurlyGirlClaimsSchema,
  slide43MannenClaimsSchema,
  slide44HaarseurumClaimsSchema,
  slide45StylingClaimsSchema,
  slide46CountrySelectionSchema,
  slide49QuoteSchema,
  slide51LogoMerknaamSchema,
  slide52MerknaamSchema,
  slide53LogoUploadSchema,
  slide55QRCodeSchema,
  slide57RegistrationSchema,
  ingredientsSchema,
  agreementsSchema,
  FormData,
} from './schema'

// ===== Types =====
// Shared base interface that all step components must accept
export interface StepProps {
  onNext: () => void
  onBack: () => void
  goToStep: (stepId: string) => void
  formData: FormData
  updateFormData: (updates: Partial<FormData>) => void
  onSubmit?: () => Promise<void>
  
  // Optional props for specific steps
  email?: string
  onVerified?: () => void
  verifyOtp?: () => void
  sendOtp?: (email: string) => void
  selectedStyle?: string | null
  onSelectionChange?: (style: string | null) => void
}

// Legacy interface for backward compatibility
export interface WizardStepProps extends StepProps {
}

// Legacy interface for backward compatibility
export interface StepComponentProps {
  formData: FormData
  updateFormData: (updates: Partial<FormData>) => void
  onNext: () => void
  onBack: () => void
  onSubmit?: () => Promise<void>
}

export interface StepDefinition {
  id: string
  key: string
  title: string
  // Remove Component property - will be loaded via lazy-step-loader
  schema?: z.ZodSchema<Partial<FormData>>
  componentFile?: string  // TSX filename for debug navigation
  guards?: {
    canEnter?: (formData: Partial<FormData>) => boolean
    canLeave?: (formData: Partial<FormData>) => boolean
  }
  onEnter?: (formData: Partial<FormData>) => void
  onLeave?: (formData: Partial<FormData>) => void
  skipIf?: (formData: Partial<FormData>) => boolean
  nextStep?: (formData: Partial<FormData>) => string | null
  // Navigation button visibility controls
  showGlobalNext?: boolean  // Show "Doorgaan" button (default: true for manual steps)
  showGlobalPrev?: boolean  // Show "Terug" button (default: true)
}

// ===== Step Components Removed =====
// Components are now loaded exclusively via lazy-step-loader.ts
// This ensures true code-splitting and reduces initial bundle size

// ===== Step Registry =====
export const stepRegistry: Map<string, StepDefinition> = new Map([
  // Welcome Flow
  ['welcome', {
    id: 'welcome',
    key: 'welcome',
    title: 'Welkom',
    schema: welcomeSchema,
    showGlobalNext: true,  // Manual continue
    showGlobalPrev: true,
    nextStep: (formData: Partial<FormData>): string => 'style-selection',
  }],
  
  // Authentication Flow
  ['email', {
    id: 'email',
    key: 'email',
    title: 'E-mail',
    schema: emailStepSchema,
    showGlobalNext: true,  // Manual continue
    showGlobalPrev: true,
    nextStep: (formData: Partial<FormData>): string => {
      // If existing user needs OTP, go to OTP verification
      if (formData.isExistingUser && formData.needsOtp) {
        return 'otp-verification'
      }
      // If existing user without OTP needed, go directly to welcome
      if (formData.isExistingUser) {
        return 'welcome'
      }
      // If Shopify customer, skip name-phone and go directly to welcome
      if (formData.isShopifyCustomer) {
        return 'welcome'
      }
      // If new user, proceed to name-phone collection
      return 'name-phone'
    },
  }],
  
  ['name-phone', {
    id: 'name-phone',
    key: 'namePhone',
    title: 'Gegevens',
    schema: namePhoneSchema,
    showGlobalNext: true,  // Manual continue
    showGlobalPrev: true,
    nextStep: (formData: Partial<FormData>): string => {
      // For new users, go to welcome after collecting name/phone
      return 'welcome'
    },
  }],
  
  ['otp-verification', {
    id: 'otp-verification',
    key: 'otp',
    title: 'Verificatie',
    schema: otpSchema,
    showGlobalNext: false, // Has own button
    showGlobalPrev: true,
    guards: {
      canEnter: (formData: Partial<FormData>) => formData.isExistingUser === true && formData.needsOtp === true,
    },
    skipIf: (formData: Partial<FormData>) => formData.needsOtp !== true,
    nextStep: (formData: Partial<FormData>): string => {
      // Existing users redirect back to email for consistent login experience
      return 'email'
    },
  }],
  
  // Style Selection Flow
  ['style-selection', {
    id: 'style-selection',
    key: 'style',  // Matches formData.style field
    title: 'Stijl Selectie',
    schema: styleSelectionSchema,
    componentFile: 'Slide2.tsx',
    showGlobalNext: true,  // Manual continue - greyed out until selection made
    showGlobalPrev: true,
    nextStep: (formData: Partial<FormData>): string | null => {
      if (formData.style === 'elegant') return 'elegant-styles'
      if (formData.style === 'modern') return 'modern-styles'
      return null
    },
  }],
  
  // Elegant Style Flow
  ['elegant-styles', {
    id: 'elegant-styles',
    key: 'elegantStyle',
    title: 'Elegante Stijlen',
    schema: elegantStyleSchema,
    componentFile: 'Slide3.tsx',
    showGlobalNext: true,  // Manual continue - greyed out until selection made
    showGlobalPrev: true,
    guards: {
      canEnter: (formData: Partial<FormData>) => formData.style === 'elegant',
    },
    nextStep: (formData: Partial<FormData>): string => {
      // Use route table to determine if variant selection is needed
      if (!formData.elegantStyle) return 'color-scheme'
      const { requiresVariantSelection, getNextSlideForStyle } = require('@/lib/form/style-routing')
      
      if (requiresVariantSelection(formData.elegantStyle)) {
        return 'style-variant' // Use consolidated variant selection
      } else {
        return getNextSlideForStyle(formData) // Direct navigation for templates that skip variants
      }
    },
  }],
  
  
  // === CONSOLIDATED STYLE-VARIANT STEP ===
  // Unified variant selection that works for both elegant and modern styles
  ['style-variant', {
    id: 'style-variant',
    key: 'styleVariant',
    title: 'Stijl Variant Keuze',
    schema: styleVariantSchema,
    componentFile: 'reusable/VariantChoiceStep.tsx',
    showGlobalNext: true,  // Manual continue - greyed out until selection made
    showGlobalPrev: true,
    guards: {
      canEnter: (formData: Partial<FormData>) => {
        const selectedStyle = formData.elegantStyle || formData.modernStyle
        if (!selectedStyle) return false
        // Import route checking function at runtime
        const { requiresVariantSelection } = require('@/lib/form/style-routing')
        return requiresVariantSelection(selectedStyle)
      },
    },
    nextStep: (formData: Partial<FormData>): string => {
      // Use route table to determine next step
      const { getNextSlideForStyle } = require('@/lib/form/style-routing')
      return getNextSlideForStyle(formData)
    },
  }],
  
  // Modern Style Flow
  ['modern-styles', {
    id: 'modern-styles',
    key: 'modernStyle',
    title: 'Moderne Stijlen',
    schema: modernStyleSchema,
    componentFile: 'Slide11.tsx',
    showGlobalNext: true,  // Manual continue - greyed out until selection made
    showGlobalPrev: true,
    guards: {
      canEnter: (formData: Partial<FormData>) => formData.style === 'modern',
    },
    nextStep: (formData: Partial<FormData>): string => {
      // Use route table to determine if variant selection is needed
      if (!formData.modernStyle) return 'color-scheme'
      const { requiresVariantSelection, getNextSlideForStyle } = require('@/lib/form/style-routing')
      
      if (requiresVariantSelection(formData.modernStyle)) {
        return 'style-variant' // Use consolidated variant selection
      } else {
        // Direct navigation for Modern 4,5 that skip variants (go to slide8)
        return getNextSlideForStyle(formData) 
      }
    },
  }],
  
  
  // Color Configuration Flow
  ['color-scheme', {
    id: 'color-scheme',
    key: 'colorScheme',
    title: 'Kleur Selectie',
    schema: colorSchemeSchema,
    componentFile: 'UnifiedColorChoiceStep.tsx', // Unified component that loads ColorChoiceStep.tsx - handles ALL color selection with Template 3 logic
    showGlobalNext: true,  // Manual continue - greyed out until selection made
    showGlobalPrev: true,
    nextStep: (formData: Partial<FormData>): string => {
      // Conditional navigation based on color choice and style
      if (formData.colorScheme === 'Kleur') {
        // CONSOLIDATED: Always route to color-palette (slide8) for both elegant and modern
        // Slide8 now handles Template 3 logic with advanced conditional flow
        return 'color-palette'
      }
      // For black or white, route to unified icon selection
      return 'icon-choice-unified'
    },
  }],
  
  // DEPRECATED: final-color step removed - consolidated into color-scheme
  
  ['color-palette', {
    id: 'color-palette',
    key: 'colorPalette',
    title: 'Kleur Palet',
    schema: colorPaletteSchema,
    componentFile: 'Slide8.tsx',
    showGlobalNext: true,  // Manual continue - SPECIAL CASE: Slide8 requires manual continue
    showGlobalPrev: true,
    nextStep: (formData: Partial<FormData>): string => {
      // Route to unified icon selection
      return 'icon-choice-unified'
    },
  }],
  
  // Unified Icon Choice Flow (handles both Elegant and Modern styles)
  ['icon-choice-unified', {
    id: 'icon-choice-unified',
    key: 'iconChoice',  // Matches formData.iconChoice field
    title: 'Icoon Keuze',
    componentFile: 'UnifiedIconChoice.tsx', // Unified component using configuration system
    showGlobalNext: true,  // Manual continue - greyed out until selection made
    showGlobalPrev: true,
    nextStep: (formData: Partial<FormData>): string => {
      // Fallback logic in case component navigation fails
      const isElegant = formData.style === 'elegant'
      const hasIcon = isElegant ? formData.iconChoice === 'with-icon' : formData.icoonJaNee === 'met-icoon'
      
      if (hasIcon) {
        return 'icon-selection-unified'  // Unified icon selection for both styles
      } else {
        return 'slide21'
      }
    },
  }],
  
  // Unified Icon Selection (handles both icon-selection and slide20)
  ['icon-selection-unified', {
    id: 'icon-selection-unified',
    key: 'selectedIcon',  // Matches formData.selectedIcon field
    title: 'Icoon Selectie',
    schema: iconSelectionSchema,
    componentFile: 'UnifiedIconSelection.tsx', // Unified component for both styles
    showGlobalNext: true,  // Manual continue - greyed out until selection made
    showGlobalPrev: true,
    nextStep: (formData: Partial<FormData>): string => {
      // After icon selection, always go to slide21
      return 'slide21'
    },
  }],
  
  // DEPRECATED: slide16 and slide17 removed - consolidated into unified color-scheme step

  // DISABLED: slide18 removed - consolidated with slide8 using advanced conditional logic
  // ['slide18', {
  //   id: 'slide18',
  //   key: 'colorPalette',
  //   title: 'Kleur Palet (Slide 18)',
  //   schema: colorPaletteSchema,
  //   componentFile: 'Slide18.tsx',
  //   showGlobalNext: true,  // Manual continue - SPECIAL CASE: Slide18 requires manual continue like Slide8
  //   showGlobalPrev: true,
  //   nextStep: (formData: Partial<FormData>): string => 'slide19',
  // }],

  // REMOVED: slide19 - consolidated into icon-choice-unified

  // REMOVED: slide20 - consolidated into icon-selection-unified

  ['slide21', {
    id: 'slide21',
    key: 'productNamingChoice',
    title: 'Product Namen Selectie',
    schema: productNamingChoiceSchema,
    componentFile: 'Slide21.tsx',
    showGlobalNext: true,  // Manual continue - greyed out until selection made
    showGlobalPrev: true,
    nextStep: (formData: Partial<FormData>): string => {
      // Conditional navigation based on product naming choice
      if (formData.productNamingChoice === 'salonid') {
        return 'slide29'
      } else if (formData.productNamingChoice === 'self') {
        return 'slide22'
      }
      return 'ingredients' // Default fallback
    },
  }],

  // Custom naming flow (when user chooses "Ik bepaal zelf")
  ['slide22', {
    id: 'slide22',
    key: 'slide22',
    title: 'No Yellow Product Namen',
    componentFile: 'ProductNamingStep.tsx',
    showGlobalNext: true, // Manual continue - user needs to select custom names
    showGlobalPrev: true,
    nextStep: (formData: Partial<FormData>): string => 'slide23',
  }],

  // Continue custom naming flow - Repair products
  ['slide23', {
    id: 'slide23',
    key: 'slide23',
    title: 'Repair Product Namen',
    componentFile: 'ProductNamingStep.tsx',
    showGlobalNext: true, // Manual continue
    showGlobalPrev: true,
    nextStep: (formData: Partial<FormData>): string => 'slide24',
  }],

  // Color product naming
  ['slide24', {
    id: 'slide24',
    key: 'slide24',
    title: 'Color - Kies de benaming',
    componentFile: 'ProductNamingStep.tsx',
    showGlobalNext: true, // Manual continue
    showGlobalPrev: true,
    nextStep: (formData: Partial<FormData>): string => 'slide25',
  }],

  // Curly Girl products naming
  ['slide25', {
    id: 'slide25',
    key: 'slide25',
    title: 'Curly Girl Product Namen',
    componentFile: 'ProductNamingStep.tsx',
    showGlobalNext: true, // Manual continue
    showGlobalPrev: true,
    nextStep: (formData: Partial<FormData>): string => 'slide26',
  }],

  // Mannen Shampoo product naming
  ['slide26', {
    id: 'slide26',
    key: 'slide26',
    title: 'Mannen Shampoo - Kies de benaming',
    componentFile: 'ProductNamingStep.tsx',
    showGlobalNext: true, // Manual continue
    showGlobalPrev: true,
    nextStep: (formData: Partial<FormData>): string => 'slide27',
  }],

  // Haarserum product naming
  ['slide27', {
    id: 'slide27',
    key: 'slide27Haarserum',
    title: 'Treatments - Kies de benaming',
    schema: slide27HaarserumSchema,
    componentFile: 'ProductNamingStep.tsx',
    showGlobalNext: true, // Manual continue
    showGlobalPrev: true,
    nextStep: (formData: Partial<FormData>): string => 'slide28a',
  }],

  // Styling Products naming (7 products)
  ['slide28a', {
    id: 'slide28a',
    key: 'slide28aStylingProducts',
    title: 'Styling Producten - Kies de benaming',
    schema: slide28aStylingProductsSchema,
    componentFile: 'ProductNamingStep.tsx',
    showGlobalNext: true, // Manual continue
    showGlobalPrev: true,
    nextStep: (formData: Partial<FormData>): string => 'slide28b',
  }],
  // Styling Products naming (7 products)
  ['slide28b', {
    id: 'slide28b',
    key: 'slide28bStylingProducts',
    title: 'Styling Producten - Kies de benaming',
    schema: slide28bStylingProductsSchema,
    componentFile: 'ProductNamingStep.tsx',
    showGlobalNext: true, // Manual continue
    showGlobalPrev: true,
    nextStep: (formData: Partial<FormData>): string => 'slide29',
  }],

  // Ingredient Choice (when user chooses how to select ingredients)
  ['slide29', {
    id: 'slide29',
    key: 'slide29',
    title: 'Ingrediënten Keuze',
    componentFile: 'Slide29.tsx',
    showGlobalNext: false, // Auto-continue on selection
    showGlobalPrev: true,
    nextStep: (formData: Partial<FormData>): string | null => {
      if (formData.ingredientChoice === 'salonid') return 'slide37'
      if (formData.ingredientChoice === 'self') return 'ingredients'
      return null
    },
  }],

  // Final Steps
  ['ingredients', {
    id: 'ingredients',
    key: 'slide30',
    title: 'No Yellow - Ingrediënten',
    schema: slide30NoYellowIngredientsSchema,
    componentFile: 'UnifiedIngredientStep.tsx',
    showGlobalNext: true, // Manual continue
    showGlobalPrev: true,
    nextStep: (): string => 'slide31',
  }],
  
  ['slide31', {
    id: 'slide31',
    key: 'slide31',
    title: 'Repair - Ingrediënten',
    schema: slide31RepairIngredientsSchema,
    componentFile: 'UnifiedIngredientStep.tsx',
    showGlobalNext: true, // Manual continue
    showGlobalPrev: true,
    nextStep: (): string => 'slide32',
  }],
  
  ['slide32', {
    id: 'slide32',
    key: 'slide32',
    title: 'Color - Ingrediënten',
    schema: slide32ColorIngredientsSchema,
    componentFile: 'UnifiedIngredientStep.tsx',
    showGlobalNext: true, // Manual continue
    showGlobalPrev: true,
    nextStep: (): string => 'slide33',
  }],
  
  ['slide33', {
    id: 'slide33',
    key: 'slide33',
    title: 'Curly Girl - Kies de ingrediënten',
    schema: slide33CurlyGirlIngredientsSchema,
    componentFile: 'UnifiedIngredientStep.tsx',
    showGlobalNext: true, // Manual continue
    showGlobalPrev: true,
    nextStep: (): string => 'slide34',
  }],
  
  ['slide34', {
    id: 'slide34',
    key: 'slide34',
    title: 'Mannen - Kies de ingrediënten',
    schema: slide34MannenShampooIngredientsSchema,
    componentFile: 'UnifiedIngredientStep.tsx',
    showGlobalNext: true, // Manual continue
    showGlobalPrev: true,
    nextStep: (): string => 'slide35',
  }],
  
  ['slide35', {
    id: 'slide35',
    key: 'slide35',
    title: 'Treatment - Kies de ingrediënten',
    schema: slide35TreatmentIngredientsSchema,
    componentFile: 'UnifiedIngredientStep.tsx',
    showGlobalNext: true, // Manual continue
    showGlobalPrev: true,
    nextStep: (): string => 'slide36a',
  }],
  
  ['slide36a', {
    id: 'slide36a',
    key: 'slide36a',
    title: 'Styling Sprays - Kies de ingrediënten',
    schema: slide36aStylingProductsIngredientsSchema,
    componentFile: 'UnifiedIngredientStep.tsx',
    showGlobalNext: true, // Manual continue
    showGlobalPrev: true,
    nextStep: (): string => 'slide36b',
  }],

  ['slide36b', {
    id: 'slide36b',
    key: 'slide36b',
    title: 'Styling Products - Kies de ingrediënten',
    schema: slide36bStylingProductsIngredientsSchema,
    componentFile: 'UnifiedIngredientStep.tsx',
    showGlobalNext: true, // Manual continue
    showGlobalPrev: true,
    nextStep: (): string => 'slide37',
  }],
  
  ['slide37', {
    id: 'slide37',
    key: 'metZonderClaim',  // Matches formData.metZonderClaim field
    title: 'Met/Zonder Claim Keuze',
    schema: slide37MetZonderClaimSchema,
    componentFile: 'Slide37.tsx',
    showGlobalNext: true,  // Manual continue - greyed out until selection made
    showGlobalPrev: true,
    nextStep: (formData: Partial<FormData>): string => {
      // Conditional navigation based on claim choice
      if (formData.metZonderClaim === 'Met claim') {
        return 'slide38'
      } else if (formData.metZonderClaim === 'Zonder claim') {
        return 'slide46'
      }
      return 'slide46' // Default fallback to continue questionnaire
    },
  }],
  
  ['slide38', {
    id: 'slide38',
    key: 'slide38ClaimChoice',
    title: 'Claim Keuze',
    schema: claimChoiceSchema,
    componentFile: 'Slide38.tsx',
    showGlobalNext: false, // Auto-advance on selection
    showGlobalPrev: true,
    nextStep: (formData: Partial<FormData>): string => {
      // Navigation based on claim choice
      if (formData.claimChoice === 'SalonID') {
        return 'slide46'
      } else if (formData.claimChoice === 'self') {
        return 'slide39'
      }
      return 'slide46' // Default fallback to continue questionnaire
    },
  }],
  
  ['slide39', {
    id: 'slide39',
    key: 'slide39NoYellowClaims',
    title: 'No Yellow Claims Selectie',
    schema: slide39NoYellowClaimsSchema,
    componentFile: 'UnifiedClaimsStep.tsx',
    showGlobalNext: true, // Manual continue
    showGlobalPrev: true,
    nextStep: (): string => 'slide40',
  }],
  
  ['slide40', {
    id: 'slide40',
    key: 'slide40RepairClaims',
    title: 'Repair Claims Selectie',
    schema: slide40RepairClaimsSchema,
    componentFile: 'UnifiedClaimsStep.tsx',
    showGlobalNext: true, // Manual continue
    showGlobalPrev: true,
    nextStep: (): string => 'slide41',
  }],
  
  ['slide41', {
    id: 'slide41',
    key: 'slide41ColorClaims',
    title: 'Color - Kies de claims',
    schema: slide41ColorClaimsSchema,
    componentFile: 'UnifiedClaimsStep.tsx',
    showGlobalNext: true, // Manual continue
    showGlobalPrev: true,
    nextStep: (): string => 'slide42',
  }],

  ['slide42', {
    id: 'slide42',
    key: 'slide42CurlyGirlClaims',
    title: 'Curly Girl - Kies de claims',
    schema: slide42CurlyGirlClaimsSchema,
    componentFile: 'UnifiedClaimsStep.tsx',
    showGlobalNext: true, // Manual continue
    showGlobalPrev: true,
    nextStep: (): string => 'slide43',
  }],

  ['slide43', {
    id: 'slide43',
    key: 'slide43MannenClaims',
    title: 'Mannen - Kies de claims',
    schema: slide43MannenClaimsSchema,
    componentFile: 'UnifiedClaimsStep.tsx',
    showGlobalNext: true, // Manual continue
    showGlobalPrev: true,
    nextStep: (): string => 'slide44',
  }],

  ['slide44', {
    id: 'slide44',
    key: 'slide44HaarseurumClaims',
    title: 'Treatment - Kies de claims',
    schema: slide44HaarseurumClaimsSchema,
    componentFile: 'UnifiedClaimsStep.tsx',
    showGlobalNext: true, // Manual continue
    showGlobalPrev: true,
    nextStep: (): string => 'slide45',
  }],

  ['slide45', {
    id: 'slide45',
    key: 'slide45',
    title: 'Styling - Kies de claims',
    schema: slide45StylingClaimsSchema,
    componentFile: 'UnifiedClaimsStep.tsx',
    showGlobalNext: true, // Manual continue
    showGlobalPrev: true,
    nextStep: (): string => 'slide46',
  }],
  
  ['slide46', {
    id: 'slide46',
    key: 'slide46CountrySelection',
    title: 'Land Selectie',
    schema: slide46CountrySelectionSchema,
    componentFile: 'Slide46.tsx',
    showGlobalNext: true, // Manual continue
    showGlobalPrev: true,
    nextStep: (): string => 'slide48',
  }],
  
  ['slide48', {
    id: 'slide48',
    key: 'sloganChoice',  // Matches formData.sloganChoice field
    title: 'Slogan Keuze',
    componentFile: 'Slide48.tsx',
    showGlobalNext: true,  // Manual continue - greyed out until selection made
    showGlobalPrev: true,
    nextStep: (formData: Partial<FormData>): string => {
      // Navigation based on slogan choice
      if (formData.sloganChoice === 'met-slogan') {
        return 'slide49'
      }
      return 'slide50' // zonder-slogan goes directly to slide50
    },
  }],
  
  ['slide49', {
    id: 'slide49',
    key: 'slide49Quote',
    title: 'Met Slogan',
    schema: slide49QuoteSchema,
    componentFile: 'Slide49.tsx',
    showGlobalNext: true, // Manual continue
    showGlobalPrev: true,
    nextStep: (): string => 'slide50',
  }],
  
  ['slide50', {
    id: 'slide50',
    key: 'qrCodeChoice',  // Matches formData.qrCodeChoice field
    title: 'QR-Code Keuze',
    componentFile: 'Slide50.tsx',
    showGlobalNext: true,  // Manual continue - greyed out until selection made
    showGlobalPrev: true,
    nextStep: (formData: Partial<FormData>): string => {
      // Navigation based on QR code choice
      if (formData.qrCodeChoice === 'met-qr') {
        return 'slide55'
      }
      return 'slide51'
    },
  }],
  
  ['slide51', {
    id: 'slide51',
    key: 'logoOfMerknaam',  // Matches formData.logoOfMerknaam field
    title: 'Merkidentiteit Keuze',
    schema: slide51LogoMerknaamSchema,
    componentFile: 'Slide51.tsx',
    showGlobalNext: true,  // Manual continue - greyed out until selection made
    showGlobalPrev: true,
    nextStep: (formData: Partial<FormData>): string => {
      // Conditional navigation based on logoOfMerknaam choice
      return formData.logoOfMerknaam === 'merknaam' ? 'slide52' : 'slide53'
    },
  }],
  
  ['slide52', {
    id: 'slide52',
    key: 'slide52',
    title: 'Merknaam',
    schema: slide52MerknaamSchema,
    componentFile: 'Slide52.tsx',
    showGlobalNext: true, // Manual continue
    showGlobalPrev: true,
    nextStep: (formData: Partial<FormData>): string => {
      // Check if registration is needed before going to success screen
      return shouldRegister(formData) ? 'slide57' : 'slide56'
    },
  }],
  
  ['slide53', {
    id: 'slide53',
    key: 'slide53',
    title: 'Logo Upload',
    schema: slide53LogoUploadSchema,
    componentFile: 'Slide53.tsx',
    showGlobalNext: true, // Manual continue
    showGlobalPrev: true,
    nextStep: (formData: Partial<FormData>): string => {
      // Check if registration is needed before going to success screen
      return shouldRegister(formData) ? 'slide57' : 'slide56'
    },
  }],
  
  ['slide55', {
    id: 'slide55',
    key: 'slide55',
    title: 'QR-Code Website',
    schema: slide55QRCodeSchema,
    componentFile: 'Slide55.tsx',
    showGlobalNext: true, // Manual continue
    showGlobalPrev: true,
    nextStep: (): string => 'slide51',
  }],
  
  ['slide56', {
    id: 'slide56',
    key: 'slide56',
    title: 'Nieuwe Slide',
    componentFile: 'Slide56.tsx',
    showGlobalNext: true,
    showGlobalPrev: true,
    guards: {
      // Can only enter slide56 if user is a Shopify customer OR has completed registration
      canEnter: (formData: Partial<FormData>) => {
        return formData.isShopifyCustomer === true || formData.shopifyRegistrationComplete === true
      },
    },
    nextStep: (): string => 'email', // After success/submission, go to email step for next session
    isFinalStep: true, // This is where form submission happens
  }],
  
  ['slide57', {
    id: 'slide57',
    key: 'slide57',
    title: 'Account Registratie',
    schema: slide57RegistrationSchema as z.ZodSchema<Partial<FormData>>,
    componentFile: 'Slide57.tsx',
    showGlobalNext: true, // Manual continue
    showGlobalPrev: true,
    guards: {
      // Only enter registration if user needs it
      canEnter: (formData: Partial<FormData>) => shouldRegister(formData),
    },
    skipIf: (formData: Partial<FormData>) => !shouldRegister(formData), // Skip if already registered
    nextStep: (): string => 'slide58',
  }],
  
  ['slide58', {
    id: 'slide58',
    key: 'slide58',
    title: 'Account Verwerking',
    componentFile: 'Slide58.tsx',
    showGlobalNext: false, // Auto-advance after success
    showGlobalPrev: true,
    guards: {
      // Can only enter if registration data exists
      canEnter: (formData: Partial<FormData>) => !!formData.shopifyRegistration,
    },
    nextStep: (): string => 'slide56', // After registration, go to success screen
  }],
  
])

// ===== Helper Functions =====

/**
 * Determine if user needs registration
 */
function shouldRegister(formData: Partial<FormData>): boolean {
  // User needs registration if they're not a Shopify customer AND haven't completed registration
  return !formData.isShopifyCustomer && !formData.shopifyRegistrationComplete
}

/**
 * Get step definition by ID
 */
export function getStep(stepId: string): StepDefinition | undefined {
  return stepRegistry.get(stepId)
}

/**
 * Get all steps in order
 */
export function getAllSteps(): StepDefinition[] {
  return Array.from(stepRegistry.values())
}

/**
 * Compute the sequential flow of steps based on current form data
 * This shows the actual path a user would take through the wizard
 */
export function computeSequentialFlow(formData: Partial<FormData>): StepDefinition[] {
  const flow: StepDefinition[] = []
  const visited = new Set<string>()
  
  // Start with the first step (email or welcome depending on the flow)
  let currentStepId = 'email' // Starting point
  
  // Get all registered step IDs dynamically
  const allSteps = Array.from(stepRegistry.keys())
  
  // Define the logical order for the questionnaire - includes ALL registered steps
  const questionnaireOrder = [
    'email', 'name-phone', 'otp-verification', 'welcome', 'style-selection',
    'elegant-styles', 'style-variant', 'modern-styles', 
    'color-scheme', 'color-palette',
    'icon-choice-unified', 'icon-selection-unified',
    'slide21', 'slide22', 'slide23', 'slide24', 'slide25',
    'slide26', 'slide27', 'slide28a', 'slide28b', 'slide29', 'ingredients',
    'slide30', 'slide31', 'slide32', 'slide33', 'slide34',
    'slide35', 'slide36a', 'slide36b','slide37', 'slide38', 'slide39',
    'slide40', 'slide41', 'slide42', 'slide43', 'slide44',
    'slide45', 'slide46', 'slide48', 'slide49',
    'slide50', 'slide51', 'slide52', 'slide53', 'slide55',
    'slide57', 'slide58', 'slide56' // Registration before success
  ]
  
  // Add steps in order, respecting guards and skip conditions
  for (const stepId of questionnaireOrder) {
    const step = getStep(stepId)
    if (!step) continue
    
    // Check if step should be skipped
    if (shouldSkipStep(stepId, formData)) {
      continue
    }
    
    // Check if step can be entered
    if (!canEnterStep(stepId, formData)) {
      continue
    }
    
    flow.push(step)
  }
  
  return flow
}

/**
 * Get the next step ID based on current step and form data
 */
export function getNextStepId(
  currentStepId: string,
  formData: Partial<FormData>
): string | null {
  const currentStep = getStep(currentStepId)
  if (!currentStep) return null
  
  if (typeof currentStep.nextStep === 'function') {
    return currentStep.nextStep(formData)
  }
  
  return null
}

/**
 * Get the previous step ID in the flow
 */
export function getPreviousStepId(
  currentStepId: string,
  visitedSteps: string[]
): string | null {
  const currentIndex = visitedSteps.indexOf(currentStepId)
  if (currentIndex <= 0) return null
  
  return visitedSteps[currentIndex - 1]
}

/**
 * Check if a step can be entered based on guards
 */
export function canEnterStep(
  stepId: string,
  formData: Partial<FormData>
): boolean {
  const step = getStep(stepId)
  if (!step) return false
  
  if (step.guards?.canEnter) {
    return step.guards.canEnter(formData)
  }
  
  return true
}

/**
 * Check if a step should be skipped
 */
export function shouldSkipStep(
  stepId: string,
  formData: Partial<FormData>
): boolean {
  const step = getStep(stepId)
  if (!step) return false
  
  if (step.skipIf) {
    return step.skipIf(formData)
  }
  
  return false
}

/**
 * Validate step data
 */
export function validateStepData(
  stepId: string,
  formData: Partial<FormData>
): { isValid: boolean; errors?: z.ZodError } {
  const step = getStep(stepId)
  if (!step || !step.schema) {
    return { isValid: true }
  }
  
  // Pass the entire formData to the schema - each schema knows which fields to validate
  const result = step.schema.safeParse(formData)
  
  if (!result.success) {
    return { isValid: false, errors: result.error }
  }
  
  return { isValid: true }
}

/**
 * Calculate stable progress percentage based on current position in the fixed questionnaire order
 * This prevents erratic progress changes when steps are dynamically filtered
 */
export function calculateStableProgress(currentStepId: string, formData: Partial<FormData>): number {
  // Define the complete questionnaire order (same as in computeSequentialFlow)
  const questionnaireOrder = [
    'email', 'name-phone', 'otp-verification', 'welcome', 'style-selection',
    'elegant-styles', 'style-variant', 'modern-styles', 
    'color-scheme', 'color-palette',
    'icon-choice-unified', 'icon-selection-unified',
    'slide21', 'slide22', 'slide23', 'slide24', 'slide25',
    'slide26', 'slide27', 'slide28a', 'slide28b', 'slide29', 'ingredients',
    'slide30', 'slide31', 'slide32', 'slide33', 'slide34',
    'slide35', 'slide36a', 'slide36b', 'slide37', 'slide38', 'slide39',
    'slide40', 'slide41', 'slide42', 'slide43', 'slide44',
    'slide45', 'slide46', 'slide48', 'slide49',
    'slide50', 'slide51', 'slide52', 'slide53', 'slide55',
    'slide57', 'slide58', 'slide56' // Registration before success
  ]

  // Find current position in the questionnaire order
  const currentPosition = questionnaireOrder.indexOf(currentStepId)
  if (currentPosition === -1) {
    // If step not found in order, return 0
    return 0
  }

  // Calculate progress based on position in fixed sequence
  // Add 1 to position to show progress when user completes each step
  const progress = Math.round(((currentPosition + 1) / questionnaireOrder.length) * 100)
  
  // Cap at 95% until reaching final step to avoid showing 100% too early
  if (currentStepId !== 'slide56' && progress >= 95) {
    return 95
  }
  
  return Math.min(progress, 100)
}

/**
 * Get linear flow path based on form data
 */
export function getFlowPath(formData: Partial<FormData>): string[] {
  const path: string[] = []
  let currentStepId: string | null = 'email'  // Start with email first
  const visited = new Set<string>()
  const maxSteps = 1000 // Support up to 1000 steps
  let stepCount = 0
  
  while (currentStepId && stepCount < maxSteps) {
    // Break on cycles - if we've seen this step before, stop
    if (visited.has(currentStepId)) {
      break
    }
    
    visited.add(currentStepId)
    
    if (!shouldSkipStep(currentStepId, formData)) {
      path.push(currentStepId)
    }
    
    currentStepId = getNextStepId(currentStepId, formData)
    stepCount++
  }
  
  return path
}

/**
 * Add a new step to the registry
 * This makes adding new steps trivial - just call this function
 */
export function registerStep(step: StepDefinition): void {
  stepRegistry.set(step.id, step)
}

/**
 * Remove a step from the registry
 */
export function unregisterStep(stepId: string): void {
  stepRegistry.delete(stepId)
}

// Types are already exported above with their definitions