"use client"

import React, { createContext, useContext, ReactNode, Suspense } from 'react'
import { useMachine } from '@xstate/react'
import { wizardMachine, wizardGuards, WizardContext as MachineContext, WizardEvent } from './machine'
import { FormData } from './schema'
import { getStep, getNextStepId, shouldSkipStep, StepProps, getFlowPath, calculateStableProgress } from './steps'
import { getLazyComponent, preloadSteps, getStepsToPreload } from './lazy-step-loader'

// ===== Context Types =====
interface WizardContextValue {
  // State
  currentStepId: string
  displayedStepId: string  // The step currently being displayed (lags during transitions)
  isTransitioning: boolean  // Whether a transition is in progress
  formData: FormData
  errors: Record<string, string[]>
  isSubmitting: boolean
  submissionCompleted: boolean
  visitedSteps: string[]
  progress: number
  
  // Actions
  updateFormData: (data: Partial<FormData>) => void
  goToNext: () => void
  goToPrevious: () => void
  goToStep: (stepId: string) => void
  debugGoToStep: (stepId: string) => void  // Debug-only bypass for development
  submitForm: () => void
  submitFormAsync: () => Promise<void>  // Async version that waits for completion
  resetForm: () => void
  validateCurrentStep: () => boolean
  
  // OTP specific
  sendOtp: (email: string) => void
  verifyOtp: () => void
  otpVerified: boolean
  
  // Helper methods
  canGoNext: () => boolean
  canGoPrevious: () => boolean
  isStepCompleted: (stepId: string) => boolean
  getCurrentStepComponent: () => React.ComponentType<StepProps> | null
}

// ===== Create Context =====
const WizardContext = createContext<WizardContextValue | undefined>(undefined)

