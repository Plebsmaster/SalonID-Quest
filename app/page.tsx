"use client"

import { WizardProvider, StepRenderer, WizardProgressBar, StepNavigation, useWizard } from '@/lib/form/wizard-context'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { QuoteDisplay } from '@/components/ui/quote-display'
import { useEffect, useRef, useState, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { OTPStep } from '@/components/steps/OTPStep'
import { SlideDebugPanel } from '@/components/debug/SlideDebugPanel'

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

// Helper function to determine slide alignment: 'top' for content slides, 'center' for simple question slides
function getSlideAlignment(currentStepId: string): 'top' | 'center' {
  // Content slides with title + text + carousel should be top-aligned for uniform positioning
  const topAlignedSteps = [
    'style-selection',      // Slide2: Kies je stijl
    'elegant-styles',       // Slide3: Elegante stijlen
    'modern-styles',        // Slide11: Moderne stijlen
    'style-variant',        // VariantChoiceStep: Variant selectie
    'elegant-variant1',     // Elegant 1 variants
    'elegant-variant2',     // Elegant 2 variants
    'modern1-variant',      // Modern 1 variants
    'modern2-variant',      // Modern 2 variants
    'modern3-variant',      // Modern 3 variants
    'color-scheme',         // Kleur schema keuze
    'color-palette',        // Kleur palet selectie
    'icon-choice-unified',  // Icoon ja/nee keuze
    'icon-selection-unified', // Icoon selectie
    'product-selection',    // Product selectie
    'ingredients-selection' // Ingrediënten selectie
  ]
  
  return topAlignedSteps.includes(currentStepId) ? 'top' : 'center'
}

// Custom hook for mobile scroll fade behavior
function useMobileScrollFade() {
  const [isScrolling, setIsScrolling] = useState(false)
  const [hasScrolledPastThreshold, setHasScrolledPastThreshold] = useState(false)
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
      
      // Track if user has scrolled past threshold (show sticky footer after scrolling down)
      setHasScrolledPastThreshold(currentScrollY > 400)
      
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

    // Always listen to scroll for threshold detection
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => {
      window.removeEventListener('resize', checkMobile)
      window.removeEventListener('scroll', handleScroll)
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current)
      }
    }
  }, [isMobile])

  return { isScrolling: isScrolling && isMobile, isMobile, hasScrolledPastThreshold }
}

// Thin wrapper component that provides navigation UI
function WizardNavigation() {
  const { currentStepId, displayedStepId, goToNext } = useWizard()
  const showStickyNav = shouldShowStickyNavigation(currentStepId)
  const showProgressBar = shouldShowProgressBar(currentStepId)
  // Use displayedStepId for container layout to prevent jarring transitions
  const useFullWidth = shouldUseFullWidth(displayedStepId)
  const slideAlignment = getSlideAlignment(displayedStepId)
  const { isScrolling, isMobile, hasScrolledPastThreshold } = useMobileScrollFade()
  
  // Welcome slide CTA handler
  const handleWelcomeCTA = () => {
    if (typeof window !== "undefined" && (window as any).dataLayer) {
      (window as any).dataLayer.push({ event: "start_questionnaire_clicked" })
    }
    goToNext()
  }

  // Set CSS variables for footer height
  useEffect(() => {
    // Set footer height for consistent spacing
    document.documentElement.style.setProperty('--footer-height', '72px')
    // Reset dev toolbar offset to 0 (no longer needed)
    document.documentElement.style.setProperty('--dev-toolbar', '0px')
  }, [])
  
  // Scroll to top when step changes
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [currentStepId])
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      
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
      
      {/* Main Content - Top-aligned for content slides, centered for simple question slides */}
      {/* StepRenderer is rendered ONCE in a stable wrapper to prevent remounting during step changes */}
      <div 
        className={
          showStickyNav 
            ? (useFullWidth 
                ? "min-h-[calc(100vh-8rem)]"
                : slideAlignment === 'top'
                  ? "min-h-[calc(100vh-8rem)] pt-8"
                  : "min-h-[calc(100vh-8rem)] flex items-center justify-center pt-12")
            : useFullWidth 
              ? "" // Full-width steps without sticky nav (like email) - no padding, they handle their own layout
              : "pt-6"
        }
        style={{
          paddingBottom: showStickyNav && !useFullWidth ? 'calc(var(--footer-height) + 2rem)' : '0'
        }}
      >
        {/* Single StepRenderer instance - STABLE container to prevent width jumps during transitions */}
        {/* Full-width slides (welcome/email) need no constraints - they handle their own layout */}
        {/* Other slides get the max-w-5xl container for consistent formatting */}
        {/* Non-full-width slides use flex-col to stack content and quotes vertically */}
        {useFullWidth ? (
          <div className="w-full">
            <StepRenderer />
          </div>
        ) : (
          <div className="flex flex-col w-full">
            <div className="max-w-5xl mx-auto px-4 w-full">
              <StepRenderer />
            </div>
            {/* Quotes for non-full-width slides - stacked below content */}
            {showStickyNav && (
              <div className="max-w-4xl mx-auto px-4 w-full mt-16 mb-8">
                <QuoteDisplay textColor="text-gray-600" />
              </div>
            )}
          </div>
        )}
        
        {/* Quotes for full-width slides - fixed position overlay */}
        {useFullWidth && showStickyNav && (
          <div className={`fixed left-0 right-0 z-30 pointer-events-none ${
            currentStepId === 'welcome' ? 'bottom-32' : 'bottom-20'
          }`}>
            <div className="max-w-4xl mx-auto px-4">
              <QuoteDisplay textColor={currentStepId === 'email' ? 'text-white' : 'text-gray-600'} />
            </div>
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
      {showStickyNav && (currentStepId !== 'welcome' || hasScrolledPastThreshold || !isMobile) && (
        <div className={`fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-lg border-t transition-all duration-300 ${
          isScrolling ? 'opacity-20' : 'opacity-100'
        } ${currentStepId === 'welcome' ? 'border-gray-200 shadow-2xl' : 'border-gray-200'}`}>
          {currentStepId === 'welcome' ? (
            /* Custom welcome slide footer */
            <div className="p-4">
              <div className="max-w-sm mx-auto">
                <button
                  className="w-full bg-black hover:bg-gray-800 py-3 text-base font-semibold shadow-lg text-white rounded-xl transition-all duration-200"
                  onClick={handleWelcomeCTA}
                >
                  Start mijn designvragenlijst
                </button>
                <p className="mt-2 text-slate-500 text-xs text-center hidden md:block">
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
      
      {/* Debug Panel - Only visible in development */}
      <SlideDebugPanel />
      
    </div>
  )
}

// Main page component - Handles OTP flow for returning users
export default function SalonForm() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const needsOtp = searchParams.get('needsOtp') === 'true'
  const email = searchParams.get('email') || ''
  
  // Handle password reset redirect - if ?code= is present, redirect to admin reset page
  const code = searchParams.get('code')
  useEffect(() => {
    if (code && !needsOtp) {
      router.replace(`/admin/reset-password?code=${code}`)
    }
  }, [code, needsOtp, router])
  
  // Show nothing while redirecting to password reset
  if (code && !needsOtp) {
    return null
  }

  // If returning user needs OTP, show OTP verification instead of wizard
  if (needsOtp && email) {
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

  // Regular wizard flow for new users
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