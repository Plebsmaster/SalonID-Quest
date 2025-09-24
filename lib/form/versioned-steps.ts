// =========================================
// Versioned Questionnaire Step Configuration
// =========================================
// This module extends the existing step registry with question mapping
// for the versioned questionnaire system

import type { StepDefinition } from './steps'
import type { FormData } from './schema'

// Extended step definition for versioned questionnaires
export interface VersionedStepDefinition extends StepDefinition {
  // Maps this step to question keys in the database
  questionKeys?: string[]
  // Whether this step becomes read-only when frozen
  readOnlyWhenFrozen?: boolean
  // Whether to skip this step if all questions are answered
  skipIfComplete?: boolean
}

// Question key mapping for all existing steps
export const questionKeyMapping: Record<string, string[]> = {
  // Style Selection
  'style-selection': ['style_selection'],
  'elegant-styles': ['elegant_choice'],
  'modern-styles': ['modern_choice'],
  'style-variant': ['style_variant', 'variant_number', 'selected_style_image'],
  
  // Color Configuration
  'color-scheme': ['color_scheme'],
  'slide6': ['color_scheme_elegant'],  
  'slide7': ['final_color_elegant'],
  'slide8': ['color_palette_elegant'],
  'slide16': ['color_scheme_modern'],
  'slide17': ['final_color_modern'],
  'slide18': ['color_palette_modern'],
  
  // Product Configuration
  'slide9': ['icon_choice'],  // Icon yes/no
  'slide10': ['icon_selection'],  // Icon selection
  'slide19': ['icon_choice_modern'],  // Icon yes/no modern
  'slide20': ['icon_selection_modern'],  // Icon selection modern
  
  // Ingredients
  'slide30': ['ingredients_no_yellow'],
  'slide31': ['ingredients_repair'],
  'slide32': ['ingredients_color'],
  'slide33': ['ingredients_curly_girl'],
  'slide34': ['ingredients_mannen'],
  'slide35': ['ingredients_haarserum'],
  'slide36': ['ingredients_styling'],
  
  // Product Names
  'slide21': ['product_name_no_yellow_shampoo'],
  'slide22': ['product_name_no_yellow_conditioner'],
  'slide23': ['product_name_repair_shampoo'],
  'slide24': ['product_name_repair_conditioner'],
  'slide25': ['product_name_repair_mask'],
  'slide26': ['product_name_color_shampoo', 'product_name_color_conditioner', 'product_name_color_mask'],
  'slide27': ['product_name_haarserum'],
  'slide28': ['product_names_styling'],  // Multiple styling products
  'slide44': ['product_name_curly_girl_shampoo', 'product_name_curly_girl_conditioner', 'product_name_curly_girl_mask'],
  'slide45': ['product_name_gel', 'product_name_clay', 'product_name_fiber', 'product_name_cream'],
  
  // Claims
  'slide37': ['claim_choice'],
  'slide39': ['claims_no_yellow'],
  'slide40': ['claims_repair'],
  'slide41': ['claims_color'],
  'slide42': ['claims_curly_girl'],
  'slide43': ['claims_mannen'],
  'slide44': ['claims_haarserum'],  // Removed synthetic -claims suffix
  'slide45': ['claims_styling'],     // Removed synthetic -claims suffix
  
  // Business Information
  'slide46': ['country_selection'],
  'slide49': ['quote_inspiration'],
  'slide51': ['logo_brand_name'],
  'slide52': ['brand_name'],
  'slide53': ['logo_upload'],
  'slide55': ['qr_code'],
  
  // Registration
  'slide57': [
    'company_name',
    'company_address',
    'company_zip',
    'company_city',
    'kvk_number',
    'btw_number',
    'accepts_marketing'
  ],
  'slide58': ['password', 'password_confirm'],
  
  // Client Information
  'email': ['client_email'],
  'name-phone': ['client_first_name', 'client_last_name', 'client_phone'],
}

// Check if a step has missing questions
export function stepHasMissingQuestions(
  stepId: string,
  answeredQuestions: Set<string>
): boolean {
  const questionKeys = questionKeyMapping[stepId] || []
  return questionKeys.some(key => !answeredQuestions.has(key))
}

// Check if all questions in a step are answered
export function stepIsComplete(
  stepId: string,
  answeredQuestions: Set<string>
): boolean {
  const questionKeys = questionKeyMapping[stepId] || []
  if (questionKeys.length === 0) return true // Steps without questions are always "complete"
  return questionKeys.every(key => answeredQuestions.has(key))
}

// Get the first step with missing questions
export function getNextMissingStep(
  currentStepId: string,
  allSteps: string[],
  answeredQuestions: Set<string>
): string | null {
  const currentIndex = allSteps.indexOf(currentStepId)
  const stepsToCheck = allSteps.slice(currentIndex + 1)
  
  for (const stepId of stepsToCheck) {
    if (stepHasMissingQuestions(stepId, answeredQuestions)) {
      return stepId
    }
  }
  
  return null
}

// Get all missing question keys for a client
export function getAllMissingQuestions(
  answeredQuestions: Set<string>
): string[] {
  const allQuestionKeys = new Set<string>()
  
  // Collect all possible question keys
  Object.values(questionKeyMapping).forEach(keys => {
    keys.forEach(key => allQuestionKeys.add(key))
  })
  
  // Return keys that are not answered
  return Array.from(allQuestionKeys).filter(key => !answeredQuestions.has(key))
}