// ===== Provider Component =====
export function WizardProvider({ children }: { children: ReactNode }) {
  const [state, send, service] = useMachine(wizardMachine)
  
  // Track displayed step ID (lags behind currentStepId during transitions)
  const [displayedStepId, setDisplayedStepId] = React.useState(state.context.currentStepId)
  const [isTransitioning, setIsTransitioning] = React.useState(false)
  const transitionTimerRef = React.useRef<NodeJS.Timeout>()
  
  // Handle step transitions with proper timing
  React.useEffect(() => {
    const currentStepId = state.context.currentStepId
    
    if (displayedStepId !== currentStepId) {
      // Clear any existing timer
      if (transitionTimerRef.current) {
        clearTimeout(transitionTimerRef.current)
      }
      
      // Mark as transitioning
      setIsTransitioning(true)
      
      // Wait for fade-out to complete before updating displayed step
      transitionTimerRef.current = setTimeout(() => {
        setDisplayedStepId(currentStepId)
        
        // Mark transition complete after fade-in
        setTimeout(() => {
          setIsTransitioning(false)
        }, 700)
      }, 700) // Match transition duration for fade-out
    }
    
    return () => {
      if (transitionTimerRef.current) {
        clearTimeout(transitionTimerRef.current)
      }
    }
  }, [state.context.currentStepId, displayedStepId])
  
  // Calculate progress using stable position-based calculation
  const progress = React.useMemo(() => {
    return calculateStableProgress(state.context.currentStepId, state.context.formData)
  }, [state.context.currentStepId, state.context.formData])
  
  // Get current step component (lazy loaded)
  const getCurrentStepComponent = React.useCallback(() => {
    // Load component via lazy loader exclusively
    const LazyComponent = getLazyComponent(state.context.currentStepId)
    return LazyComponent || null
  }, [state.context.currentStepId])
  
  // Preload next steps when current step changes
  React.useEffect(() => {
    const stepsToPreload = getStepsToPreload(state.context.currentStepId, state.context.formData)
    if (stepsToPreload.length > 0) {
      preloadSteps(stepsToPreload).catch(console.error)
    }
  }, [state.context.currentStepId, state.context.formData])
  
  // Action methods
  const updateFormData = React.useCallback((data: Partial<FormData>) => {
    // Reset OTP verification if email changes
    if (data.email && data.email !== state.context.formData.email && state.context.otpVerified) {
      send({ type: 'RESET_OTP' })
    }
    send({ type: 'UPDATE_FORM_DATA', data })
  }, [send, state.context.formData.email, state.context.otpVerified])

  // Handle file migration when registration completes
  React.useEffect(() => {
    const currentData = state.context.formData
    
    // Check if registration just completed and we have a new Shopify ID
    if (currentData.shopifyRegistrationComplete && 
        currentData.shopifyCustomerId && 
        currentData.email &&
        currentData.afbeeldingsURL && 
        currentData.naamLogo) {
      
      // Check if we have a temp folder that needs migration
      const tempFolderName = localStorage.getItem("salonid:tempFolderName")
      
      if (tempFolderName && tempFolderName.includes('temp-')) {
        console.log('[File Migration] Registration completed, migrating logo file:', {
          email: currentData.email,
          shopifyId: currentData.shopifyCustomerId,
          tempFolder: tempFolderName,
          currentUrl: currentData.afbeeldingsURL
        })
        
        // Perform file migration
        fetch('/api/migrate-logo', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: currentData.email,
            tempFolderName: tempFolderName,
            newShopifyId: currentData.shopifyCustomerId
          })
        })
        .then(response => response.json())
        .then(result => {
          if (result.success) {
            console.log('[File Migration] Migration successful:', result.data)
            
            // Update form data with new URL
            send({ 
              type: 'UPDATE_FORM_DATA', 
              data: { afbeeldingsURL: result.data.newUrl }
            })
            
            // Clean up temp folder reference
            localStorage.removeItem("salonid:tempFolderName")
          } else {
            console.error('[File Migration] Migration failed:', result.error)
          }
        })
        .catch(error => {
          console.error('[File Migration] Migration error:', error)
        })
      }
    }
  }, [state.context.formData.shopifyRegistrationComplete, state.context.formData.shopifyCustomerId, state.context.formData.afbeeldingsURL, send])
  
  const goToNext = React.useCallback(() => {
    send({ type: 'NEXT' })
  }, [send])
  
  const goToPrevious = React.useCallback(() => {
    send({ type: 'BACK' })
  }, [send])
  
  const goToStep = React.useCallback((stepId: string) => {
    send({ type: 'GO_TO_STEP', stepId })
  }, [send])
  
  // Debug-only method that bypasses all guards and validation
  // Only works in development mode  
  const debugGoToStep = React.useCallback((stepId: string) => {
    if (process.env.NODE_ENV !== 'development') {
      console.warn('[Wizard] debugGoToStep is only available in development mode')
      return
    }
    
    // Check if step exists
    const step = getStep(stepId)
    if (!step) {
      console.warn(`[Wizard] Debug navigation: Step "${stepId}" does not exist`)
      return
    }
    
    console.log(`[Wizard] Debug navigation: Bypassing all checks and jumping to "${stepId}"`)
    
    // Use the proper DEBUG_GOTO_STEP event that bypasses guards
    send({ type: 'DEBUG_GOTO_STEP', stepId })
  }, [send])
  
  const submitForm = React.useCallback(() => {
    send({ type: 'SUBMIT' })
  }, [send])
  
  // Async version that returns a Promise and waits for submission to complete
  const submitFormAsync = React.useCallback((): Promise<void> => {
    return new Promise((resolve, reject) => {
      let hasStartedSubmitting = false
      let isSettled = false
      let timeoutId: NodeJS.Timeout | null = null
      let subscriptionRef: { unsubscribe: () => void } | null = null
      
      const settle = (success: boolean, error?: Error) => {
        if (isSettled) return
        isSettled = true
        if (subscriptionRef) subscriptionRef.unsubscribe()
        if (timeoutId) clearTimeout(timeoutId)
        success ? resolve() : reject(error || new Error('Submission failed'))
      }
      
      // Subscribe to state changes to detect completion
      subscriptionRef = service.subscribe((snapshot) => {
        // Track when submission starts (isSubmitting becomes true)
        if (snapshot.context.isSubmitting) {
          hasStartedSubmitting = true
        }
        
        // Only check for completion AFTER we've started submitting
        // This prevents resolving immediately if submissionCompleted was already true
        if (!hasStartedSubmitting) return
        
        // Resolve when submission completes successfully
        if (snapshot.context.submissionCompleted) {
          settle(true)
          return
        }
        
        // Detect error: was submitting, now back to idle without completion
        if (!snapshot.context.isSubmitting && !snapshot.context.submissionCompleted) {
          settle(false, new Error('Submission failed'))
          return
        }
      })
      
      // Start the submission
      send({ type: 'SUBMIT' })
      
      // Timeout after 30 seconds
      timeoutId = setTimeout(() => {
        settle(false, new Error('Submission timeout'))
      }, 30000)
    })
  }, [send, service])
  
  const resetForm = React.useCallback(() => {
    send({ type: 'RESET' })
  }, [send])
  
  const validateCurrentStep = React.useCallback(() => {
    send({ type: 'VALIDATE_STEP' })
    return Object.keys(state.context.errors).length === 0
  }, [send, state.context.errors])
  
  const sendOtp = React.useCallback((email: string) => {
    send({ type: 'OTP_SENT', email })
  }, [send])
  
  const verifyOtp = React.useCallback(() => {
    send({ type: 'OTP_VERIFIED' })
  }, [send])
  
  // Guard checks
  const canGoNext = React.useCallback(() => {
    return wizardGuards.canMoveForward({ context: state.context })
  }, [state.context])
  
  const canGoPrevious = React.useCallback(() => {
    return wizardGuards.canMoveBackward({ context: state.context })
  }, [state.context])
  
  const isStepCompleted = React.useCallback((stepId: string) => {
    return state.context.visitedSteps.includes(stepId)
  }, [state.context.visitedSteps])
  
  const value: WizardContextValue = {
    // State
    currentStepId: state.context.currentStepId,
    displayedStepId,
    isTransitioning,
    formData: state.context.formData,
    errors: state.context.errors,
    isSubmitting: state.context.isSubmitting,
    submissionCompleted: state.context.submissionCompleted,
    visitedSteps: state.context.visitedSteps,
    progress,
    
    // Actions
    updateFormData,
    goToNext,
    goToPrevious,
    goToStep,
    debugGoToStep,
    submitForm,
    submitFormAsync,
    resetForm,
    validateCurrentStep,
    
    // OTP specific
    sendOtp,
    verifyOtp,
    otpVerified: state.context.otpVerified,
    
    // Helper methods
    canGoNext,
    canGoPrevious,
    isStepCompleted,
    getCurrentStepComponent,
  }
  
  return (
    <WizardContext.Provider value={value}>
      {children}
    </WizardContext.Provider>
  )
}

