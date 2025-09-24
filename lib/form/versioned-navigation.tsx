// =========================================
// Versioned Questionnaire Navigation
// =========================================
// Smart navigation that skips completed questions and handles read-only states

import { useMemo, useCallback } from 'react'
import type { FormData } from './schema'
import { stepRegistry } from './steps'
import {
  questionKeyMapping,
  stepHasMissingQuestions,
  stepIsComplete,
  getNextMissingStep
} from './versioned-steps'

export interface NavigationState {
  currentStep: string
  nextStep: string | null
  previousStep: string | null
  canGoNext: boolean
  canGoPrevious: boolean
  isFirstStep: boolean
  isLastStep: boolean
  progress: number
  stepsWithMissing: string[]
}

export interface UseVersionedNavigationOptions {
  currentStep: string
  formData: Partial<FormData>
  answeredQuestions: Set<string>
  isFrozen?: boolean
  skipCompleted?: boolean
}

export function useVersionedNavigation({
  currentStep,
  formData,
  answeredQuestions,
  isFrozen = false,
  skipCompleted = true
}: UseVersionedNavigationOptions): NavigationState {
  
  // Get all steps in order
  const allSteps = useMemo(() => {
    const steps: string[] = []
    const visited = new Set<string>()
    
    function addStep(stepId: string) {
      if (visited.has(stepId)) return
      visited.add(stepId)
      
      const step = stepRegistry.get(stepId)
      if (!step) return
      
      steps.push(stepId)
      
      // Add next steps based on current form data
      if (step.nextStep) {
        const next = step.nextStep(formData)
        if (next) {
          addStep(next)
        }
      }
    }
    
    // Start from welcome
    addStep('welcome')
    
    // Add email flow
    addStep('email')
    if (!formData.isExistingUser && !formData.isShopifyCustomer) {
      addStep('name-phone')
    }
    if (formData.isExistingUser) {
      addStep('otp-verification')
    }
    
    // Add style flow
    addStep('style-selection')
    if (formData.style === 'elegant') {
      addStep('elegant-styles')
      // Add subsequent elegant steps
      ['slide6', 'slide7', 'slide8', 'slide9', 'slide10'].forEach(addStep)
    } else if (formData.style === 'modern') {
      addStep('modern-styles')
      // Add subsequent modern steps
      ['slide16', 'slide17', 'slide18', 'slide19', 'slide20'].forEach(addStep)
    }
    
    // Add product configuration steps
    const productSteps = [
      'slide21', 'slide22', 'slide23', 'slide24', 'slide25', 'slide26',
      'slide27', 'slide28', 'slide30', 'slide31', 'slide32', 'slide33',
      'slide34', 'slide35', 'slide36', 'slide37', 'slide39', 'slide40',
      'slide41', 'slide42', 'slide43', 'slide44', 'slide45'
    ]
    productSteps.forEach(addStep)
    
    // Add business information steps
    ['slide46', 'slide49', 'slide51', 'slide52', 'slide53', 'slide55'].forEach(addStep)
    
    // Add registration flow
    if (!formData.isShopifyCustomer) {
      addStep('slide57')
      addStep('slide58')
    }
    
    // Add final steps
    addStep('slide56')
    addStep('email-final')
    
    return steps
  }, [formData])
  
  // Find steps with missing questions
  const stepsWithMissing = useMemo(() => {
    return allSteps.filter(stepId => stepHasMissingQuestions(stepId, answeredQuestions))
  }, [allSteps, answeredQuestions])
  
  // Calculate navigation state
  const navigation = useMemo(() => {
    const currentIndex = allSteps.indexOf(currentStep)
    const isValid = currentIndex !== -1
    
    if (!isValid) {
      return {
        currentStep,
        nextStep: null,
        previousStep: null,
        canGoNext: false,
        canGoPrevious: false,
        isFirstStep: true,
        isLastStep: true,
        progress: 0,
        stepsWithMissing
      }
    }
    
    // Find next step
    let nextStep: string | null = null
    if (skipCompleted && !isFrozen) {
      // Skip to next step with missing questions
      for (let i = currentIndex + 1; i < allSteps.length; i++) {
        const stepId = allSteps[i]
        if (stepHasMissingQuestions(stepId, answeredQuestions)) {
          nextStep = stepId
          break
        }
      }
    } else {
      // Normal navigation
      nextStep = currentIndex < allSteps.length - 1 ? allSteps[currentIndex + 1] : null
    }
    
    // Find previous step
    let previousStep: string | null = null
    if (skipCompleted && !isFrozen) {
      // Skip to previous step with missing questions
      for (let i = currentIndex - 1; i >= 0; i--) {
        const stepId = allSteps[i]
        if (stepHasMissingQuestions(stepId, answeredQuestions)) {
          previousStep = stepId
          break
        }
      }
    } else {
      // Normal navigation
      previousStep = currentIndex > 0 ? allSteps[currentIndex - 1] : null
    }
    
    // Calculate progress
    const completedSteps = allSteps.filter(stepId => stepIsComplete(stepId, answeredQuestions))
    const progress = allSteps.length > 0 
      ? Math.round((completedSteps.length / allSteps.length) * 100)
      : 0
    
    return {
      currentStep,
      nextStep,
      previousStep,
      canGoNext: nextStep !== null,
      canGoPrevious: previousStep !== null,
      isFirstStep: currentIndex === 0,
      isLastStep: currentIndex === allSteps.length - 1,
      progress,
      stepsWithMissing
    }
  }, [currentStep, allSteps, stepsWithMissing, answeredQuestions, skipCompleted, isFrozen])
  
  return navigation
}

