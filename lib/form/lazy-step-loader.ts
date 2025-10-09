import { lazy, ComponentType } from 'react'
import { StepProps } from './steps'
import { getStepImages, hasStepImages } from './image-registry'
import { preloadImages } from '@/lib/utils/image-preloader'

// Type for lazy-loaded components that handles both default and named exports
// Note: Components can have either StepProps or compatible subset (e.g., OTPStep has simplified props)
type LazyStepImport = { default?: ComponentType<any>, [key: string]: any }
type LazyStepComponent = () => Promise<LazyStepImport>

// Helper to extract component from either default or named export
function extractComponent(module: LazyStepImport, stepId: string): ComponentType<StepProps> {
  // Try default export first
  if (module.default && typeof module.default === 'function') {
    return module.default
  }
  
  // Special handling for known named exports
  const namedExportMap: Record<string, string> = {
    'welcome': 'WelcomeStep',
    'email': 'EmailStep',
    'name-phone': 'NamePhoneStep',
    'client-details': 'ClientDetailsStep',
    'otp': 'OTPStep',
    'contact': 'ContactStep',
    'dashboard-login': 'DashboardLoginStep',
  }
  
  const expectedName = namedExportMap[stepId]
  if (expectedName && module[expectedName] && typeof module[expectedName] === 'function') {
    return module[expectedName] as ComponentType<StepProps>
  }
  
  // Try to find any named export that looks like a component
  const componentNames = Object.keys(module).filter(key => 
    typeof module[key] === 'function' && 
    key[0] === key[0].toUpperCase() && // Component names start with uppercase
    key !== 'default'
  )
  
  if (componentNames.length > 0) {
    console.warn(`[LazyLoader] Using named export '${componentNames[0]}' for step '${stepId}'`)
    return module[componentNames[0]] as ComponentType<StepProps>
  }
  
  console.error('[LazyLoader] Module structure for', stepId, ':', module)
  throw new Error(`No valid component export found for step: ${stepId}`)
}

