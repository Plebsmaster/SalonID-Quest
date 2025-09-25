"use client"

import { useEffect, useState, useCallback, useRef } from "react"
import { SlideContainer } from "@/components/ui/slide-container"
import { getTypographyClasses } from "@/lib/typography"
import { CheckCircle, Clock, Phone, Package, Send, Info, Mail, ChevronLeft, ChevronRight, UserCheck, ArrowRight, AlertCircle } from "lucide-react"
import ReactCanvasConfetti from "react-canvas-confetti"
import type { StepProps } from "@/lib/form/steps"
import { Button } from "@/components/ui/button"
import { useWizard } from "@/lib/form/wizard-context"

const timelineSteps = [
  {
    number: 1,
    icon: Clock,
    title: "2-3 werkdagen",
    description: "Je ontwerp wordt door onze designer klaargemaakt"
  },
  {
    number: 2,
    icon: Phone,
    title: "Contact",
    description: "We nemen contact op voor vragen of goedkeuring"
  },
  {
    number: 3,
    icon: Package,
    title: "Productie",
    description: "Na goedkeuring starten we met de productie"
  },
  {
    number: 4,
    icon: Send,
    title: "Verzending",
    description: "Je bestelling wordt zo snel mogelijk verzonden"
  }
]

export default function Slide56({ formData, updateFormData, onNext }: StepProps) {
  const [currentStep, setCurrentStep] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [isRedirecting, setIsRedirecting] = useState(false)
  const [isSubmittingData, setIsSubmittingData] = useState(false)
  const [hasSubmittedData, setHasSubmittedData] = useState(false)
  const [submissionError, setSubmissionError] = useState<string | null>(null)
  const refAnimationInstance = useRef<any>(null)
  const { submitForm } = useWizard()


  // Make confetti shot
  const makeShot = useCallback((particleRatio: number, opts: any) => {
    refAnimationInstance.current &&
      refAnimationInstance.current({
        ...opts,
        origin: { y: 0.7 },
        particleCount: Math.floor(200 * particleRatio)
      })
  }, [])

  // Fire confetti with multiple shots across the entire page
  const fire = useCallback(() => {
    // Left side burst
    makeShot(0.25, {
      spread: 60,
      startVelocity: 55,
      origin: { x: 0.1, y: 0.4 }
    })

    // Center-left burst
    makeShot(0.2, {
      spread: 80,
      startVelocity: 50,
      origin: { x: 0.3, y: 0.5 }
    })

    // Center burst (original position)
    makeShot(0.35, {
      spread: 120,
      decay: 0.91,
      scalar: 0.8,
      origin: { x: 0.5, y: 0.6 }
    })

    // Center-right burst  
    makeShot(0.2, {
      spread: 80,
      startVelocity: 50,
      origin: { x: 0.7, y: 0.5 }
    })

    // Right side burst
    makeShot(0.25, {
      spread: 60,
      startVelocity: 55,
      origin: { x: 0.9, y: 0.4 }
    })

    // Top center wide spread
    makeShot(0.3, {
      spread: 180,
      startVelocity: 70,
      decay: 0.88,
      scalar: 1.0,
      origin: { x: 0.5, y: 0.2 }
    })

    // Additional scattered bursts for full coverage
    makeShot(0.15, {
      spread: 45,
      startVelocity: 35,
      decay: 0.94,
      scalar: 1.2,
      origin: { x: 0.2, y: 0.7 }
    })

    makeShot(0.15, {
      spread: 45,
      startVelocity: 35,
      decay: 0.94,
      scalar: 1.2,
      origin: { x: 0.8, y: 0.7 }
    })
  }, [makeShot])

  // Debug variant handling for development testing (moved after fire function definition)
  const handleDebugVariant = useCallback(() => {
    if (process.env.NODE_ENV === 'development' && formData.debugVariant) {
      console.log('[v0] Slide56: Debug variant detected:', formData.debugVariant)
      
      switch (formData.debugVariant) {
        case 'processing':
          setIsSubmittingData(true)
          setHasSubmittedData(false)
          setSubmissionError(null)
          break
        case 'success-new':
        case 'success-existing':
          setIsSubmittingData(false)
          setHasSubmittedData(true)
          setSubmissionError(null)
          // Trigger confetti for success states
          setTimeout(() => fire(), 500)
          break
        case 'error':
          setIsSubmittingData(false)
          setHasSubmittedData(false)
          setSubmissionError(formData.submissionError || 'Debug error state activated')
          break
        case 'reset':
        default:
          // Reset to default state for normal flow
          setIsSubmittingData(false)
          setHasSubmittedData(false)
          setSubmissionError(null)
          break
      }
    }
  }, [formData.debugVariant, formData.submissionError, fire])

  // Apply debug variant when it changes
  useEffect(() => {
    handleDebugVariant()
  }, [handleDebugVariant])

  // Submit questionnaire data automatically on component mount
  useEffect(() => {
    // Skip automatic submission if debug variant is active
    if (process.env.NODE_ENV === 'development' && formData.debugVariant) {
      console.log('[v0] Slide56: Skipping automatic submission due to debug variant:', formData.debugVariant)
      return
    }

    const submitQuestionnaireData = async () => {
      if (hasSubmittedData) return // Already submitted
      
      setIsSubmittingData(true)
      setSubmissionError(null)
      
      try {
        console.log('[v0] Slide56: Auto-submitting questionnaire data to database...')
        console.log('[v0] Slide56: Current form data:', formData)
        
        // Call submitForm which sends SUBMIT event to XState machine
        await submitForm()
        
        setHasSubmittedData(true)
        console.log('[v0] Slide56: Questionnaire data submitted successfully!')
      } catch (error) {
        console.error('[v0] Slide56: Failed to submit questionnaire data:', error)
        setSubmissionError(error instanceof Error ? error.message : 'Failed to save questionnaire data')
      } finally {
        setIsSubmittingData(false)
      }
    }
    
    // Submit data immediately
    submitQuestionnaireData()
  }, [submitForm, hasSubmittedData, formData.debugVariant])

  // Initialize component state after data submission
  useEffect(() => {
    if (!hasSubmittedData) return // Wait for submission to complete
    
    const ts = new Date().toISOString()

    // Persist completion in global form state
    updateFormData({
      processCompleted: true,
      processCompletedAt: ts,
    })

    // Keep your localStorage behavior
    try {
      localStorage.setItem("salonid:processCompleted", "true")
      localStorage.setItem("salonid:dateISO", ts)
    } catch {}

    // Fire confetti when page loads for everyone
    const timer = setTimeout(() => {
      fire()
    }, 500) // Small delay for better effect
    
    // Auto-redirect for Shopify customers after 30 seconds (only after successful submission)
    if (formData.isShopifyCustomer) {
      const redirectTimer = setTimeout(() => {
        setIsRedirecting(true)
        // Small delay before actual navigation
        setTimeout(() => {
          onNext()
        }, 500)
      }, 10000)
      
      return () => {
        clearTimeout(timer)
        clearTimeout(redirectTimer)
      }
    }

    return () => clearTimeout(timer)
  }, [hasSubmittedData, updateFormData, fire, formData.isShopifyCustomer, onNext])

  // Auto-rotate steps
  useEffect(() => {
    if (isPaused || formData.isShopifyCustomer) return

    const interval = setInterval(() => {
      setCurrentStep((prev) => (prev + 1) % timelineSteps.length)
    }, 3000) // Change step every 3 seconds

    return () => clearInterval(interval)
  }, [isPaused, formData.isShopifyCustomer])

  const goToStep = (index: number) => {
    setCurrentStep(index)
    setIsPaused(true)
    // Resume auto-rotation after 5 seconds
    setTimeout(() => setIsPaused(false), 5000)
  }

  const nextStep = () => {
    setCurrentStep((prev) => (prev + 1) % timelineSteps.length)
    setIsPaused(true)
    setTimeout(() => setIsPaused(false), 5000)
  }

  const prevStep = () => {
    setCurrentStep((prev) => (prev - 1 + timelineSteps.length) % timelineSteps.length)
    setIsPaused(true)
    setTimeout(() => setIsPaused(false), 5000)
  }

  const handleContinue = () => {
    // 1. Check if submission is still in progress
    if (isSubmittingData) {
      console.log('[v0] Slide56: Still submitting data, please wait...')
      return
    }

    // 2. Check for errors. If there's an error, no one can proceed.
    if (submissionError) {
        console.log('[v0] Slide56: Cannot continue - submission error present. User must retry.')
        // The button should already be disabled via UI logic, but this is an extra check.
        return
    }
    
    // 3. Check if data has been successfully saved.
    if (!hasSubmittedData) {
      console.log('[v0] Slide56: Cannot continue - questionnaire data not yet saved')
      return
    }
    
    // 4. Only proceed after successful submission (for all users)
    console.log('[v0] Slide56: Data submitted successfully, allowing navigation.')
    setIsRedirecting(true)
    setTimeout(() => {
      onNext()
    }, 300)
  }

  const handleRetrySubmission = async () => {
    setIsSubmittingData(true)
    setSubmissionError(null)
    
    try {
      console.log('[v0] Slide56: Retrying questionnaire data submission...')
      await submitForm()
      setHasSubmittedData(true)
      console.log('[v0] Slide56: Questionnaire data submitted successfully on retry!')
    } catch (error) {
      console.error('[v0] Slide56: Retry failed:', error)
      setSubmissionError(error instanceof Error ? error.message : 'Failed to save questionnaire data')
    } finally {
      setIsSubmittingData(false)
    }
  }

  const currentStepData = timelineSteps[currentStep]
  const Icon = currentStepData.icon

  // Show different content for existing Shopify customers
  if (formData.isShopifyCustomer) {
    return (
      <SlideContainer width="wide">
        {/* Confetti Canvas */}
        <ReactCanvasConfetti
          onInit={({ confetti }) => {
            refAnimationInstance.current = confetti
          }}
          style={{
            position: "fixed",
            pointerEvents: "none",
            width: "100%",
            height: "100%",
            top: 0,
            left: 0,
            zIndex: 100
          }}
        />

        <section className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-0">
          {/* Success Header - For existing customers */}
          <div className="text-center mb-8 sm:mb-10 lg:mb-12">
            <div className="w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 mx-auto mb-4 sm:mb-6 bg-green-600 rounded-full flex items-center justify-center">
              <UserCheck className="w-7 h-7 sm:w-8 sm:h-8 lg:w-9 lg:h-9 text-white" strokeWidth={1.5} />
            </div>

            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mb-2 sm:mb-3">
              Welkom terug!
            </h1>
            
            <p className="text-gray-600 text-sm sm:text-base lg:text-lg px-4 sm:px-0">
              Je hebt al een account bij ons
            </p>
          </div>

          {/* Information Section - For existing customers */}
          <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-6 lg:p-8 mb-6 sm:mb-8 shadow-sm">
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
              <div className="flex-shrink-0">
                <div className="w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8 rounded-full bg-green-600 flex items-center justify-center">
                  <CheckCircle className="w-4 h-4 sm:w-4.5 sm:h-4.5 lg:w-5 lg:h-5 text-white" strokeWidth={2} />
                </div>
              </div>
              <div className="space-y-3 sm:space-y-4">
                <p className="text-sm sm:text-base text-gray-700 leading-relaxed">
                  Bedankt voor het invullen van de questionnaire! Je gegevens zijn al bij ons bekend.
                </p>
                
                <p className="text-xs sm:text-sm lg:text-base text-gray-600 leading-relaxed">
                  We gaan direct aan de slag met je nieuwe ontwerp. Je hoeft geen nieuwe account aan te maken.
                </p>
                
                <p className="text-xs sm:text-sm lg:text-base text-gray-600 leading-relaxed">
                  Binnen 2-3 werkdagen ontvang je van ons het ontwerp ter goedkeuring.
                </p>
                
                <p className="font-semibold text-sm sm:text-base text-gray-900 pt-1 sm:pt-2">
                  Je wordt automatisch doorgestuurd naar de inlog...
                </p>
              </div>
            </div>
          </div>

          {/* Submission State UI */}
          <div className="flex flex-col items-center gap-4 mb-6">
            {submissionError && (
              <div className="w-full max-w-md bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-center gap-2 text-red-800 text-sm font-medium mb-2">
                  <AlertCircle className="w-4 h-4" />
                  Er is een fout opgetreden
                </div>
                <p className="text-red-700 text-sm mb-3">{submissionError}</p>
                <Button
                  onClick={handleRetrySubmission}
                  disabled={isSubmittingData}
                  className="w-full bg-red-600 hover:bg-red-700 text-white text-sm"
                >
                  {isSubmittingData ? 'Opnieuw proberen...' : 'Opnieuw proberen'}
                </Button>
              </div>
            )}
            
            <Button
              onClick={handleContinue}
              disabled={!hasSubmittedData || isSubmittingData || isRedirecting}
              className={`
                px-6 sm:px-8 py-3 sm:py-4 
                bg-gray-900 text-white 
                hover:bg-gray-800 
                rounded-lg text-base font-medium 
                transition-all duration-200 
                disabled:opacity-50 disabled:cursor-not-allowed
                flex items-center gap-2
              `}
            >
              {isSubmittingData ? (
                <>Opslaan...</>
              ) : isRedirecting ? (
                <>Doorsturen...</>
              ) : hasSubmittedData && !submissionError ? (
                <>
                  Doorgaan
                  <ArrowRight className="w-4 h-4" />
                </>
              ) : (
                <>Wachten op opslaan...</>
              )}
            </Button>
          </div>

          {/* Contact Section */}
          <div className="bg-gray-50 rounded-lg border border-gray-200 p-4 sm:p-6 lg:p-8">
            <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4">
              Direct contact?
            </h3>
            
            <div className="space-y-3 sm:space-y-4">
              <a 
                href="mailto:info@salonid.com"
                className="inline-flex items-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors duration-200 font-medium text-sm sm:text-base"
              >
                <Mail className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="break-all">info@salonid.com</span>
              </a>
            </div>
          </div>
        </section>
      </SlideContainer>
    )
  }

  // Original content for new customers
  return (
    <SlideContainer width="wide">
      {/* Confetti Canvas */}
      <ReactCanvasConfetti
        onInit={({ confetti }) => {
          refAnimationInstance.current = confetti
        }}
        style={{
          position: "fixed",
          pointerEvents: "none",
          width: "100%",
          height: "100%",
          top: 0,
          left: 0,
          zIndex: 100
        }}
      />

      <section className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-0">
        {/* Success Header - Minimal and Corporate */}
        <div className="text-center mb-8 sm:mb-10 lg:mb-12">
          <div className="w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 mx-auto mb-4 sm:mb-6 bg-gray-900 rounded-full flex items-center justify-center">
            <CheckCircle className="w-7 h-7 sm:w-8 sm:h-8 lg:w-9 lg:h-9 text-white" strokeWidth={1.5} />
          </div>

          <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mb-2 sm:mb-3">
            Wij gaan voor je aan de slag!
          </h1>
          
          <p className="text-gray-600 text-sm sm:text-base lg:text-lg px-4 sm:px-0">
            Bedankt voor het invullen van de questionnaire
          </p>
        </div>

        {/* Information Section - Clean and Minimal */}
        <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-6 lg:p-8 mb-6 sm:mb-8 shadow-sm">
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
            <div className="flex-shrink-0">
              <div className="w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8 rounded-full bg-gray-900 flex items-center justify-center">
                <Info className="w-4 h-4 sm:w-4.5 sm:h-4.5 lg:w-5 lg:h-5 text-white" strokeWidth={2} />
              </div>
            </div>
            <div className="space-y-3 sm:space-y-4">
              <p className="text-sm sm:text-base text-gray-700 leading-relaxed">
                We gaan zo snel mogelijk met deze gegevens aan de slag. Wat kun je in de tussentijd van ons verwachten?
              </p>
              
              <p className="text-xs sm:text-sm lg:text-base text-gray-600 leading-relaxed">
                Zodra de ontwerper de gegevens heeft ontvangen zal hij hiermee aan de slag gaan. Het kan zijn dat er nog vragen zijn, er wordt dan contact met je opgenomen.
              </p>
              
              <p className="text-xs sm:text-sm lg:text-base text-gray-600 leading-relaxed">
                Wanneer de ontwerper klaar is met het designen van jouw eigen productlijn wordt er ook contact opgenomen voor akkoord.
              </p>
              
              <p className="font-semibold text-sm sm:text-base text-gray-900 pt-1 sm:pt-2">
                Als alles klaar is zal de bestelling zo snel mogelijk worden verzonden!
              </p>
            </div>
          </div>
        </div>

        {/* Login Dashboard Button - Bigger and prominent */}
        <div className="mb-6 sm:mb-8 lg:mb-10 flex justify-center">
          <Button
            onClick={handleContinue}
            disabled={!hasSubmittedData || isSubmittingData || isRedirecting}
            className={`
              px-8 sm:px-12 py-4 sm:py-5 
              bg-gray-900 text-white 
              hover:bg-gray-800 
              rounded-lg text-lg sm:text-xl font-semibold 
              transition-all duration-200 
              disabled:opacity-50 disabled:cursor-not-allowed
              flex items-center gap-3
              shadow-lg hover:shadow-xl
            `}
          >
            {isSubmittingData ? (
              <>Opslaan...</>
            ) : isRedirecting ? (
              <>Doorsturen...</>
            ) : hasSubmittedData && !submissionError ? (
              <>
                Login op dashboard
                <ArrowRight className="w-5 h-5" />
              </>
            ) : (
              <>Wachten op opslaan...</>
            )}
          </Button>
        </div>

        {/* Automated Timeline Slider */}
        <div className="mb-6 sm:mb-8 lg:mb-10">
          <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-4 sm:mb-6">Wat gebeurt er nu?</h3>
          
          {/* Slider Container */}
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4 sm:p-6 lg:p-8">
            {/* Progress Dots */}
            <div className="flex justify-center gap-2 mb-4 sm:mb-6">
              {timelineSteps.map((_, index) => (
                <button
                  key={index}
                  onClick={() => goToStep(index)}
                  className={`w-2 h-2 rounded-full transition-all duration-300 ${
                    index === currentStep 
                      ? 'w-6 sm:w-8 bg-gray-900' 
                      : 'bg-gray-300 hover:bg-gray-400'
                  }`}
                  aria-label={`Go to step ${index + 1}`}
                />
              ))}
            </div>

            {/* Step Content with Animation */}
            <div className="relative h-28 sm:h-32 overflow-hidden">
              <div className="flex items-center justify-between absolute inset-0">
                {/* Previous Button */}
                <button
                  onClick={prevStep}
                  className="p-1 sm:p-1.5 lg:p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors duration-200 z-10"
                  aria-label="Previous step"
                >
                  <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5 text-gray-700" />
                </button>

                {/* Step Display */}
                <div className="flex-1 px-2 sm:px-4 lg:px-8">
                  <div 
                    key={currentStep}
                    className="animate-fadeIn text-center"
                  >
                    {/* Step Number and Icon */}
                    <div className="flex justify-center items-center gap-2 sm:gap-3 lg:gap-4 mb-2 sm:mb-3 lg:mb-4">
                      <div className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 rounded-full bg-gray-900 flex items-center justify-center">
                        <span className="text-white font-bold text-sm sm:text-base lg:text-lg">{currentStepData.number}</span>
                      </div>
                      <div className="w-7 h-7 sm:w-9 sm:h-9 lg:w-10 lg:h-10 rounded-full bg-gray-100 flex items-center justify-center">
                        <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 lg:w-5 lg:h-5 text-gray-700" />
                      </div>
                    </div>
                    
                    {/* Step Text */}
                    <h4 className="font-semibold text-gray-900 text-sm sm:text-base lg:text-lg mb-1 sm:mb-2">
                      {currentStepData.title}
                    </h4>
                    <p className="text-gray-600 text-xs sm:text-sm lg:text-base px-2 sm:px-0">
                      {currentStepData.description}
                    </p>
                  </div>
                </div>

                {/* Next Button */}
                <button
                  onClick={nextStep}
                  className="p-1 sm:p-1.5 lg:p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors duration-200 z-10"
                  aria-label="Next step"
                >
                  <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-gray-700" />
                </button>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mt-4 sm:mt-6 h-1 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gray-900 transition-all duration-300"
                style={{ width: `${((currentStep + 1) / timelineSteps.length) * 100}%` }}
              />
            </div>
          </div>
        </div>

        {/* Contact Section - Clean and Professional */}
        <div className="bg-gray-50 rounded-lg border border-gray-200 p-4 sm:p-6 lg:p-8">
          <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4">
            Heb je nog vragen?
          </h3>
          <p className="text-sm sm:text-base text-gray-600 mb-4 sm:mb-6">
            Neem gerust contact met ons op, we helpen je graag verder!
          </p>
          
          <div className="space-y-3 sm:space-y-4">
            <a 
              href="mailto:info@salonid.com"
              className="inline-flex items-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors duration-200 font-medium text-sm sm:text-base"
            >
              <Mail className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="break-all">info@salonid.com</span>
            </a>
            
            <div>
              <p className="text-xs sm:text-sm text-gray-500 mb-0.5 sm:mb-1">Of bel ons op</p>
              <p className="text-base sm:text-lg font-semibold text-gray-900">+31 (0)20 123 4567</p>
            </div>
          </div>
        </div>

        {/* Status and Error UI */}
        <div className="mt-6 sm:mt-8 flex flex-col items-center gap-4 mb-4">
          {/* Success Indicator - Only when actually submitted */}
          {hasSubmittedData && !submissionError && (
            <div className="inline-flex items-center gap-2 text-xs sm:text-sm text-gray-600">
              <div className="w-2 h-2 rounded-full bg-green-600"></div>
              <span>Je formulier is succesvol verzonden</span>
            </div>
          )}

          {/* Error State with Retry */}
          {submissionError && (
            <div className="w-full max-w-md bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-center gap-2 text-red-800 text-sm font-medium mb-2">
                <AlertCircle className="w-4 h-4" />
                Er is een fout opgetreden
              </div>
              <p className="text-red-700 text-sm mb-3">{submissionError}</p>
              <Button
                onClick={handleRetrySubmission}
                disabled={isSubmittingData}
                className="w-full bg-red-600 hover:bg-red-700 text-white text-sm"
              >
                {isSubmittingData ? 'Opnieuw proberen...' : 'Opnieuw proberen'}
              </Button>
            </div>
          )}

          {/* Optional Celebrate Button */}
          {hasSubmittedData && !submissionError && (
            <button
              onClick={fire}
              className="px-3 sm:px-4 py-1.5 sm:py-2 text-xs bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors duration-200"
            >
              🎉 Celebrate Again
            </button>
          )}
        </div>

        {/* Add fade animation styles */}
        <style jsx>{`
          @keyframes fadeIn {
            from {
              opacity: 0;
              transform: translateY(10px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          
          .animate-fadeIn {
            animation: fadeIn 0.5s ease-in-out;
          }
        `}</style>
      </section>
    </SlideContainer>
  )
}