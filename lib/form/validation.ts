import { z } from 'zod'
import {
  FormData,
  FormDataSchema,
  stepSchemas,
  StepId,
  validateStep as validateStepSchema,
} from './schema'

// ===== Validation Result Types =====
export interface ValidationResult<T = unknown> {
  success: boolean
  data?: T
  errors?: ValidationError[]
}

export interface ValidationError {
  field: string
  message: string
  code?: string
}

export interface FieldValidationState {
  state: 'idle' | 'valid' | 'invalid'
  error?: string
}

// ===== Field-level Validation =====
export const validateField = (
  fieldName: keyof FormData,
  value: unknown
): FieldValidationState => {
  try {
    // Get the field schema from the main schema
    const fieldSchema = FormDataSchema.shape[fieldName]
    
    if (!fieldSchema) {
      return { state: 'idle' }
    }

    // Validate the single field
    const result = fieldSchema.safeParse(value)
    
    if (!result.success) {
      const error = result.error.errors[0]
      return {
        state: 'invalid',
        error: error?.message || `${fieldName} is invalid`,
      }
    }
    
    return { state: 'valid' }
  } catch (error) {
    return { state: 'idle' }
  }
}

// ===== Step-level Validation =====
export const validateStepData = <T extends StepId>(
  stepId: T,
  data: Partial<FormData>
): ValidationResult => {
  const schema = stepSchemas[stepId]
  
  if (!schema) {
    return { success: true }
  }

  const result = validateStepSchema(schema, data)
  
  if (!result.success) {
    const errors: ValidationError[] = result.errors?.errors.map((err) => ({
      field: err.path.join('.'),
      message: err.message,
      code: err.code,
    })) || []
    
    return { success: false, errors }
  }
  
  return { success: true, data: result.data }
}

// ===== Full Form Validation =====
export const validateForm = (
  formData: Partial<FormData>
): ValidationResult<FormData> => {
  const result = FormDataSchema.safeParse(formData)
  
  if (!result.success) {
    const errors: ValidationError[] = result.error.errors.map((err) => ({
      field: err.path.join('.'),
      message: err.message,
      code: err.code,
    }))
    
    return { success: false, errors }
  }
  
  return { success: true, data: result.data }
}

// ===== Partial Form Validation =====
export const validatePartialForm = (
  formData: Partial<FormData>,
  requiredFields: Array<keyof FormData>
): ValidationResult<Partial<FormData>> => {
  // Create a partial schema with only required fields
  const partialSchemaShape = requiredFields.reduce((acc, field) => {
    acc[field] = FormDataSchema.shape[field]
    return acc
  }, {} as Record<string, z.ZodTypeAny>)
  
  const partialSchema = z.object(partialSchemaShape)
  const result = partialSchema.safeParse(formData)
  
  if (!result.success) {
    const errors: ValidationError[] = result.error.errors.map((err) => ({
      field: err.path.join('.'),
      message: err.message,
      code: err.code,
    }))
    
    return { success: false, errors }
  }
  
  return { success: true, data: result.data }
}

// ===== Validation State Management =====
export interface ValidationStateMap {
  [key: string]: FieldValidationState
}

export const createValidationState = (
  fields: Array<keyof FormData>
): ValidationStateMap => {
  return fields.reduce((acc, field) => {
    acc[field as string] = { state: 'idle' }
    return acc
  }, {} as ValidationStateMap)
}

export const updateValidationState = (
  currentState: ValidationStateMap,
  field: keyof FormData,
  value: unknown
): ValidationStateMap => {
  const fieldState = validateField(field, value)
  return {
    ...currentState,
    [field]: fieldState,
  }
}

// ===== Error Message Helpers =====
export const getFieldError = (
  errors: ValidationError[],
  fieldName: string
): string | undefined => {
  const error = errors.find((err) => err.field === fieldName)
  return error?.message
}

export const hasFieldError = (
  errors: ValidationError[],
  fieldName: string
): boolean => {
  return errors.some((err) => err.field === fieldName)
}

export const getErrorSummary = (errors: ValidationError[]): string => {
  if (errors.length === 0) return ''
  if (errors.length === 1) return errors[0].message
  return `Er zijn ${errors.length} fouten gevonden. Controleer de gemarkeerde velden.`
}