// Map of step IDs to their lazy-loaded components
// This enables code-splitting - each component gets its own bundle
const stepComponents: Record<string, LazyStepComponent> = {
  // Onboarding Steps
  'email': () => import('@/components/steps/EmailStep'),
  'welcome': () => import('@/components/steps/Slide1'),
  'name-phone': () => import('@/components/steps/NamePhoneStep'),
  'client-details': () => import('@/components/steps/ClientDetailsStep'),
  'otp': () => import('@/components/steps/OTPStep'),
  'otp-verification': () => import('@/components/steps/OTPStep'), // Semantic ID mapping
  'contact': () => import('@/components/steps/ContactStep'),
  
  // Style Selection Steps (with semantic IDs)
  'style-selection': () => import('@/components/steps/Slide2'),
  'slide2': () => import('@/components/steps/Slide2'),
  
  // Elegant Style Flow (with semantic IDs)
  'elegant-styles': () => import('@/components/steps/Slide3'),
  'slide3': () => import('@/components/steps/Slide3'),
  'elegant-variant1': () => import('@/components/steps/reusable/VariantChoiceStep'),
  'slide4': () => import('@/components/steps/reusable/VariantChoiceStep'),
  'elegant-variant2': () => import('@/components/steps/reusable/VariantChoiceStep'),
  'slide5': () => import('@/components/steps/reusable/VariantChoiceStep'),
  
  // Modern Style Flow (with semantic IDs)
  'modern-styles': () => import('@/components/steps/Slide11'),
  'slide11': () => import('@/components/steps/Slide11'),
  'modern1-variant': () => import('@/components/steps/reusable/VariantChoiceStep'),
  'slide12': () => import('@/components/steps/reusable/VariantChoiceStep'),
  'modern2-variant': () => import('@/components/steps/reusable/VariantChoiceStep'),
  'slide13': () => import('@/components/steps/reusable/VariantChoiceStep'),
  'modern3-variant': () => import('@/components/steps/reusable/VariantChoiceStep'),
  'slide14': () => import('@/components/steps/reusable/VariantChoiceStep'),
  'modern4-variant': () => import('@/components/steps/reusable/VariantChoiceStep'),
  'modern5-variant': () => import('@/components/steps/reusable/VariantChoiceStep'),
  'modern6-variant': () => import('@/components/steps/reusable/VariantChoiceStep'),
  'slide15': () => import('@/components/steps/reusable/VariantChoiceStep'),
  
  // Color Configuration Flow (with semantic IDs) - Using unified color choice component
  'color-scheme': () => import('@/components/steps/UnifiedColorChoiceStep'),
  'slide6': () => import('@/components/steps/UnifiedColorChoiceStep'),
  'final-color': () => import('@/components/steps/UnifiedColorChoiceStep'),
  'slide7': () => import('@/components/steps/UnifiedColorChoiceStep'),
  'color-palette': () => import('@/components/steps/Slide8'),
  'slide8': () => import('@/components/steps/Slide8'),
  
  // Icon Flow (with semantic IDs) - Using unified components only
  'icon-choice': () => import('@/components/steps/UnifiedIconChoice'),
  'icon-choice-unified': () => import('@/components/steps/UnifiedIconChoice'),
  'icon-selection-unified': () => import('@/components/steps/UnifiedIconSelection'),
  'slide9': () => import('@/components/steps/UnifiedIconChoice'),
  'icon-selection': () => import('@/components/steps/UnifiedIconSelection'),
  'slide10': () => import('@/components/steps/UnifiedIconSelection'),
  
  // Consolidated Steps
  'style-variant': () => import('@/components/steps/reusable/VariantChoiceStep'),
  
  // Final Steps (with semantic IDs) - Using unified ingredient selection component
  'ingredients': () => import('@/components/steps/UnifiedIngredientStep'),
  'slide30': () => import('@/components/steps/UnifiedIngredientStep'),
  'slide31': () => import('@/components/steps/UnifiedIngredientStep'),
  'slide32': () => import('@/components/steps/UnifiedIngredientStep'),
  'slide33': () => import('@/components/steps/UnifiedIngredientStep'),
  'slide34': () => import('@/components/steps/UnifiedIngredientStep'),
  'slide35': () => import('@/components/steps/UnifiedIngredientStep'),
  'slide36a': () => import('@/components/steps/UnifiedIngredientStep'),
  'slide36b': () => import('@/components/steps/UnifiedIngredientStep'),
  
  // Product Naming Steps - Using unified product naming component
  'slide22': () => import('@/components/steps/UnifiedProductNamingStep'),
  'slide23': () => import('@/components/steps/UnifiedProductNamingStep'),
  'slide24': () => import('@/components/steps/UnifiedProductNamingStep'),
  'slide25': () => import('@/components/steps/UnifiedProductNamingStep'),
  'slide26': () => import('@/components/steps/UnifiedProductNamingStep'),
  'slide27': () => import('@/components/steps/UnifiedProductNamingStep'),
  'slide28a': () => import('@/components/steps/UnifiedProductNamingStep'),
  'slide28b': () => import('@/components/steps/UnifiedProductNamingStep'),
  // Claims Steps - Using unified claims component
  'slide39': () => import('@/components/steps/UnifiedClaimsStep'),
  'slide40': () => import('@/components/steps/UnifiedClaimsStep'),
  'slide41': () => import('@/components/steps/UnifiedClaimsStep'),
  'slide42': () => import('@/components/steps/UnifiedClaimsStep'),
  'slide43': () => import('@/components/steps/UnifiedClaimsStep'),
  'slide44': () => import('@/components/steps/UnifiedClaimsStep'),
  'slide45': () => import('@/components/steps/UnifiedClaimsStep'),
  
  // New Slides (46-55) - Country Selection, Slogan and QR-Code Flow
  'slide46': () => import('@/components/steps/Slide46'),
  'slide48': () => import('@/components/steps/Slide48'),
  'slide49': () => import('@/components/steps/Slide49'),
  'slide50': () => import('@/components/steps/Slide50'),
  'slide51': () => import('@/components/steps/Slide51'),
  'slide52': () => import('@/components/steps/Slide52'),
  'slide53': () => import('@/components/steps/Slide53'),
  'slide55': () => import('@/components/steps/Slide55'),
  
  // Dashboard Steps
  'dashboard-login': () => import('@/components/steps/DashboardLoginStep'),
}

