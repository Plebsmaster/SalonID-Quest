"use client"

import { useEffect, useState, useCallback, useRef } from "react"
import { SlideContainer } from "@/components/ui/slide-container"
import { getTypographyClasses } from "@/lib/typography"
import { CheckCircle, Clock, Phone, Package, Send, Info, Mail, ChevronLeft, ChevronRight, UserCheck, ArrowRight, AlertCircle, ShoppingCart, XCircle, Coins, Check } from "lucide-react"
import ReactCanvasConfetti from "react-canvas-confetti"
import type { StepProps } from "@/lib/form/steps"
import { Button } from "@/components/ui/button"
import { useWizard } from "@/lib/form/wizard-context"
import { useRouter } from "next/navigation"
import useEmblaCarousel from "embla-carousel-react"

// Custom hook for animated counter with enhanced effect
const useAnimatedCounter = (value: number, duration = 1200) => {
  const [displayValue, setDisplayValue] = useState(value)
  const previousValue = useRef(value)
  const animationRef = useRef<number | null>(null)
  
  useEffect(() => {
    const startValue = previousValue.current
    const endValue = value
    const startTime = Date.now()
    
    // Cancel any existing animation
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current)
    }
    
    const updateCounter = () => {
      const now = Date.now()
      const progress = Math.min((now - startTime) / duration, 1)
      
      // Custom easing with slight overshoot for dramatic effect
      let easeValue
      if (progress < 0.8) {
        // Fast initial movement
        easeValue = Math.pow(progress / 0.8, 2) * 0.9
      } else {
        // Slow final approach with elastic feel
        const finalProgress = (progress - 0.8) / 0.2
        easeValue = 0.9 + (0.1 * (1 - Math.pow(1 - finalProgress, 3)))
      }
      
      const current = startValue + (endValue - startValue) * easeValue
      
      // Add slight randomness to last digits for slot machine effect
      const displayCurrent = current + (progress < 0.95 ? Math.random() * (endValue - startValue) * 0.02 : 0)
      
      setDisplayValue(displayCurrent)
      
      if (progress < 1) {
        animationRef.current = requestAnimationFrame(updateCounter)
      } else {
        setDisplayValue(endValue)
        previousValue.current = endValue
      }
    }
    
    animationRef.current = requestAnimationFrame(updateCounter)
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [value, duration])
  
  return displayValue
}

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

// Package options for customers without orders
const packages = [
  {
    id: 'PAKKET-BASIS',
    name: 'Basis Pakket',
    tagline: 'Perfect voor starters',
    features: [
      'Complete productlijn',
      'Basis customization',
      'Standaard support',
      'Normale levertijd'
    ],
    basePrice: 429.60,
    popular: false
  },
  {
    id: 'PAKKET-RETAIL',
    name: 'Retail Pakket',
    tagline: 'Onze meest gekozen optie',
    features: [
      'Uitgebreide productlijn',
      'Premium customization',
      'Priority support',
      'Snellere levering',
      'Marketing materiaal'
    ],
    basePrice: 588.00,
    popular: true
  },
  {
    id: 'PAKKET-COMPLEET',
    name: 'Compleet Pakket',
    tagline: 'Voor de complete ervaring',
    features: [
      'Complete productlijn plus',
      'Volledig maatwerk',
      'VIP support',
      'Express levering',
      'Marketing pakket',
      'Extra revisieronden'
    ],
    basePrice: 1003.00,
    popular: false
  }
]

