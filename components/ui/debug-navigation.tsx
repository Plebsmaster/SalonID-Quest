"use client"

import React from 'react'
import { useWizard } from '@/lib/form/wizard-context'
import { getAllSteps, computeSequentialFlow } from '@/lib/form/steps'
import { ChevronDown, ChevronUp, Bug, Database, CheckCircle, XCircle, Loader, Eye, EyeOff } from 'lucide-react'
import { debugSubmitToDatabase, validateFormDataForSubmission } from '@/lib/debug/database-submission'

// Only show debug navigation in development mode
const isDev = process.env.NODE_ENV === 'development'

export function DebugNavigation() {
  const { currentStepId, debugGoToStep, visitedSteps, formData, updateFormData } = useWizard()
  const [isExpanded, setIsExpanded] = React.useState(false)
  const [showVariants, setShowVariants] = React.useState(false)
  const [submissionStatus, setSubmissionStatus] = React.useState<{
    status: 'idle' | 'submitting' | 'success' | 'error'
    message?: string
  }>({ status: 'idle' })
  
  // Don't render in production
  if (!isDev) {
    return null
  }
  
  // Get ALL registered steps for debug display
  const allSteps = getAllSteps()
  
  // Sort them in a logical order (registration steps at the beginning)
  const registrationSteps = ['email', 'name-phone', 'otp-verification', 'dashboard-login']
  const slideSteps = allSteps.filter(step => !registrationSteps.includes(step.id))
  
  // Sort slideSteps by their logical flow order
  const slideOrder = [
    'welcome', 'style-selection',
    'elegant-styles', 'style-variant', 'modern-styles', 
    'color-scheme', 'color-palette',
    'icon-choice-unified', 'icon-selection-unified',
    'slide21', 'slide22', 'slide23', 'slide24', 'slide25',
    'slide26', 'slide27', 'slide28', 'slide29', 'ingredients',
    'slide30', 'slide31', 'slide32', 'slide33', 'slide34',
    'slide35', 'slide36', 'slide37', 'slide38', 'slide39',
    'slide40', 'slide41', 'slide42', 'slide43', 'slide44',
    'slide45', 'slide46', 'slide48', 'slide49',
    'slide50', 'slide51', 'slide52', 'slide53', 'slide55',
    'slide57', 'slide58', 'slide56'
  ]
  
  // Sort the slides based on the defined order
  slideSteps.sort((a, b) => {
    const indexA = slideOrder.indexOf(a.id)
    const indexB = slideOrder.indexOf(b.id)
    
    // If both are in the order array, sort by that order
    if (indexA !== -1 && indexB !== -1) {
      return indexA - indexB
    }
    
    // If only one is in the order array, it comes first
    if (indexA !== -1) return -1
    if (indexB !== -1) return 1
    
    // Otherwise, sort alphabetically
    return a.id.localeCompare(b.id)
  })
  
  // Handle debug database submission
  const handleDebugSubmission = React.useCallback(async () => {
    setSubmissionStatus({ status: 'submitting', message: 'Submitting to database...' })
    
    // Validate form data first
    const validation = validateFormDataForSubmission(formData)
    if (!validation.isValid) {
      console.warn('🔍 [DEBUG] Form validation warnings:', {
        missing: validation.missingRequired,
        warnings: validation.warnings
      })
    }
    
    try {
      const result = await debugSubmitToDatabase(formData)
      
      if (result.success) {
        setSubmissionStatus({ status: 'success', message: result.message })
        // Auto-clear success status after 5 seconds
        setTimeout(() => setSubmissionStatus({ status: 'idle' }), 5000)
      } else {
        setSubmissionStatus({ status: 'error', message: result.message })
        // Auto-clear error status after 10 seconds
        setTimeout(() => setSubmissionStatus({ status: 'idle' }), 10000)
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      setSubmissionStatus({ status: 'error', message: `Submission failed: ${errorMessage}` })
      setTimeout(() => setSubmissionStatus({ status: 'idle' }), 10000)
    }
  }, [formData])

  // Page variants configuration for different slides
  const getPageVariants = (stepId: string) => {
    switch (stepId) {
      case 'slide56':
        return [
          {
            id: 'no-order',
            name: '⚠️ No Order',
            description: 'Customer has not placed any order yet (shows packages)',
            action: () => {
              updateFormData({ 
                debugVariant: 'no-order',
                orderCount: 0,
                processCompleted: false,
                isShopifyCustomer: false 
              })
            }
          },
          {
            id: 'first-order',
            name: '🎉 First Order',
            description: 'Customer placed their first order (success + welcome message)',
            action: () => {
              updateFormData({ 
                debugVariant: 'first-order',
                orderCount: 1,
                processCompleted: false,
                isShopifyCustomer: false 
              })
            }
          },
          {
            id: 'multiple-orders',
            name: '⭐ Multiple Orders',
            description: 'Returning customer with multiple orders (VIP treatment)',
            action: () => {
              updateFormData({ 
                debugVariant: 'multiple-orders',
                orderCount: 5,
                processCompleted: false,
                isShopifyCustomer: true 
              })
            }
          },
          {
            id: 'processing',
            name: 'Processing State',
            description: 'Shows loading while submitting data',
            action: () => {
              // Simulate processing state
              updateFormData({ 
                debugVariant: 'processing',
                processCompleted: false 
              })
            }
          },
          {
            id: 'success-new',
            name: 'Success (New User)',
            description: 'Account creation successful',
            action: () => {
              updateFormData({ 
                debugVariant: 'success-new',
                processCompleted: true,
                isShopifyCustomer: false 
              })
            }
          },
          {
            id: 'success-existing',
            name: 'Success (Existing Customer)',
            description: 'Welcome back for Shopify customers',
            action: () => {
              updateFormData({ 
                debugVariant: 'success-existing',
                processCompleted: true,
                isShopifyCustomer: true 
              })
            }
          },
          {
            id: 'error',
            name: 'Error State',
            description: 'Submission failed with error',
            action: () => {
              updateFormData({ 
                debugVariant: 'error',
                processCompleted: false,
                submissionError: 'Network error occurred' 
              })
            }
          },
          {
            id: 'reset',
            name: 'Reset to Default',
            description: 'Clear debug state',
            action: () => {
              updateFormData({ 
                debugVariant: undefined,
                submissionError: undefined 
              })
            }
          }
        ]
      default:
        return []
    }
  }

  const currentVariants = getPageVariants(currentStepId)
  
  return (
    <div className="fixed top-0 left-0 right-0 z-[60] bg-red-50 border-b-2 border-red-300 shadow-sm">
      {/* Debug header with toggle */}
      <div className="max-w-6xl mx-auto px-4 py-2">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center gap-2 text-red-700 hover:text-red-900 transition-colors text-sm font-medium"
        >
          <Bug size={16} />
          <span>Debug Navigation ({slideSteps.length} slides)</span>
          {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
        
        {/* Current step indicator */}
        <div className="text-xs text-red-600 mt-1">
          Current: {currentStepId} | Visited: {visitedSteps.length}
        </div>
      </div>
      
      {/* Expanded grid view */}
      {isExpanded && (
        <div className="max-w-6xl mx-auto px-4 pb-3">
          {/* Scrollable container for mobile */}
          <div className="relative">
            {/* Scroll indicator for mobile */}
            <div className="sm:hidden text-xs text-red-600 mb-2 flex items-center justify-between">
              <span className="animate-pulse">↔ Swipe to see all {slideSteps.length} slides</span>
              <span className="text-red-500 text-[10px]">({visitedSteps.length} visited)</span>
            </div>
            
            {/* Scrollable slide buttons container with gradient indicators */}
            <div className="relative sm:static">
              {/* Left gradient indicator (mobile only) */}
              <div className="sm:hidden absolute left-0 top-0 bottom-2 w-8 bg-gradient-to-r from-red-50 to-transparent z-10 pointer-events-none"></div>
              
              {/* Right gradient indicator (mobile only) */}
              <div className="sm:hidden absolute right-0 top-0 bottom-2 w-8 bg-gradient-to-l from-red-50 to-transparent z-10 pointer-events-none"></div>
              
              {/* Scrollable content */}
              <div className="overflow-x-auto overflow-y-hidden -mx-4 px-4 sm:overflow-visible sm:mx-0 sm:px-0 scrollbar-hide" 
                   style={{ WebkitOverflowScrolling: 'touch', scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                <div className="inline-flex sm:grid sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 pb-2 sm:pb-0">
                  {slideSteps.map((step, index) => {
                    const isActive = step.id === currentStepId
                    const isVisited = visitedSteps.includes(step.id)
                    
                    return (
                      <button
                        key={step.id}
                        onClick={() => debugGoToStep(step.id)}
                        className={`
                          flex-shrink-0 w-36 sm:w-auto p-2 text-xs rounded border transition-all hover:scale-105
                          ${isActive 
                            ? 'bg-red-600 text-white border-red-700 shadow-md ring-2 ring-red-400 ring-offset-1' 
                            : isVisited
                              ? 'bg-red-200 text-red-800 border-red-400 hover:bg-red-300'
                              : 'bg-white text-red-700 border-red-300 hover:bg-red-100'
                          }
                        `}
                        title={`${step.title} (${step.id}) - ${step.componentFile || 'N/A'}`}
                      >
                        <div className="flex items-center gap-1 mb-1">
                          <span className="font-bold text-[10px] opacity-60">#{index + 1}</span>
                          {isActive && <span className="text-[10px] font-bold">●</span>}
                        </div>
                        <div className="font-medium truncate">{step.title}</div>
                        <div className="text-[10px] opacity-75 truncate">{step.id}</div>
                        {step.componentFile && <div className="text-[10px] opacity-60 truncate">{step.componentFile}</div>}
                        {isActive && <div className="text-[10px] font-bold mt-1">CURRENT</div>}
                        {isVisited && !isActive && <div className="text-[10px] mt-1">✓ Visited</div>}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
            
            {/* Mobile scroll hint */}
            <div className="sm:hidden mt-2 flex justify-center">
              <div className="flex gap-1">
                {Array.from({ length: Math.min(8, slideSteps.length) }).map((_, i) => (
                  <div key={i} className="w-1 h-1 bg-red-300 rounded-full"></div>
                ))}
                {slideSteps.length > 8 && <span className="text-[10px] text-red-500 ml-1">+{slideSteps.length - 8}</span>}
              </div>
            </div>
          </div>
          
          {/* Page Variants Section */}
          {currentVariants.length > 0 && (
            <div className="mt-4 pt-3 border-t border-red-200">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-medium text-red-700">Page Variants</h3>
                  <span className="text-xs text-red-500">Test different states of {currentStepId}</span>
                </div>
                
                <button
                  onClick={() => setShowVariants(!showVariants)}
                  className="flex items-center gap-1 text-xs text-red-600 hover:text-red-800 transition-colors"
                >
                  {showVariants ? <EyeOff size={12} /> : <Eye size={12} />}
                  <span>{showVariants ? 'Hide' : 'Show'} Variants</span>
                </button>
              </div>
              
              {showVariants && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {currentVariants.map((variant) => (
                    <button
                      key={variant.id}
                      onClick={variant.action}
                      className={`
                        p-3 text-left text-xs rounded border transition-all hover:scale-[1.02] hover:shadow-sm
                        ${
                          formData.debugVariant === variant.id
                            ? 'bg-blue-100 border-blue-300 text-blue-800'
                            : 'bg-white border-red-200 text-red-700 hover:bg-red-50 hover:border-red-300'
                        }
                      `}
                      title={`Switch to ${variant.name} variant`}
                    >
                      <div className="font-medium mb-1">{variant.name}</div>
                      <div className="text-[10px] opacity-75 leading-relaxed">{variant.description}</div>
                      {formData.debugVariant === variant.id && (
                        <div className="text-[10px] font-bold mt-1 text-blue-600">● ACTIVE</div>
                      )}
                    </button>
                  ))}
                </div>
              )}
              
              {/* Current variant indicator */}
              <div className="mt-2 text-xs text-red-600">
                Current variant: {formData.debugVariant || 'default'}
              </div>
            </div>
          )}

          {/* Debug Database Submission */}
          <div className="mt-4 pt-3 border-t border-red-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-medium text-red-700">Database Testing</h3>
                <span className="text-xs text-red-500">Force submit current form data</span>
              </div>
              
              <button
                onClick={handleDebugSubmission}
                disabled={submissionStatus.status === 'submitting'}
                className={`
                  flex items-center gap-2 px-3 py-2 text-xs rounded-md border transition-all duration-200
                  ${
                    submissionStatus.status === 'success'
                      ? 'bg-green-100 text-green-800 border-green-300'
                      : submissionStatus.status === 'error'
                      ? 'bg-red-100 text-red-800 border-red-300'
                      : submissionStatus.status === 'submitting'
                      ? 'bg-yellow-100 text-yellow-800 border-yellow-300 cursor-not-allowed'
                      : 'bg-green-50 text-green-700 border-green-300 hover:bg-green-100 hover:border-green-400 hover:shadow-sm'
                  }
                `}
                title="Force submit current form data to database for testing - bypasses validation and form flow"
              >
                {submissionStatus.status === 'submitting' && <Loader size={14} className="animate-spin" />}
                {submissionStatus.status === 'success' && <CheckCircle size={14} />}
                {submissionStatus.status === 'error' && <XCircle size={14} />}
                {submissionStatus.status === 'idle' && <Database size={14} />}
                
                <span className="font-medium">
                  {submissionStatus.status === 'submitting' && 'Submitting...'}
                  {submissionStatus.status === 'success' && 'Success!'}
                  {submissionStatus.status === 'error' && 'Failed'}
                  {submissionStatus.status === 'idle' && 'Submit to DB'}
                </span>
              </button>
            </div>
            
            {/* Status message */}
            {submissionStatus.message && (
              <div className={`
                mt-2 p-2 text-xs rounded border
                ${
                  submissionStatus.status === 'success'
                    ? 'bg-green-50 text-green-700 border-green-200'
                    : submissionStatus.status === 'error'
                    ? 'bg-red-50 text-red-700 border-red-200'
                    : 'bg-yellow-50 text-yellow-700 border-yellow-200'
                }
              `}>
                {submissionStatus.message}
              </div>
            )}
            
            {/* Form data summary for debugging */}
            <div className="mt-2 text-xs text-red-600">
              <div>Form data: {formData.email || '[no email]'} | {formData.firstName || '[no name]'} | Style: {formData.style || '[none]'}</div>
              <div>Progress: {visitedSteps.length} steps visited | Current: {currentStepId}</div>
            </div>
          </div>

          {/* Legend */}
          <div className="flex gap-4 mt-4 text-xs text-red-600">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-red-600 rounded"></div>
              <span>Current</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-red-200 border border-red-400 rounded"></div>
              <span>Visited</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-white border border-red-300 rounded"></div>
              <span>Available</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}