// Cache for lazy-loaded components to avoid re-creating them
const lazyComponentCache = new Map<string, ReturnType<typeof lazy>>()

/**
 * Fallback loader for numeric slides (slide1, slide2, etc.)
 * Dynamically imports components/steps/SlideN for slideN pattern
 * Only works for slides that actually exist
 */
function createFallbackLoader(stepId: string): LazyStepComponent | null {
  const match = stepId.match(/^slide(\d+)$/)
  if (match) {
    const slideNumber = match[1]
    // List of slides that have been removed or consolidated
    const removedSlides = ['4', '5', '6', '7', '9', '10', '12', '13', '14', '15', '16', '17', '18', '19', '20', '30', '31', '32', '33', '34', '35', '36', '39', '40', '41', '42', '43', '44', '45', '54']
    
    // Don't create fallback loaders for removed slides
    if (removedSlides.includes(slideNumber)) {
      return null
    }
    
    return () => import(`@/components/steps/Slide${slideNumber}`)
  }
  return null
}

/**
 * Get a lazy-loaded component for a given step ID
 * Components are cached after first creation to avoid re-creating lazy wrappers
 */
export function getLazyComponent(stepId: string) {
  let loader = stepComponents[stepId]
  
  // Try fallback for numeric slides if not found in explicit mapping
  if (!loader) {
    const fallback = createFallbackLoader(stepId)
    if (fallback) {
      loader = fallback
      // Cache the fallback loader for future use
      stepComponents[stepId] = loader
    } else {
      console.warn(`[LazyLoader] No lazy component found for step: ${stepId}`)
      return null
    }
  }
  
  // Check cache first
  if (!lazyComponentCache.has(stepId)) {
    // Create lazy component with proper extraction logic
    const LazyComponent = lazy(async () => {
      try {
        const module = await stepComponents[stepId]()
        const Component = extractComponent(module, stepId)
        return { default: Component }
      } catch (error) {
        console.error(`[LazyLoader] Failed to load component for ${stepId}:`, error)
        throw error
      }
    })
    lazyComponentCache.set(stepId, LazyComponent)
  }
  
  return lazyComponentCache.get(stepId)!
}

/**
 * Preload a step component to avoid loading delays
 * This fetches both the component code AND its required images in parallel
 */
export async function preloadStep(stepId: string) {
  let loader = stepComponents[stepId]
  
  // Try fallback for numeric slides if not found in explicit mapping
  if (!loader) {
    const fallback = createFallbackLoader(stepId)
    if (fallback) {
      loader = fallback
      // Cache the fallback loader for future use
      stepComponents[stepId] = loader
    } else {
      console.warn(`[LazyLoader] Cannot preload unknown step: ${stepId}`)
      return
    }
  }
  
  try {
    // Preload component code and images in parallel for maximum performance
    const promises: Promise<any>[] = []
    
    // 1. Preload component JavaScript
    promises.push(loader())
    
    // 2. Preload images if step has them in registry
    if (hasStepImages(stepId)) {
      const images = getStepImages(stepId)
      // Don't block on image preload - best effort loading
      promises.push(
        preloadImages(images).catch(err => {
          console.warn(`[LazyLoader] Image preload warning for ${stepId}:`, err)
        })
      )
    }
    
    await Promise.all(promises)
    
    const imageInfo = hasStepImages(stepId) 
      ? ` + ${getStepImages(stepId).length} images` 
      : ''
    console.log(`[LazyLoader] Preloaded step: ${stepId}${imageInfo}`)
  } catch (error) {
    console.error(`[LazyLoader] Failed to preload step ${stepId}:`, error)
  }
}