// Navigation helper functions
export function shouldSkipStep(
  stepId: string,
  answeredQuestions: Set<string>,
  skipCompleted: boolean = true
): boolean {
  if (!skipCompleted) return false
  
  const step = stepRegistry.get(stepId)
  if (!step) return false
  
  // Never skip steps without questions
  const questionKeys = questionKeyMapping[stepId] || []
  if (questionKeys.length === 0) return false
  
  // Skip if all questions are answered
  return stepIsComplete(stepId, answeredQuestions)
}

export function findNextUnansweredStep(
  currentStep: string,
  formData: Partial<FormData>,
  answeredQuestions: Set<string>
): string | null {
  const step = stepRegistry.get(currentStep)
  if (!step || !step.nextStep) return null
  
  let nextStep = step.nextStep(formData)
  
  // Keep looking for an unanswered step
  while (nextStep) {
    if (!shouldSkipStep(nextStep, answeredQuestions)) {
      return nextStep
    }
    
    const nextStepDef = stepRegistry.get(nextStep)
    if (!nextStepDef || !nextStepDef.nextStep) break
    
    nextStep = nextStepDef.nextStep(formData)
  }
  
  return null
}

export function findPreviousUnansweredStep(
  currentStep: string,
  allSteps: string[],
  answeredQuestions: Set<string>
): string | null {
  const currentIndex = allSteps.indexOf(currentStep)
  if (currentIndex <= 0) return null
  
  // Look backward for an unanswered step
  for (let i = currentIndex - 1; i >= 0; i--) {
    const stepId = allSteps[i]
    if (!shouldSkipStep(stepId, answeredQuestions)) {
      return stepId
    }
  }
  
  return null
}

// Get a summary of questionnaire completion state
export interface QuestionnaireSummary {
  totalSteps: number
  completedSteps: number
  stepsWithQuestions: number
  stepsFullyAnswered: number
  nextMissingStep: string | null
  missingStepCount: number
  completionPercentage: number
}

export function getQuestionnaireSummary(
  formData: Partial<FormData>,
  answeredQuestions: Set<string>
): QuestionnaireSummary {
  const allSteps = getAllStepsInOrder(formData)
  const stepsWithQuestions = allSteps.filter(stepId => {
    const keys = questionKeyMapping[stepId] || []
    return keys.length > 0
  })
  
  const completedSteps = stepsWithQuestions.filter(stepId => 
    stepIsComplete(stepId, answeredQuestions)
  )
  
  const stepsWithMissing = stepsWithQuestions.filter(stepId => 
    stepHasMissingQuestions(stepId, answeredQuestions)
  )
  
  const nextMissingStep = stepsWithMissing.length > 0 ? stepsWithMissing[0] : null
  
  return {
    totalSteps: allSteps.length,
    completedSteps: completedSteps.length,
    stepsWithQuestions: stepsWithQuestions.length,
    stepsFullyAnswered: completedSteps.length,
    nextMissingStep,
    missingStepCount: stepsWithMissing.length,
    completionPercentage: stepsWithQuestions.length > 0
      ? Math.round((completedSteps.length / stepsWithQuestions.length) * 100)
      : 100
  }
}

// Helper to get all steps in order based on form data
function getAllStepsInOrder(formData: Partial<FormData>): string[] {
  const steps: string[] = []
  const visited = new Set<string>()
  
  function addStep(stepId: string) {
    if (visited.has(stepId)) return
    visited.add(stepId)
    steps.push(stepId)
    
    const step = stepRegistry.get(stepId)
    if (step?.nextStep) {
      const next = step.nextStep(formData)
      if (next) addStep(next)
    }
  }
  
  // Build the complete flow
  addStep('welcome')
  
  return steps
}