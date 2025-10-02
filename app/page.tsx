"use client"

import { WizardProvider, StepRenderer, WizardProgressBar, StepNavigation, useWizard } from '@/lib/form/wizard-context'
import { DebugNavigation } from '@/components/ui/debug-navigation'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { QuoteDisplay } from '@/components/ui/quote-display'
import { useEffect, useRef, useState, lazy, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { OTPStep } from '@/components/steps/OTPStep'

// Lazy load debug panel only in development
const FormDataDebugPanel = process.env.NODE_ENV === 'development' 
  ? lazy(() => import('@/components/debug/FormDataDebugPanel').then(mod => ({ default: mod.FormDataDebugPanel })))
  : () => null

// Helper function to determine if current step should show sticky navigation
function shouldShowStickyNavigation(currentStepId: string): boolean {
  // Registration steps and dashboard login should NOT show sticky navigation
  const stepsWithoutNavigation = [
    'email',
    'name-phone', 
    'otp-verification',
    'dashboard-login'
  ]
  
  return !stepsWithoutNavigation.includes(currentStepId)
}

// Helper function to determine if current step should show the progress bar
function shouldShowProgressBar(currentStepId: string): boolean {
  // Welcome slide should NOT show the progress bar (but still shows navigation)
  const stepsWithoutProgressBar = [
    'welcome'
  ]
  
  return !stepsWithoutProgressBar.includes(currentStepId)
}

// Helper function to determine if current step should use full width (no max-width constraint)
function shouldUseFullWidth(currentStepId: string): boolean {
  // Steps that need full viewport width (e.g., for video backgrounds, full-screen experiences)
  const fullWidthSteps = [
    'email',    // Email step with 4K video background
    'welcome'   // Slide1 with full-width hero background
  ]
  
  return fullWidthSteps.includes(currentStepId)
}

// Custom hook for mobile scroll fade behavior
function useMobileScrollFade() {
  const [isScrolling, setIsScrolling] = useState(false)
  const scrollTimeoutRef = useRef<NodeJS.Timeout>()
  const lastScrollY = useRef(0)
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    // Check if mobile on mount and resize
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768)
    }
    checkMobile()
    window.addEventListener('resize', checkMobile)

    // Handle scroll events
    const handleScroll = () => {
      const currentScrollY = window.scrollY
      
      // Only apply fade behavior on mobile and when actually scrolling
      if (!isMobile) return
      
      // Detect if scrolling direction changed or started
      if (Math.abs(currentScrollY - lastScrollY.current) > 5) {
        setIsScrolling(true)
        
        // Clear existing timeout
        if (scrollTimeoutRef.current) {
          clearTimeout(scrollTimeoutRef.current)
        }
        
        // Set new timeout to fade back in when scrolling stops
        scrollTimeoutRef.current = setTimeout(() => {
          setIsScrolling(false)
        }, 150) // Fade back in 150ms after scroll stops
      }
      
      lastScrollY.current = currentScrollY
    }

    if (isMobile) {
      window.addEventListener('scroll', handleScroll, { passive: true })
    }

    return () => {
      window.removeEventListener('resize', checkMobile)
      window.removeEventListener('scroll', handleScroll)
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current)
      }
    }
  }, [isMobile])

  return { isScrolling: isScrolling && isMobile, isMobile }
}