// ===== Hook =====
export function useWizard() {
  const context = useContext(WizardContext)
  if (!context) {
    throw new Error('useWizard must be used within a WizardProvider')
  }
  return context
}

// ===== Step Renderer Component with Premium Fade Transitions =====
export function StepRenderer() {
  const { formData, updateFormData, goToNext, goToPrevious, goToStep, currentStepId, displayedStepId, isTransitioning, verifyOtp, sendOtp } = useWizard()
  
  // Track fade state for CSS transitions (separate from isTransitioning which is for container decisions)
  const [fadeState, setFadeState] = React.useState<'visible' | 'fading-out' | 'fading-in'>('visible')
  const transitionTimerRef = React.useRef<NodeJS.Timeout>()
  const previousDisplayedStepRef = React.useRef<string>(displayedStepId)
  
  // Load component based on displayed step - always call this hook
  const Component = getLazyComponent(displayedStepId)
  
  // Handle OTP verification
  const handleOtpVerified = React.useCallback(() => {
    verifyOtp() // State machine handles navigation automatically via moveToNextStep action
  }, [verifyOtp])
  
  // Detect step changes and trigger fade animation
  React.useEffect(() => {
    if (currentStepId !== displayedStepId) {
      // Start fade out when transition begins
      setFadeState('fading-out')
    }
  }, [currentStepId, displayedStepId])
  
  // Handle fade-in when displayed step changes
  React.useEffect(() => {
    if (previousDisplayedStepRef.current !== displayedStepId) {
      // displayedStepId just changed - start fade in
      setFadeState('fading-in')
      
      // Clear any existing timer
      if (transitionTimerRef.current) {
        clearTimeout(transitionTimerRef.current)
      }
      
      // Use setTimeout with 50ms delay to ensure browser renders fading-in state
      // before triggering transition to visible
      transitionTimerRef.current = setTimeout(() => {
        setFadeState('visible')
      }, 50)
      
      previousDisplayedStepRef.current = displayedStepId
    }
    
    return () => {
      if (transitionTimerRef.current) {
        clearTimeout(transitionTimerRef.current)
      }
    }
  }, [displayedStepId])
  
  // Determine animation classes based on fade state
  const animationClasses = React.useMemo(() => {
    switch (fadeState) {
      case 'fading-out':
        return 'opacity-0 scale-98 blur-sm'
      case 'fading-in':
        return 'opacity-0 scale-102 blur-sm'
      case 'visible':
      default:
        return 'opacity-100 scale-100 blur-0'
    }
  }, [fadeState])
  
  // Handle missing component case WITHOUT early return (to maintain hook order)
  if (!Component) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Step Not Found</h2>
          <p className="text-gray-600">The step "{displayedStepId}" could not be loaded.</p>
        </div>
      </div>
    )
  }
  
  // Single layer with proper fade transitions
  return (
    <div className={`transition-all duration-700 ease-[cubic-bezier(0.4,0,0.2,1)] ${animationClasses} ${
      fadeState !== 'visible' ? 'pointer-events-none' : ''
    }`}>
      <Suspense fallback={<div className="animate-pulse"><div className="min-h-[400px]" /></div>}>
        <Component
          formData={formData}
          updateFormData={updateFormData}
          onNext={goToNext}
          onBack={goToPrevious}
          goToStep={goToStep}
          email={formData.email}
          onVerified={handleOtpVerified}
          verifyOtp={verifyOtp}
          sendOtp={sendOtp}
          stepId={displayedStepId}
        />
      </Suspense>
    </div>
  )
}

