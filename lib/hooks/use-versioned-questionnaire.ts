// =========================================
// Versioned Questionnaire Hook
// =========================================
// This hook manages the versioned questionnaire state, including:
// - Progress tracking
// - Read-only states for answered questions
// - Smart navigation to skip completed steps
// - Integration with the versioned questionnaire API

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import type { FormData } from '@/lib/form/schema'
import {
  questionKeyMapping,
  stepHasMissingQuestions,
  stepIsComplete,
  getNextMissingStep,
  isStepReadOnly,
  formDataToAnswers,
  answersToFormData,
  type QuestionnaireProgress
} from '@/lib/form/versioned-steps'

export interface VersionedQuestionnaireState {
  // Questionnaire metadata
  questionnaireId: string | null
  version: number
  status: 'not_started' | 'in_progress' | 'frozen' | 'completed'
  
  // Progress tracking
  progress: QuestionnaireProgress
  answeredQuestions: Set<string>
  missingQuestions: Set<string>
  
  // Navigation
  currentStep: string
  nextMissingStep: string | null
  canContinue: boolean
  
  // Data
  formData: Partial<FormData>
  isLoading: boolean
  error: string | null
}

export interface UseVersionedQuestionnaireOptions {
  email?: string
  initialStep?: string
  autoNavigateToMissing?: boolean
}