// Get progress information
export interface QuestionnaireProgress {
  totalQuestions: number
  answeredQuestions: number
  missingQuestions: number
  percentage: number
  nextMissingStep: string | null
  isComplete: boolean
}

export function calculateProgress(
  answeredQuestions: Set<string>,
  allSteps: string[]
): QuestionnaireProgress {
  const allQuestionKeys = new Set<string>()
  
  // Collect all possible question keys
  Object.values(questionKeyMapping).forEach(keys => {
    keys.forEach(key => allQuestionKeys.add(key))
  })
  
  const total = allQuestionKeys.size
  const answered = answeredQuestions.size
  const missing = total - answered
  
  return {
    totalQuestions: total,
    answeredQuestions: answered,
    missingQuestions: missing,
    percentage: total > 0 ? Math.round((answered / total) * 100) : 100,
    nextMissingStep: getNextMissingStep('welcome', allSteps, answeredQuestions),
    isComplete: missing === 0
  }
}

// Check if a step should be read-only
export function isStepReadOnly(
  stepId: string,
  answeredQuestions: Set<string>,
  isFrozen: boolean
): boolean {
  // If questionnaire is frozen, all steps are read-only
  if (isFrozen) return true
  
  // If step has no questions, it's never read-only
  const questionKeys = questionKeyMapping[stepId] || []
  if (questionKeys.length === 0) return false
  
  // Step is read-only if all its questions are answered
  return stepIsComplete(stepId, answeredQuestions)
}

// Map form data to question answers
export function formDataToAnswers(formData: Partial<FormData>): Map<string, any> {
  const answers = new Map<string, any>()
  
  // Style selections
  if (formData.style) answers.set('style_selection', formData.style)
  if (formData.elegantStyle) answers.set('elegant_choice', formData.elegantStyle)
  if (formData.modernStyle) answers.set('modern_choice', formData.modernStyle)
  if (formData.styleVariant) answers.set('style_variant', formData.styleVariant)
  if (formData.variantNumber) answers.set('variant_number', formData.variantNumber)
  if (formData.selectedStyleImage) answers.set('selected_style_image', formData.selectedStyleImage)
  
  // Color selections
  if (formData.colorScheme) answers.set('color_scheme', formData.colorScheme)
  if (formData.finalColorChoice) answers.set('final_color_elegant', formData.finalColorChoice)
  if (formData.colorPalette) answers.set('color_palette_elegant', formData.colorPalette)
  
  // Icon selections
  if (formData.icoonJaNee) answers.set('icon_choice', formData.icoonJaNee)
  if (formData.iconChoice) answers.set('icon_selection', formData.iconChoice)
  
  // Ingredients
  if (formData.ingredients) answers.set('ingredients', formData.ingredients)
  
  // Client information
  if (formData.email) answers.set('client_email', formData.email)
  if (formData.firstName) answers.set('client_first_name', formData.firstName)
  if (formData.lastName) answers.set('client_last_name', formData.lastName)
  if (formData.phone) answers.set('client_phone', formData.phone)
  
  // Add more mappings as needed for all form fields
  
  return answers
}

// Map answers to form data
export function answersToFormData(answers: Array<{ question_key: string; value: any }>): Partial<FormData> {
  const formData: Partial<FormData> = {}
  
  answers.forEach(answer => {
    switch (answer.question_key) {
      // Style selections
      case 'style_selection':
        formData.style = answer.value as 'elegant' | 'modern'
        break
      case 'elegant_choice':
        formData.elegantStyle = answer.value
        break
      case 'modern_choice':
        formData.modernStyle = answer.value
        break
      case 'style_variant':
        formData.styleVariant = answer.value
        break
      case 'variant_number':
        formData.variantNumber = answer.value
        break
      case 'selected_style_image':
        formData.selectedStyleImage = answer.value
        break
      
      // Color selections
      case 'color_scheme':
      case 'color_scheme_elegant':
      case 'color_scheme_modern':
        formData.colorScheme = answer.value
        break
      case 'final_color_elegant':
      case 'final_color_modern':
        formData.finalColorChoice = answer.value
        break
      case 'color_palette_elegant':
      case 'color_palette_modern':
        formData.colorPalette = answer.value
        break
      
      // Icon selections
      case 'icon_choice':
      case 'icon_choice_modern':
        formData.icoonJaNee = answer.value
        break
      case 'icon_selection':
      case 'icon_selection_modern':
        formData.iconChoice = answer.value
        break
      
      // Ingredients
      case 'ingredients':
      case 'ingredients_no_yellow':
      case 'ingredients_repair':
      case 'ingredients_color':
        formData.ingredients = answer.value
        break
      
      // Client information
      case 'client_email':
        formData.email = answer.value
        break
      case 'client_first_name':
        formData.firstName = answer.value
        break
      case 'client_last_name':
        formData.lastName = answer.value
        break
      case 'client_phone':
        formData.phone = answer.value
        break
      
      // Add more mappings as needed
    }
  })
  
  return formData
}