// ===== Smooth Transition Fallback (No Spinner) =====
function StepTransitionFallback() {
  return (
    <div className="animate-pulse">
      {/* Invisible placeholder to maintain layout during transition */}
      <div className="min-h-[400px]" />
    </div>
  )
}

// ===== Progress Bar Component =====
export function WizardProgressBar() {
  const { progress } = useWizard()
  
  return (
    <div className="flex items-center gap-4 flex-1">
      <div className="flex-1 bg-gray-200 rounded-full h-2 overflow-hidden">
        <div
          className="h-full bg-black transition-all duration-300 ease-out rounded-full"
          style={{ width: `${progress}%` }}
        />
      </div>
      <span className="text-sm font-medium text-gray-900 min-w-[45px]">
        {Math.round(progress)}%
      </span>
    </div>
  )
}

// ===== Step Navigation Component =====
export function StepNavigation() {
  const { canGoPrevious, canGoNext, goToPrevious, goToNext, goToStep, currentStepId, formData } = useWizard()
  
  // Get current step metadata to determine button visibility
  const currentStep = getStep(currentStepId)
  const showGlobalNext = currentStep?.showGlobalNext !== false // Default to true (manual continue)
  const showGlobalPrev = currentStep?.showGlobalPrev !== false // Default to true
  
  // Mapping of step IDs to formData field(s) to check for completed choice
  // Some steps use the step key, others need special handling
  const getChoiceValue = (stepId: string): boolean => {
    const stepConfig = getStep(stepId)
    if (!stepConfig) return false
    
    // Default: use the step key to look up formData field
    const stepKey = stepConfig.key as keyof typeof formData
    return Boolean(stepKey && formData[stepKey])
  }
  
  // Check if this is a choice step (auto-navigate or requires selection)
  // Note: Only include steps that store data in formData
  // Excluded: slide48 (navigates only, no data), ingredients (manual multi-select)
  const choiceSteps = [
    'style-selection', 'elegant-styles', 'modern-styles', 
    'style-variant', 'color-scheme', 'color-palette',
    'icon-choice-unified', 'icon-selection-unified',
    'slide21', 'slide29', 'slide37', 'slide38', 'slide50', 'slide51'
  ]
  const isChoiceStep = choiceSteps.includes(currentStepId)
  const hasCompletedChoice = isChoiceStep && getChoiceValue(currentStepId)
  
  
  // Get the next step ID for direct navigation when canGoNext fails but we have valid data
  const nextStepId = React.useMemo(() => {
    if (currentStep?.nextStep && typeof currentStep.nextStep === 'function') {
      return currentStep.nextStep(formData)
    }
    return null
  }, [currentStep, formData])
  
  // Custom behavior for Slide56 - navigate to dashboard instead of next step
  const handleNextClick = () => {
    if (currentStepId === 'slide56') {
      if (typeof window !== 'undefined') {
        window.location.href = '/dashboard'
      }
    } else if (hasCompletedChoice && !canGoNext() && nextStepId) {
      // When going back to a completed choice step, use direct navigation
      // This bypasses the canMoveForward guard that may block normal goToNext
      goToStep(nextStepId)
    } else {
      goToNext()
    }
  }
  
  // Custom button text for Slide56
  const nextButtonText = currentStepId === 'slide56' ? 'Doorgaan naar dashboard' : 'Doorgaan'
  
  return (
    <div className="flex justify-between items-center">
      {showGlobalPrev ? (
        <button
          onClick={goToPrevious}
          disabled={!canGoPrevious()}
          className="px-6 py-2.5 bg-gray-900 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-800 transition-colors text-base font-medium min-w-[100px]"
        >
          Terug
        </button>
      ) : (
        <div className="min-w-[100px]" /> // Consistent spacer width
      )}
      
      {(showGlobalNext || hasCompletedChoice) ? (
        <button
          onClick={handleNextClick}
          disabled={!canGoNext() && !hasCompletedChoice}
          className="px-6 py-2.5 bg-gray-900 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-800 transition-colors text-base font-medium min-w-[100px]"
        >
          {nextButtonText}
        </button>
      ) : (
        <div className="min-w-[100px]" /> // Consistent spacer width
      )}
    </div>
  )
}


// ===== Exports =====
export default WizardProvider