export function useVersionedQuestionnaire(options: UseVersionedQuestionnaireOptions = {}) {
  const router = useRouter()
  const { email, initialStep = 'welcome', autoNavigateToMissing = false } = options
  
  const [state, setState] = useState<VersionedQuestionnaireState>({
    questionnaireId: null,
    version: 1,
    status: 'not_started',
    progress: {
      totalQuestions: 0,
      answeredQuestions: 0,
      missingQuestions: 0,
      percentage: 0,
      nextMissingStep: null,
      isComplete: false
    },
    answeredQuestions: new Set(),
    missingQuestions: new Set(),
    currentStep: initialStep,
    nextMissingStep: null,
    canContinue: false,
    formData: {},
    isLoading: false,
    error: null
  })
  
  // Load questionnaire progress
  const loadProgress = useCallback(async () => {
    if (!email) return
    
    setState(prev => ({ ...prev, isLoading: true, error: null }))
    
    try {
      const response = await fetch(`/api/questionnaire/progress?email=${encodeURIComponent(email)}`)
      const data = await response.json()
      
      if (data.success && data.questionnaire) {
        const answeredSet = new Set<string>(
          data.questionnaire.answeredQuestions?.map((q: any) => q.question_key) || []
        )
        const missingSet = new Set<string>(
          data.questionnaire.missingQuestions?.map((q: any) => q.question_key) || []
        )
        
        // Convert answered questions to form data
        const formData = answersToFormData(data.questionnaire.answeredQuestions || [])
        
        setState(prev => ({
          ...prev,
          questionnaireId: data.questionnaire.id,
          version: data.questionnaire.version,
          status: data.questionnaire.status,
          progress: {
            totalQuestions: data.questionnaire.progress.totalQuestions,
            answeredQuestions: data.questionnaire.progress.answeredQuestions,
            missingQuestions: data.questionnaire.progress.missingCount,
            percentage: data.questionnaire.progress.percentage,
            nextMissingStep: data.questionnaire.nextStep,
            isComplete: data.questionnaire.progress.missingCount === 0
          },
          answeredQuestions: answeredSet,
          missingQuestions: missingSet,
          nextMissingStep: data.questionnaire.nextStep,
          canContinue: data.questionnaire.canContinue,
          formData,
          isLoading: false
        }))
        
        // Auto-navigate to first missing question if requested
        if (autoNavigateToMissing && data.questionnaire.nextStep) {
          router.push(`/?step=${data.questionnaire.nextStep}`)
        }
      } else {
        setState(prev => ({
          ...prev,
          isLoading: false,
          error: data.message || 'Failed to load progress'
        }))
      }
    } catch (error) {
      console.error('Error loading progress:', error)
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: 'Failed to load questionnaire progress'
      }))
    }
  }, [email, autoNavigateToMissing, router])
  
  // Check if client can continue questionnaire
  const checkCanContinue = useCallback(async () => {
    if (!email) return false
    
    try {
      const response = await fetch('/api/questionnaire/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      })
      const data = await response.json()
      
      if (data.success) {
        setState(prev => ({
          ...prev,
          canContinue: data.canContinue,
          nextMissingStep: data.nextStep
        }))
        return data.canContinue
      }
    } catch (error) {
      console.error('Error checking continuation:', error)
    }
    
    return false
  }, [email])
  
  // Save current form data to versioned questionnaire
  const saveAnswers = useCallback(async (formData: Partial<FormData>) => {
    if (!email) return
    
    try {
      const response = await fetch('/api/questionnaire/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, email })
      })
      const data = await response.json()
      
      if (data.success) {
        // Reload progress after saving
        await loadProgress()
      } else {
        console.error('Failed to save answers:', data.message)
      }
    } catch (error) {
      console.error('Error saving answers:', error)
    }
  }, [email, loadProgress])
  
  // Upgrade to latest questionnaire version
  const upgradeToLatest = useCallback(async () => {
    if (!email) return
    
    setState(prev => ({ ...prev, isLoading: true, error: null }))
    
    try {
      const response = await fetch('/api/questionnaire/upgrade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      })
      const data = await response.json()
      
      if (data.success) {
        // Reload progress after upgrade
        await loadProgress()
        
        // Navigate to first missing question if upgraded
        if (data.upgraded && data.missingQuestions > 0) {
          const nextStep = getNextMissingStep(
            'welcome',
            Object.keys(questionKeyMapping),
            state.missingQuestions
          )
          if (nextStep) {
            router.push(`/?step=${nextStep}`)
          }
        }
      } else {
        setState(prev => ({
          ...prev,
          isLoading: false,
          error: data.message || 'Failed to upgrade questionnaire'
        }))
      }
    } catch (error) {
      console.error('Error upgrading questionnaire:', error)
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: 'Failed to upgrade questionnaire'
      }))
    }
  }, [email, loadProgress, router, state.missingQuestions])
  
  // Check if a specific step is read-only
  const isStepReadOnlyCheck = useCallback((stepId: string) => {
    return isStepReadOnly(stepId, state.answeredQuestions, state.status === 'frozen')
  }, [state.answeredQuestions, state.status])
  
  // Check if a step has missing questions
  const stepHasMissing = useCallback((stepId: string) => {
    return stepHasMissingQuestions(stepId, state.answeredQuestions)
  }, [state.answeredQuestions])
  
  // Check if a step is complete
  const stepComplete = useCallback((stepId: string) => {
    return stepIsComplete(stepId, state.answeredQuestions)
  }, [state.answeredQuestions])
  
  // Navigate to next missing step
  const goToNextMissing = useCallback(() => {
    if (state.nextMissingStep) {
      router.push(`/?step=${state.nextMissingStep}`)
    } else if (state.progress.isComplete) {
      router.push(`/?step=slide56`) // Success/completion screen
    }
  }, [state.nextMissingStep, state.progress.isComplete, router])
  
  // Update current step
  const setCurrentStep = useCallback((stepId: string) => {
    setState(prev => ({ ...prev, currentStep: stepId }))
  }, [])
  
  // Load initial progress on mount
  useEffect(() => {
    if (email) {
      loadProgress()
    }
  }, [email, loadProgress])
  
  return {
    // State
    ...state,
    
    // Actions
    loadProgress,
    checkCanContinue,
    saveAnswers,
    upgradeToLatest,
    goToNextMissing,
    setCurrentStep,
    
    // Helpers
    isStepReadOnly: isStepReadOnlyCheck,
    stepHasMissing,
    stepComplete
  }
}

// Hook for dashboard integration
export function useDashboardQuestionnaire(email: string) {
  const questionnaire = useVersionedQuestionnaire({ email, autoNavigateToMissing: false })
  
  const continueQuestionnaire = useCallback(async () => {
    // Check for upgrades first
    await questionnaire.upgradeToLatest()
    
    // Navigate to next missing step
    if (questionnaire.nextMissingStep) {
      window.location.href = `/?step=${questionnaire.nextMissingStep}`
    } else if (!questionnaire.progress.isComplete) {
      // If no specific step, start from beginning
      window.location.href = '/?step=welcome'
    }
  }, [questionnaire])
  
  return {
    ...questionnaire,
    continueQuestionnaire
  }
}