// Thin wrapper component that provides navigation UI
function WizardNavigation() {
  const { currentStepId, goToNext } = useWizard()
  const showStickyNav = shouldShowStickyNavigation(currentStepId)
  const showProgressBar = shouldShowProgressBar(currentStepId)
  const useFullWidth = shouldUseFullWidth(currentStepId)
  const { isScrolling, isMobile } = useMobileScrollFade()
  
  // Welcome slide CTA handler
  const handleWelcomeCTA = () => {
    if (typeof window !== "undefined" && (window as any).dataLayer) {
      (window as any).dataLayer.push({ event: "start_questionnaire_clicked" })
    }
    goToNext()
  }

  // Set CSS variables for dev toolbar offset and footer height
  useEffect(() => {
    const isDev = process.env.NODE_ENV === 'development'
    // Set dev toolbar offset (52px in dev for Replit toolbar, 0 in production)
    document.documentElement.style.setProperty('--dev-toolbar', isDev ? '52px' : '0px')
    // Set footer height for consistent spacing
    document.documentElement.style.setProperty('--footer-height', '72px')
  }, [])
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Debug Navigation - Always at the very top in development */}
      <DebugNavigation />
      
      {/* Header with Branding and Progress Bar - Only show for slide steps */}
      {showStickyNav && (
        <div 
          className={`sticky z-50 bg-white shadow-sm transition-opacity duration-300 ${
            isScrolling ? 'opacity-20' : 'opacity-100'
          }`}
          style={{ top: 'var(--dev-toolbar)' }}
          data-header
        >
          <div className="max-w-4xl mx-auto px-4 py-3">
            {/* Logo and Progress Bar */}
            <div className="flex items-center gap-4">
              {/* Logo on the left */}
              <img 
                src="/salonidz.svg" 
                alt="SalonID" 
                className="h-10 w-auto flex-shrink-0"
              />
              
              {/* Progress Bar with percentage (hidden on welcome slide) */}
              {showProgressBar && <WizardProgressBar />}
            </div>
          </div>
        </div>
      )}
      
      {/* Main Content - Vertically centered for slides with sticky nav, top-aligned for others */}
      <div 
        className={
          showStickyNav 
            ? (useFullWidth 
                ? "min-h-[calc(100vh-8rem)]" // No flex centering for full-width
                : "min-h-[calc(100vh-8rem)] flex items-center justify-center pt-12")
            : "pt-6"
        }
        style={{
          paddingBottom: showStickyNav && !useFullWidth ? 'calc(var(--footer-height) + 2rem)' : '0'
        }}
      >
        {useFullWidth ? (
          /* Full-width steps (like email with video background) - no width constraints */
          <>
            <StepRenderer />
            {/* Quotes for full-width steps without sticky navigation */}
            {showStickyNav && (
              <div className={`fixed left-0 right-0 z-30 pointer-events-none ${
                currentStepId === 'welcome' ? 'bottom-32' : 'bottom-20'
              }`}>
                <div className="max-w-4xl mx-auto px-4">
                  <QuoteDisplay textColor={currentStepId === 'email' ? 'text-white' : 'text-gray-600'} />
                </div>
              </div>
            )}
          </>
        ) : (
          /* Constrained steps - standard max-width layout */
          <div className="max-w-4xl mx-auto px-4 w-full">
            <StepRenderer />
            
            {/* Quotes at bottom of slide content for pages with sticky navigation */}
            {showStickyNav && (
              <div className="mt-16 mb-8">
                <QuoteDisplay textColor={currentStepId === 'email' ? 'text-white' : 'text-gray-600'} />
              </div>
            )}
          </div>
        )}
      </div>
      
      {/* Quotes for pages without sticky navigation */}
      {!showStickyNav && (
        <div className="fixed bottom-8 left-0 right-0 z-10 pointer-events-none">
          <QuoteDisplay textColor={currentStepId === 'email' ? 'text-white' : 'text-gray-600'} />
        </div>
      )}
      
      {/* Sticky Footer with Navigation - Only show for slide steps */}
      {showStickyNav && (
        <div className={`fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-lg border-t transition-opacity duration-300 ${
          isScrolling ? 'opacity-20' : 'opacity-100'
        } ${currentStepId === 'welcome' ? 'border-gray-200 shadow-2xl' : 'border-gray-200'}`}>
          {currentStepId === 'welcome' ? (
            /* Custom welcome slide footer */
            <div className="p-4">
              <div className="max-w-sm mx-auto">
                <button
                  className="w-full bg-gradient-to-r from-[#AB8FE9] to-[#8EBBDD] hover:from-[#9B7FE6] hover:to-[#7EABDA] py-3 text-base font-semibold shadow-lg text-white rounded-xl transition-all duration-200"
                  onClick={handleWelcomeCTA}
                >
                  Start mijn designvragenlijst
                </button>
                <p className="mt-2 text-slate-500 text-xs text-center">
                  Je bent nog maar één stap verwijderd
                </p>
              </div>
            </div>
          ) : (
            /* Standard navigation for all other slides */
            <div className="max-w-4xl mx-auto px-4 py-3">
              <StepNavigation />
            </div>
          )}
        </div>
      )}
      
      {/* Debug panel in development only - Hidden on mobile */}
      {process.env.NODE_ENV === 'development' && (
        <div className="hidden md:block">
          <Suspense fallback={null}>
            <FormDataDebugPanel />
          </Suspense>
        </div>
      )}
    </div>
  )
}

// Main page component - Handles OTP flow for returning users
export default function SalonForm() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const needsOtp = searchParams.get('needsOtp') === 'true'
  const email = searchParams.get('email') || ''
  const [isRetaking, setIsRetaking] = useState(false)
  
  // Check for retaking flag on mount
  useEffect(() => {
    // Check if the user is retaking the questionnaire
    const checkRetaking = async () => {
      try {
        const response = await fetch('/api/cookies/check-retaking')
        const data = await response.json()
        if (data.isRetaking) {
          console.log('[SalonForm] User is retaking the questionnaire')
          setIsRetaking(true)
          // Clear the retaking flag after detection
          await fetch('/api/cookies/clear-retaking', { method: 'POST' })
        }
      } catch (error) {
        console.error('[SalonForm] Error checking retaking status:', error)
      }
    }
    checkRetaking()
  }, [])

  // If returning user needs OTP and not retaking, show OTP verification
  if (needsOtp && email && !isRetaking) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <OTPStep 
          email={email}
          onVerified={() => {
            // After successful OTP verification, redirect to dashboard
            router.push('/dashboard')
          }}
          onBack={() => {
            // Go back to regular flow
            router.push('/')
          }}
          formData={{
            isExistingUser: true,
            email: email
          }}
        />
      </div>
    )
  }

  // Regular wizard flow for new users or retaking users
  return (
    <WizardProvider>
      <WizardNavigation />
    </WizardProvider>
  )
}

// That's it! The entire page is now:
// 1. Clean and minimal (< 40 lines)
// 2. All logic is in the state machine
// 3. Steps are dynamically loaded from the registry
// 4. Adding new steps is trivial - just add to registry
// 5. TypeScript safe with proper types
// 6. Follows Next.js App Router best practices