// ===== Step Completion Helpers =====
export const getRequiredFieldsForStep = (stepId: StepId): Array<keyof FormData> => {
  const stepFieldMap: Record<StepId, Array<keyof FormData>> = {
    welcome: [],
    email: ['email'],
    'name-phone': ['firstName', 'lastName', 'phone'],
    'otp-verification': [],
    'style-selection': ['style'],
    'elegant-styles': ['elegantStyle'],
    'style-variant': ['styleVariant'],
    'modern-styles': ['modernStyle'],
    'color-scheme': ['colorScheme'],
    'final-color': ['finalColorChoice'],
    'color-palette': ['colorPalette', 'productColors'],
    'text-color': ['textColor'],
    'icon-selection-unified': ['selectedIcon'],
    'icon-choice-unified': ['iconChoice'],
    'product-naming-choice': ['productNamingChoice'],
    slide16: ['kleurZwartWit'],
    slide19: ['icoonJaNee'],
    slide21: [],
    slide22: [],
    slide23: [],
    slide24: [],
    slide25: [],
    slide26: [],
    slide27: ['naamHaarserum'],
    slide28a: ['naamHaarlak', 'naamMousse', 'naamDroogshampoo'],
    slide28b: ['naamGel', 'naamTexturePaste', 'naamFiberPaste', 'naamCreamPaste'],
    slide29: [],
    slide30: ['noYellowIngredients'],
    slide31: ['repairIngredients'],
    slide32: ['colorIngredients'],
    slide33: ['curlyGirlIngredients'],
    slide34: ['mannenShampooIngredient'],
    slide35: ['treatmentIngredients'],
    slide36a: ['stylingProductsIngredients'],
    slide36b: ['stylingProductsIngredients'],
    slide37: ['metZonderClaim'],
    slide38: ['claimChoice'],
    slide39: ['noYellowClaims'],
    slide40: ['repairClaims'],
    slide41: ['colorClaims'],
    slide42: ['curlyGirlClaims'],
    slide43: ['mannenClaims'],
    slide44: ['haarseurumClaims'],
    slide45: ['stylingClaims'],
    slide46: ['verkoopland'],
    slide48: [],
    slide49: ['quote'],
    slide50: [],
    slide51: ['logoOfMerknaam'],
    slide52: [],
    slide53: [],
    slide55: [],
    slide56: [],
    slide57: [], // Registration step - all fields within shopifyRegistration object are validated together
    slide58: [],
    ingredients: ['ingredients'],
    agreements: ['agreeTerms', 'subscribeNewsletter'],
  }
  
  return stepFieldMap[stepId] || []
}

export const isStepComplete = (
  stepId: StepId,
  formData: Partial<FormData>
): boolean => {
  const result = validateStepData(stepId, formData)
  return result.success
}

export const getIncompleteSteps = (
  formData: Partial<FormData>
): StepId[] => {
  const incompleteSteps: StepId[] = []
  
  Object.keys(stepSchemas).forEach((stepId) => {
    if (!isStepComplete(stepId as StepId, formData)) {
      incompleteSteps.push(stepId as StepId)
    }
  })
  
  return incompleteSteps
}

// ===== Form Submission Validation =====
export const canSubmitForm = (formData: Partial<FormData>): boolean => {
  // Check required steps for submission
  const requiredSteps: StepId[] = [
    'email',
    'name-phone',
    'style-selection',
    'ingredients',
    'agreements',
  ]
  
  return requiredSteps.every((step) => isStepComplete(step, formData))
}

export const getSubmissionErrors = (
  formData: Partial<FormData>
): ValidationError[] => {
  const errors: ValidationError[] = []
  
  if (!formData.email) {
    errors.push({ field: 'email', message: 'E-mailadres is verplicht' })
  }
  
  if (!formData.firstName) {
    errors.push({ field: 'firstName', message: 'Voornaam is verplicht' })
  }
  
  if (!formData.lastName) {
    errors.push({ field: 'lastName', message: 'Achternaam is verplicht' })
  }
  
  if (!formData.style) {
    errors.push({ field: 'style', message: 'Kies een stijl' })
  }
  
  if (!formData.ingredients || formData.ingredients.length === 0) {
    errors.push({
      field: 'ingredients',
      message: 'Selecteer minimaal één ingrediënt',
    })
  }
  
  if (!formData.agreeTerms) {
    errors.push({
      field: 'agreeTerms',
      message: 'U moet akkoord gaan met de voorwaarden',
    })
  }
  
  return errors
}

// ===== Re-export Schema Types =====
export type { FormData, StepId } from './schema'
export { FormDataSchema, getDefaultFormData } from './schema'