// Enhanced Animated Profit Card Component
const ProfitCard = ({ basePrice, isCenter, markup }: { basePrice: number; isCenter: boolean; markup: number }) => {
  const calculateProfit = (basePrice: number) => basePrice * (markup - 1)
  const profit = calculateProfit(basePrice)
  const animatedProfit = useAnimatedCounter(profit)
  
  // Dynamic color based on markup - darker, richer greens
  const getColorIntensity = () => {
    if (markup < 2.3) return 'from-green-500 to-emerald-600'
    if (markup < 2.6) return 'from-green-600 to-emerald-700'
    return 'from-green-700 to-emerald-800'
  }
  
  // Dynamic glow effect based on markup
  const getGlowEffect = () => {
    if (markup < 2.3) return 'shadow-lg'
    if (markup < 2.6) return 'shadow-xl shadow-green-500/30'
    return 'shadow-2xl shadow-green-600/40'
  }
  
  // Convert markup to margin percentage for display
  const getMarginPercentage = () => {
    const margin = ((markup - 1) / markup) * 100
    return Math.round(margin)
  }
  
  // Split the number for dramatic digit animation
  const wholePart = Math.floor(animatedProfit)
  const decimalPart = Math.floor((animatedProfit % 1) * 100)
  
  return (
    <div className={`
      relative overflow-hidden rounded-xl p-5 
      bg-gradient-to-br ${getColorIntensity()}
      ${getGlowEffect()}
      ${isCenter ? 'scale-105' : ''}
      transition-all duration-300
      ${markup >= 2.6 ? 'ring-2 ring-green-400/50' : ''}
    `}>
      {/* Background Pattern with enhanced opacity for darker backgrounds */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute -right-8 -top-8 w-32 h-32 bg-white rounded-full blur-xl" />
        <div className="absolute -left-8 -bottom-8 w-32 h-32 bg-white rounded-full blur-xl" />
      </div>
      
      {/* Animated glow overlay for high markup */}
      {markup >= 2.6 && (
        <div className="absolute inset-0 bg-gradient-to-t from-transparent via-green-400/10 to-transparent animate-pulse" />
      )}
      
      {/* Content */}
      <div className="relative">
        {/* Profit Label */}
        <div className="text-white/90 text-xs font-semibold uppercase tracking-wider mb-2">
          Winst
        </div>
        
        {/* Animated Profit Display */}
        <div className="flex items-baseline">
          <span className="text-4xl font-bold text-white mr-1">€</span>
          <span className="text-4xl font-bold text-white tracking-tight">
            {wholePart.toLocaleString('nl-NL')}
          </span>
          <span className="text-2xl font-semibold text-white/90">
            ,{decimalPart.toString().padStart(2, '0')}
          </span>
        </div>
        
        {/* Markup Info */}
        <div className="mt-3 pt-2 border-t border-white/30">
          <div className="flex items-center justify-between text-xs">
            <span className="text-white/90 font-medium">
              {markup.toFixed(1)}× inkoop
            </span>
            <span className="text-white/90 font-medium">
              {getMarginPercentage()}% marge
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Slide56({ formData, updateFormData, onNext }: StepProps) {
  const [currentStep, setCurrentStep] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [isRedirecting, setIsRedirecting] = useState(false)
  const [isSubmittingData, setIsSubmittingData] = useState(false)
  const [hasSubmittedData, setHasSubmittedData] = useState(false)
  const [submissionError, setSubmissionError] = useState<string | null>(null)
  const [hasValidOrder, setHasValidOrder] = useState<boolean | null>(null)
  const [orderDetails, setOrderDetails] = useState<any>(null)
  const [isCheckingOrder, setIsCheckingOrder] = useState(true)
  const [redirectCountdown, setRedirectCountdown] = useState(120)
  const refAnimationInstance = useRef<any>(null)
  const { submitForm } = useWizard()
  const router = useRouter()

  // Carousel and margin slider state - Always initialize hooks
  const [emblaRef, emblaApi] = useEmblaCarousel({ 
    startIndex: 1, // Start at popular package (index 1)
    loop: false, 
    align: 'center',
    skipSnaps: false,
    containScroll: 'trimSnaps'
  })
  const [selectedIndex, setSelectedIndex] = useState(0) // Will be set from Embla after init
  const [markup, setMarkup] = useState(2.5) // Using markup multiplier (2.5x = 60% margin)
  const [isSliderChanging, setIsSliderChanging] = useState(false)

  // Ensure carousel starts and stays at index 1 (popular package)
  useEffect(() => {
    if (!emblaApi) return
    
    const ensurePopularPackage = () => {
      emblaApi.scrollTo(1, true) // true = jump immediately without animation
      setSelectedIndex(1)
    }
    
    // Set on initialization and re-initialization
    emblaApi.on('init', ensurePopularPackage)
    emblaApi.on('reInit', ensurePopularPackage)
    
    // Also set it immediately if already initialized
    if (typeof emblaApi.selectedScrollSnap === 'function') {
      ensurePopularPackage()
    }
    
    return () => {
      emblaApi.off('init', ensurePopularPackage)
      emblaApi.off('reInit', ensurePopularPackage)
    }
  }, [emblaApi])

  // Handle carousel selection changes
  useEffect(() => {
    if (!emblaApi) return

    const onSelect = () => {
      setSelectedIndex(emblaApi.selectedScrollSnap())
    }

    emblaApi.on('select', onSelect)
    
    return () => {
      emblaApi.off('select', onSelect)
    }
  }, [emblaApi])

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

  // Check order status on mount
  useEffect(() => {
    const checkOrderStatus = async () => {
      // Check for debug variant first
      if (process.env.NODE_ENV === 'development' && formData.debugVariant) {
        console.log('[v0] Slide56: Debug variant detected:', formData.debugVariant)
        
        if (formData.debugVariant === 'with-order') {
          setHasValidOrder(true)
          setOrderDetails({
            orderNumber: '#DEBUG-1234',
            orderId: 'debug-order-id',
            createdAt: new Date().toISOString(),
            total: '399.00',
            currency: 'EUR'
          })
          setIsCheckingOrder(false)
          return
        } else if (formData.debugVariant === 'without-order') {
          setHasValidOrder(false)
          setOrderDetails(null)
          setIsCheckingOrder(false)
          return
        }
      }

      // Normal order check flow
      setIsCheckingOrder(true)
      
      try {
        const response = await fetch('/api/check-order-status')
        if (response.ok) {
          const data = await response.json()
          setHasValidOrder(data.hasValidOrder)
          setOrderDetails(data.orderDetails)
          console.log('[v0] Slide56: Order status:', data)
        } else {
          console.error('[v0] Slide56: Failed to check order status')
          setHasValidOrder(false)
        }
      } catch (error) {
        console.error('[v0] Slide56: Error checking order status:', error)
        setHasValidOrder(false)
      } finally {
        setIsCheckingOrder(false)
      }
    }

    checkOrderStatus()
  }, [formData.debugVariant])

  // Submit questionnaire data automatically on component mount
  useEffect(() => {
    const submitQuestionnaireData = async () => {
      if (hasSubmittedData || isCheckingOrder || hasValidOrder === null) return // Wait for order check
      
      setIsSubmittingData(true)
      setSubmissionError(null)
      
      try {
        console.log('[v0] Slide56: Auto-submitting questionnaire data to database...')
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
    
    submitQuestionnaireData()
  }, [submitForm, hasSubmittedData, isCheckingOrder, hasValidOrder])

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

    // Fire confetti only for users with valid orders
    if (hasValidOrder) {
      const timer = setTimeout(() => {
        fire()
      }, 500) // Small delay for better effect
      
      return () => clearTimeout(timer)
    }
  }, [hasSubmittedData, hasValidOrder, updateFormData, fire])

  // Auto-redirect countdown (120 seconds)
  useEffect(() => {
    if (!hasSubmittedData || isCheckingOrder || hasValidOrder === null) return
    
    const countdownTimer = setInterval(() => {
      setRedirectCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(countdownTimer)
          handleAutoRedirect()
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(countdownTimer)
  }, [hasSubmittedData, isCheckingOrder, hasValidOrder])

  const handleAutoRedirect = () => {
    setIsRedirecting(true)
    // Navigate to client dashboard with full page reload to ensure cookie is properly set
    window.location.href = '/dashboard'
  }

  const handleContinue = () => {
    if (isSubmittingData) {
      console.log('[v0] Slide56: Still submitting data, please wait...')
      return
    }

    if (submissionError) {
      console.log('[v0] Slide56: Cannot continue - submission error present.')
      return
    }
    
    if (!hasSubmittedData) {
      console.log('[v0] Slide56: Cannot continue - questionnaire data not yet saved')
      return
    }
    
    handleAutoRedirect()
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

  const handleSelectPackage = (packageId: string) => {
    // Navigate to Shopify with specific package
    window.location.href = `https://salonid.com/shop?package=${packageId}`
  }

  const handleCustomPackage = () => {
    // Navigate to Shopify for custom selection
    window.location.href = 'https://salonid.com/shop'
  }

  // Auto-rotate steps
  useEffect(() => {
    if (isPaused || !hasValidOrder) return

    const interval = setInterval(() => {
      setCurrentStep((prev) => (prev + 1) % timelineSteps.length)
    }, 3000) // Change step every 3 seconds

    return () => clearInterval(interval)
  }, [isPaused, hasValidOrder])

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

  const currentStepData = timelineSteps[currentStep]
  const Icon = currentStepData.icon

  // Show loading state while checking order
  if (isCheckingOrder) {
    return (
      <SlideContainer width="wide">
        <section className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-0">
          <div className="text-center py-20">
            <div className="w-16 h-16 mx-auto mb-4 bg-gray-200 rounded-full flex items-center justify-center animate-pulse">
              <Clock className="w-8 h-8 text-gray-400" />
            </div>
            <h2 className="text-xl font-semibold text-gray-700">Order status controleren...</h2>
          </div>
        </section>
      </SlideContainer>
    )
  }

  // Show different content based on order status
  if (hasValidOrder) {
    // Customer HAS a valid order - Show success with green theme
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
          {/* Success Header - Green theme */}
          <div className="text-center mb-8 sm:mb-10 lg:mb-12">
            <div className="w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24 mx-auto mb-4 sm:mb-6 bg-green-600 rounded-full flex items-center justify-center animate-pulse-soft">
              <CheckCircle className="w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14 text-white" strokeWidth={2} />
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-3 sm:mb-4">
              Wij gaan voor je aan de slag!
            </h1>
            
            <p className="text-green-600 font-semibold text-lg sm:text-xl lg:text-2xl px-4 sm:px-0 mb-2">
              ✓ Bestelling ontvangen
            </p>

            {orderDetails && (
              <p className="text-gray-600 text-sm sm:text-base">
                Order {orderDetails.orderNumber} - {orderDetails.currency} {orderDetails.total}
              </p>
            )}
          </div>

          {/* Success Information - Green accents */}
          <div className="bg-green-50 border-2 border-green-200 rounded-lg p-4 sm:p-6 lg:p-8 mb-6 sm:mb-8">
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 rounded-full bg-green-600 flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-white" strokeWidth={2} />
                </div>
              </div>
              <div className="space-y-3 sm:space-y-4">
                <p className="text-base sm:text-lg text-gray-800 font-semibold">
                  Bedankt voor je bestelling! We zijn direct begonnen met je ontwerp.
                </p>
                
                <p className="text-sm sm:text-base text-gray-700 leading-relaxed">
                  Je ontwerp wordt binnen 2-3 werkdagen klaargemaakt door onze designer. Zodra het klaar is, nemen we contact met je op voor goedkeuring.
                </p>
                
                <div className="bg-white rounded-lg p-3 border border-green-200">
                  <p className="text-xs sm:text-sm text-gray-600">
                    💡 <strong>Tip:</strong> Je wordt over {redirectCountdown} seconden automatisch doorgestuurd naar je dashboard waar je de voortgang kunt volgen.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Automated Timeline Slider - Green theme */}
          <div className="mb-6 sm:mb-8 lg:mb-10">
            <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-4 sm:mb-6">Wat gebeurt er nu?</h3>
            
            {/* Slider Container */}
            <div className="bg-white rounded-lg border-2 border-green-200 shadow-sm p-4 sm:p-6 lg:p-8">
              {/* Progress Dots */}
              <div className="flex justify-center gap-2 mb-4 sm:mb-6">
                {timelineSteps.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => goToStep(index)}
                    className={`w-2 h-2 rounded-full transition-all duration-300 ${
                      index === currentStep 
                        ? 'w-6 sm:w-8 bg-green-600' 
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
                        <div className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 rounded-full bg-green-600 flex items-center justify-center">
                          <span className="text-white font-bold text-sm sm:text-base lg:text-lg">{currentStepData.number}</span>
                        </div>
                        <div className="w-7 h-7 sm:w-9 sm:h-9 lg:w-10 lg:h-10 rounded-full bg-green-100 flex items-center justify-center">
                          <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 lg:w-5 lg:h-5 text-green-700" />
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
                  className="h-full bg-green-600 transition-all duration-300"
                  style={{ width: `${((currentStep + 1) / timelineSteps.length) * 100}%` }}
                />
              </div>
            </div>
          </div>

          {/* Dashboard Button - Green theme */}
          <div className="flex flex-col items-center gap-4 mb-6">
            <Button
              onClick={handleContinue}
              disabled={!hasSubmittedData || isSubmittingData || isRedirecting}
              className={`
                px-8 sm:px-12 py-4 sm:py-5 
                bg-green-600 text-white 
                hover:bg-green-700 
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
              ) : (
                <>
                  Ga naar Dashboard
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </Button>
            
            <p className="text-sm text-gray-600">
              Automatisch doorsturen in <span className="font-bold text-green-600">{redirectCountdown}</span> seconden
            </p>
          </div>
        </section>
      </SlideContainer>
    )
  }

  const scrollTo = (index: number) => {
    if (emblaApi) {
      emblaApi.scrollTo(index)
    }
  }

  const calculateProfit = (basePrice: number) => {
    // Markup calculation: selling price = basePrice × markup
    // Profit = selling price - basePrice = basePrice × (markup - 1)
    return basePrice * (markup - 1)
  }
  
  // Convert markup to margin percentage for display
  const getMarginPercentage = () => {
    const margin = ((markup - 1) / markup) * 100
    return Math.round(margin)
  }

  const getBorderColorClass = () => {
    const marginPercent = getMarginPercentage()
    if (marginPercent < 30) return 'border-gray-300'
    if (marginPercent <= 45) return 'border-green-400'
    return 'border-green-500 shadow-green-200'
  }

  const getProfitIntensityClass = () => {
    const marginPercent = getMarginPercentage()
    if (marginPercent < 30) return 'bg-gradient-to-br from-gray-50 to-gray-100 text-gray-700'
    if (marginPercent <= 45) return 'bg-gradient-to-br from-green-50 to-green-100 text-green-700'
    return 'bg-gradient-to-br from-green-100 to-green-200 text-green-800'
  }

  const handleMarginChange = (value: string) => {
    setIsSliderChanging(true)
    // Convert markup value to percentage for slider range (2.0-3.0 range)
    const markupValue = parseFloat(value)
    setMarkup(markupValue)
    setTimeout(() => setIsSliderChanging(false), 300)
  }

  const setPresetMargin = (value: number) => {
    setIsSliderChanging(true)
    setMarkup(value)
    setTimeout(() => setIsSliderChanging(false), 300)
  }

  // Customer has NO valid order - Show warning with package selection
  return (
    <SlideContainer width="wide">
      <section className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-0">
        {/* Warning Header - Orange/Red theme */}
        <div className="text-center mb-8 sm:mb-10 lg:mb-12">
          <div className="w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24 mx-auto mb-4 sm:mb-6 bg-orange-500 rounded-full flex items-center justify-center animate-pulse">
            <AlertCircle className="w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14 text-white" strokeWidth={2} />
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-3 sm:mb-4">
            Je design is klaar!
          </h1>
          
          <p className="text-orange-600 font-semibold text-lg sm:text-xl lg:text-2xl px-4 sm:px-0 mb-2">
            ⚠️ Nog geen bestelling geplaatst
          </p>

          <p className="text-gray-600 text-sm sm:text-base lg:text-lg px-4 sm:px-0">
            Kies een pakket om je custom productlijn te bestellen
          </p>
        </div>

        {/* Warning Information - Orange accents */}
        <div className="bg-orange-50 border-2 border-orange-200 rounded-lg p-4 sm:p-6 lg:p-8 mb-8">
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 rounded-full bg-orange-500 flex items-center justify-center">
                <ShoppingCart className="w-5 h-5 text-white" strokeWidth={2} />
              </div>
            </div>
            <div className="space-y-3">
              <p className="text-base sm:text-lg text-gray-800 font-semibold">
                Je ontwerp is opgeslagen, maar we wachten op je bestelling om te starten
              </p>
              
              <p className="text-sm sm:text-base text-gray-700 leading-relaxed">
                Zodra je een pakket hebt gekozen en besteld, gaan we direct aan de slag met je custom productlijn. Kies hieronder het pakket dat het beste bij je past.
              </p>
            </div>
          </div>
        </div>

        {/* Package Carousel Section */}
        <div className="mb-8">
          <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-6 text-center">
            Kies je pakket
          </h3>
          
          {/* Carousel Container */}
          <div className="relative bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-4 sm:p-6 lg:p-8 mb-8">
            {/* Desktop Arrow Navigation */}
            <button
              onClick={() => scrollTo(selectedIndex - 1)}
              className="hidden lg:flex absolute left-4 top-1/2 -translate-y-1/2 z-10 w-12 h-12 items-center justify-center rounded-full bg-white shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50"
              disabled={selectedIndex === 0}
            >
              <ChevronLeft className="w-6 h-6 text-gray-700" />
            </button>
            <button
              onClick={() => scrollTo(selectedIndex + 1)}
              className="hidden lg:flex absolute right-4 top-1/2 -translate-y-1/2 z-10 w-12 h-12 items-center justify-center rounded-full bg-white shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50"
              disabled={selectedIndex === packages.length - 1}
            >
              <ChevronRight className="w-6 h-6 text-gray-700" />
            </button>

            {/* Embla Carousel with Peek */}
            <div className="overflow-hidden px-4 sm:px-6 lg:px-0" ref={emblaRef}>
              <div className="flex gap-4 sm:gap-6 -mx-4 sm:-mx-6 lg:mx-0">
                {packages.map((pkg, index) => {
                  const profit = calculateProfit(pkg.basePrice)
                  const isPopular = pkg.popular
                  const isSelected = selectedIndex === index
                  
                  return (
                    <div
                      key={pkg.id}
                      className="flex-[0_0_calc(100%-2rem)] sm:flex-[0_0_calc(50%-2rem)] lg:flex-[0_0_33.333%] min-w-0"
                    >
                      <div
                        className={`
                          relative h-[500px] rounded-xl border-2 bg-white
                          transition-all duration-300 p-6 flex flex-col
                          ${isPopular ? 'scale-105 shadow-2xl' : 'shadow-xl hover:shadow-2xl'}
                          ${isSelected ? getBorderColorClass() : 'border-gray-200'}
                          ${isPopular && isSliderChanging ? 'animate-pulse-soft' : ''}
                        `}
                      >
                        {/* Popular Badge */}
                        {isPopular && (
                          <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                            <span className="bg-orange-500 text-white px-4 py-1 rounded-full text-sm font-semibold uppercase tracking-wider">
                              Populair
                            </span>
                          </div>
                        )}

                        {/* Package Header */}
                        <div className="text-center mb-6">
                          <h4 className="text-2xl font-bold text-gray-900 mb-2">{pkg.name}</h4>
                          <p className="text-gray-600">{pkg.tagline}</p>
                          <div className="mt-4">
                            <p className="text-sm text-gray-500">Vanaf</p>
                            <p className="text-3xl font-bold text-gray-900">€{pkg.basePrice.toFixed(2)}</p>
                          </div>
                        </div>

                        {/* Features List */}
                        <ul className="space-y-3 mb-6 flex-grow">
                          {pkg.features.map((feature, idx) => (
                            <li key={idx} className="flex items-start text-sm text-gray-700">
                              <CheckCircle className="w-5 h-5 text-green-500 mr-2 flex-shrink-0 mt-0.5" />
                              <span>{feature}</span>
                            </li>
                          ))}
                        </ul>

                        {/* Enhanced Animated Profit Display */}
                        <ProfitCard basePrice={pkg.basePrice} isCenter={isSelected} markup={markup} />

                        {/* CTA Button */}
                        <Button
                          onClick={() => handleSelectPackage(pkg.id)}
                          className={`
                            w-full py-3 rounded-lg font-semibold transition-all duration-200
                            ${isPopular
                              ? 'bg-orange-500 text-white hover:bg-orange-600 shadow-lg'
                              : 'bg-gray-900 text-white hover:bg-gray-800'
                            }
                          `}
                        >
                          Kies dit pakket
                        </Button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Dot Navigation */}
            <div className="flex justify-center gap-2 mt-6">
              {packages.map((_, index) => (
                <button
                  key={index}
                  onClick={() => scrollTo(index)}
                  className={`
                    h-2 rounded-full transition-all duration-300
                    ${index === selectedIndex
                      ? 'w-8 bg-orange-500'
                      : 'w-2 bg-gray-300 hover:bg-gray-400'
                    }
                  `}
                  aria-label={`Go to package ${index + 1}`}
                />
              ))}
            </div>
          </div>

          {/* Margin Calculator Slider */}
          <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
            <div className="mb-4">
              <div className="flex justify-between items-center mb-2">
                <h4 className="text-lg font-semibold text-gray-900">Marge Calculator</h4>
                <span className="text-2xl font-bold text-gray-900">{markup.toFixed(1)}×</span>
              </div>
              <p className="text-sm text-gray-600">Bereken je winst met verschillende margepercentages</p>
            </div>

            {/* Slider */}
            <div className="relative mb-6">
              <input
                type="range"
                min="2.0"
                max="3.0"
                step="0.1"
                value={markup}
                onChange={(e) => handleMarginChange(e.target.value)}
                className="w-full h-4 bg-gray-200 rounded-full outline-none appearance-none cursor-pointer slider-thumb"
                style={{
                  background: `linear-gradient(to right, #10b981 0%, #10b981 ${((markup - 2.0) / 1.0) * 100}%, #e5e7eb ${((markup - 2.0) / 1.0) * 100}%, #e5e7eb 100%)`
                }}
              />
              <style jsx>{`
                .slider-thumb::-webkit-slider-thumb {
                  appearance: none;
                  width: 24px;
                  height: 24px;
                  background: white;
                  border: 3px solid #10b981;
                  border-radius: 50%;
                  cursor: pointer;
                  box-shadow: 0 2px 8px rgba(0,0,0,0.15);
                  transition: all 0.2s;
                }
                .slider-thumb::-webkit-slider-thumb:hover {
                  transform: scale(1.1);
                  box-shadow: 0 2px 12px rgba(0,0,0,0.25);
                }
                .slider-thumb::-moz-range-thumb {
                  width: 24px;
                  height: 24px;
                  background: white;
                  border: 3px solid #10b981;
                  border-radius: 50%;
                  cursor: pointer;
                  box-shadow: 0 2px 8px rgba(0,0,0,0.15);
                  transition: all 0.2s;
                }
                .slider-thumb::-moz-range-thumb:hover {
                  transform: scale(1.1);
                  box-shadow: 0 2px 12px rgba(0,0,0,0.25);
                }
              `}</style>
              <div className="flex justify-between text-xs text-gray-500 mt-2">
                <span>20%</span>
                <span>60%</span>
              </div>
            </div>

            {/* Preset Buttons */}
            <div className="flex gap-2 justify-center">
              <button
                onClick={() => setPresetMargin(2.2)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  Math.abs(markup - 2.2) < 0.05
                    ? 'bg-green-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Minimaal (2.2×)
              </button>
              <button
                onClick={() => setPresetMargin(2.5)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  Math.abs(markup - 2.5) < 0.05
                    ? 'bg-green-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Gezond (2.5×)
              </button>
              <button
                onClick={() => setPresetMargin(2.8)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  Math.abs(markup - 2.8) < 0.05
                    ? 'bg-green-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Premium (2.8×)
              </button>
            </div>
          </div>
          
          {/* Custom Package Option */}
          <div className="text-center">
            <button
              onClick={handleCustomPackage}
              className="inline-flex items-center gap-2 text-gray-700 hover:text-gray-900 font-medium transition-colors duration-200"
            >
              <span>Of stel zelf je pakket samen</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Dashboard Access - Still available but less prominent */}
        <div className="bg-gray-50 rounded-lg border border-gray-200 p-4 sm:p-6 text-center">
          <p className="text-sm text-gray-600 mb-3">
            Je design is opgeslagen. Je wordt over <span className="font-bold">{redirectCountdown}</span> seconden doorgestuurd naar je dashboard.
          </p>
          
          <Button
            onClick={handleContinue}
            disabled={!hasSubmittedData || isSubmittingData || isRedirecting}
            variant="outline"
            className="text-sm"
          >
            {isRedirecting ? 'Doorsturen...' : 'Direct naar dashboard'}
          </Button>
        </div>

        {/* Submission Error Handling */}
        {submissionError && (
          <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center gap-2 text-red-800 text-sm font-medium mb-2">
              <XCircle className="w-4 h-4" />
              <span>Er is een fout opgetreden</span>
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
      </section>
    </SlideContainer>
  )
}