/**
 * Preload multiple steps in parallel
 */
export async function preloadSteps(stepIds: string[]) {
  const promises = stepIds.map(id => preloadStep(id))
  await Promise.all(promises)
}

/**
 * Get the next steps that should be preloaded based on current step and conditional logic
 * This intelligently analyzes step registry to preload all possible next paths
 */
export function getStepsToPreload(currentStepId: string, formData: any): string[] {
  const stepsToPreload: string[] = []
  
  // Import the step registry dynamically to get conditional logic
  const { getStep, getNextStepId } = require('./steps')
  const currentStep = getStep(currentStepId)
  
  if (!currentStep) {
    return []
  }
  
  // Smart preloading based on conditional logic in step definitions
  switch (currentStepId) {
    case 'email':
      // Preload both paths: new user (name-phone) and existing user (otp-verification)
      stepsToPreload.push('name-phone', 'otp-verification')
      break
      
    case 'welcome':
      stepsToPreload.push('email', 'name-phone')
      break
      
    case 'name-phone':
      // Next is style-selection for all users
      stepsToPreload.push('style-selection')
      break
      
    case 'style-selection':
    case 'slide2':
      // Preload BOTH style paths since user hasn't chosen yet
      stepsToPreload.push('elegant-styles', 'modern-styles')
      // Also preload the first slides of each path
      stepsToPreload.push('slide3', 'slide11')
      break
      
    case 'elegant-styles':
    case 'slide3':
      // User chose elegant, preload both elegant variants
      stepsToPreload.push('elegant-variant1', 'elegant-variant2')
      stepsToPreload.push('slide4', 'slide5')
      break
      
    case 'modern-styles':
    case 'slide11':
      // User chose modern, preload all modern variants
      stepsToPreload.push('modern1-variant', 'modern2-variant', 'modern3-variant', 'modern6-variant')
      stepsToPreload.push('slide12', 'slide13', 'slide14', 'slide15')
      break
      
    case 'elegant-variant1':
    case 'elegant-variant2':
    case 'slide4':
    case 'slide5':
    case 'modern1-variant':
    case 'modern2-variant':
    case 'modern3-variant':
    case 'modern6-variant':
    case 'slide12':
    case 'slide13':
    case 'slide14':
    case 'slide15':
      // All these lead to color-scheme
      stepsToPreload.push('color-scheme', 'slide6')
      break
      
    case 'color-scheme':
    case 'slide6':
      stepsToPreload.push('color-palette', 'slide8', 'icon-choice-unified')
      break
      
    case 'final-color':
    case 'slide7':
      stepsToPreload.push('color-palette', 'slide8')
      break
      
    case 'color-palette':
    case 'slide8':
      stepsToPreload.push('icon-choice-unified')
      break
      
    case 'icon-choice-unified':
      stepsToPreload.push('icon-selection-unified', 'slide21')
      break
      
    case 'icon-selection-unified':
      stepsToPreload.push('slide21')
      break
      
    case 'icon-selection':
    case 'slide10':
      stepsToPreload.push('ingredients', 'slide30')
      break
      
    case 'ingredients':
    case 'slide30':
      stepsToPreload.push('dashboard-login')
      break
      
    default:
      // Try to get next step from the step definition
      if (currentStep.nextStep && typeof currentStep.nextStep === 'function') {
        const nextStepId = currentStep.nextStep(formData)
        if (nextStepId) {
          stepsToPreload.push(nextStepId)
        }
      }
      break
  }
  
  // Filter out invalid steps and the current step
  // Include steps that can be loaded via fallback (slideNN pattern)
  return stepsToPreload.filter(id => {
    if (id === currentStepId) return false
    return stepComponents[id] || createFallbackLoader(id) !== null
  })
}