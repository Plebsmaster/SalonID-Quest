"use client"

import { useEffect, useState, useCallback, useRef, useMemo } from "react"
import { SlideContainer } from "@/components/ui/slide-container"
import { CheckCircle, Clock, Phone, Package as PackageIcon, Send, ChevronLeft, ChevronRight, ArrowRight, AlertCircle, ShoppingCart, XCircle, Check, Milk } from "lucide-react"
import ReactCanvasConfetti from "react-canvas-confetti"
import type { StepProps } from "@/lib/form/steps"
import { Button } from "@/components/ui/button"
import { useWizard } from "@/lib/form/wizard-context"
import { useRouter } from "next/navigation"

// Custom hook for animated counter with enhanced effect
const useAnimatedCounter = (value: number, duration = 1200) => {
  const [displayValue, setDisplayValue] = useState(value)
  const previousValue = useRef(value)
  const animationRef = useRef<number | null>(null)

  useEffect(() => {
    const startValue = previousValue.current
    const endValue = value
    const startTime = Date.now()

    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current)
    }

    const updateCounter = () => {
      const now = Date.now()
      const progress = Math.min((now - startTime) / duration, 1)

      let easeValue
      if (progress < 0.8) {
        easeValue = Math.pow(progress / 0.8, 2) * 0.9
      } else {
        const finalProgress = (progress - 0.8) / 0.2
        easeValue = 0.9 + (0.1 * (1 - Math.pow(1 - finalProgress, 3)))
      }

      const current = startValue + (endValue - startValue) * easeValue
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
    icon: PackageIcon,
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

// Package options with updated URLs
const packages = [
  {
    id: 'styling',
    name: 'Styling Pakket',
    tagline: 'Complete styling voorraad',
    basePrice: 425.00,
    boxes: 4,
    products: 48,
    url: 'https://salonid.com/shop?package=styling',
    highlights: [
      'Een complete styling voorraad',
      '8x Volume Mousse 300ml',
      '8x Hairspray & 8x Dry Shampoo',
      '6x Texture Paste & 6x Fiber Paste',
      '6x Control Cream & 6x Volume Gel'
    ],
    popular: false
  },
  {
    id: 'retail',
    name: 'Retail Pakket',
    tagline: 'Perfect voor doorverkoop',
    basePrice: 575.00,
    boxes: 5,
    products: 60,
    url: 'https://salonid.com/shop?package=retail',
    highlights: [
      'Complete collectie voor je winkelschap',
      'Color, Repair, Curly & No Yellow',
      '12x Shampoos van deze series',
      '12x Conditioners van deze series',
      '12x Haarmaskers van deze series',
      'Complete stylinglijn (sprays, pastes & gels)'
    ],
    popular: true
  },
  {
    id: 'complete',
    name: 'Compleet Pakket',
    tagline: 'Salon & retail combinatie',
    basePrice: 995.00,
    boxes: 10,
    products: 80,
    url: 'https://salonid.com/shop?package=complete',
    highlights: [
      'Voor salongebruik én doorverkoop',
      '20x Salonliters (1000ml)',
      '60x Retailproducten',
      'Alle 5 haarseries inbegrepen',
      'Volledige stylinglijn voor verkoop',
      '10× GRATIS dispensers'
    ],
    popular: false,
    premium: true
  }
]

// Profit Card Component with new design
const ProfitCard = ({ basePrice, isCenter, markup }: { basePrice: number; isCenter: boolean; markup: number }) => {
  const profit = useMemo(() => basePrice * (markup - 1), [basePrice, markup])
  const animatedProfit = useAnimatedCounter(profit)

  const colorIntensity = useMemo(() => {
    if (markup < 2.3) return "from-emerald-500 via-green-600 to-emerald-700"
    if (markup < 2.6) return "from-emerald-600 via-green-700 to-emerald-800"
    return "from-emerald-700 via-green-800 to-emerald-900"
  }, [markup])

  const glowEffect = useMemo(() => {
    if (markup < 2.3) return "shadow-lg shadow-emerald-500/30"
    if (markup < 2.6) return "shadow-xl shadow-emerald-600/40"
    return "shadow-2xl shadow-emerald-700/50"
  }, [markup])

  const wholePart = Math.floor(animatedProfit)
  const decimalPart = Math.floor((animatedProfit % 1) * 100)

  return (
    <div className={`
      relative overflow-hidden rounded-xl p-4
      bg-gradient-to-br ${colorIntensity}
      ${glowEffect}
      ${isCenter ? 'scale-105' : ''}
      transition-all duration-500 ease-out
      border border-emerald-400/20
      hover:shadow-3xl hover:scale-[1.02] hover:border-emerald-300/40
    `}>
      <div className="absolute inset-0 opacity-25">
        <div className="absolute -right-6 -top-6 w-24 h-24 bg-white rounded-full blur-2xl animate-pulse" />
        <div className="absolute -left-6 -bottom-6 w-24 h-24 bg-white rounded-full blur-2xl animate-pulse" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-gradient-to-r from-emerald-300/20 to-green-300/20 rounded-full blur-3xl" />
      </div>

      {markup >= 2.6 && (
        <div className="absolute inset-0 bg-gradient-to-t from-transparent via-emerald-400/15 to-transparent" />
      )}

      <div className="relative flex items-center justify-between">
        <div className="flex flex-col">
          <span className="text-white/95 text-sm font-bold uppercase tracking-wider drop-shadow-sm transform-gpu">
            Je Winst
          </span>
          <span className="text-white/80 text-xs font-medium transform-gpu">
            {markup.toFixed(1)}× markup
          </span>
        </div>
        <div className="flex items-baseline">
          <span className="text-3xl font-black text-white mr-1 drop-shadow-sm transform-gpu">€</span>
          <span className="text-3xl font-black text-white tracking-tight drop-shadow-sm transform-gpu">
            {wholePart.toLocaleString('nl-NL')}
          </span>
          <span className="text-xl font-bold text-white/95 drop-shadow-sm transform-gpu">
            ,{decimalPart.toString().padStart(2, '0')}
          </span>
        </div>
      </div>

      <div className="mt-2 flex justify-center">
        <div className="w-3/4 h-1 bg-white/20 rounded-full overflow-hidden">
          <div 
            className="h-full bg-white/60 rounded-full transition-all duration-1000 ease-out"
            style={{ width: `${Math.min(((markup - 2.0) / 1.0) * 100, 100)}%` }}
          />
        </div>
      </div>
    </div>
  )
}

const useCardTransforms = (selectedIndex: number, packagesLength: number) => {
  return useMemo(() => {
    return (index: number) => {
      let position = index - selectedIndex
      if (position > 1) position -= packagesLength
      if (position < -1) position += packagesLength

      if (position === 0) return {
        transform: 'translateX(-50%) translateZ(150px) scale(1.05)',
        opacity: 1,
        zIndex: 30,
        pointerEvents: 'auto' as const
      }
      if (position === -1) return {
        transform: 'translateX(-170%) translateZ(-100px) scale(0.85)',
        opacity: 0.7,
        zIndex: 20,
        pointerEvents: 'none' as const
      }
      if (position === 1) return {
        transform: 'translateX(70%) translateZ(-100px) scale(0.85)',
        opacity: 0.7,
        zIndex: 20,
        pointerEvents: 'none' as const
      }
      return {
        transform: 'translateX(-50%) translateZ(-300px) scale(0.5)',
        opacity: 0,
        zIndex: 10,
        pointerEvents: 'none' as const
      }
    }
  }, [selectedIndex, packagesLength])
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
  const [redirectCountdown, setRedirectCountdown] = useState(12)
  const refAnimationInstance = useRef<any>(null)
  const { submitForm } = useWizard()
  const router = useRouter()

  // Carousel state
  const [selectedIndex, setSelectedIndex] = useState(1) // Start at popular package (Retail)
  const [markup, setMarkup] = useState(2.5) // Using markup multiplier

  // Format currency
  const formatCurrency = useCallback((amount: number) => {
    return new Intl.NumberFormat('nl-NL', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount)
  }, [])

  // Make confetti shot
  const makeShot = useCallback((particleRatio: number, opts: any) => {
    refAnimationInstance.current &&
      refAnimationInstance.current({
        ...opts,
        origin: { y: 0.7 },
        particleCount: Math.floor(200 * particleRatio)
      })
  }, [])

  // Fire confetti with multiple shots
  const fire = useCallback(() => {
    makeShot(0.25, { spread: 60, startVelocity: 55, origin: { x: 0.1, y: 0.4 } })
    makeShot(0.2, { spread: 80, startVelocity: 50, origin: { x: 0.3, y: 0.5 } })
    makeShot(0.35, { spread: 120, decay: 0.91, scalar: 0.8, origin: { x: 0.5, y: 0.6 } })
    makeShot(0.2, { spread: 80, startVelocity: 50, origin: { x: 0.7, y: 0.5 } })
    makeShot(0.25, { spread: 60, startVelocity: 55, origin: { x: 0.9, y: 0.4 } })
    makeShot(0.3, { spread: 180, startVelocity: 70, decay: 0.88, scalar: 1.0, origin: { x: 0.5, y: 0.2 } })
    makeShot(0.15, { spread: 45, startVelocity: 35, decay: 0.94, scalar: 1.2, origin: { x: 0.2, y: 0.7 } })
    makeShot(0.15, { spread: 45, startVelocity: 35, decay: 0.94, scalar: 1.2, origin: { x: 0.8, y: 0.7 } })
  }, [makeShot])

  // Check order status on mount
  useEffect(() => {
    const checkOrderStatus = async () => {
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

  // Submit questionnaire data automatically
  useEffect(() => {
    const submitQuestionnaireData = async () => {
      if (hasSubmittedData || isCheckingOrder || hasValidOrder === null) return

      setIsSubmittingData(true)
      setSubmissionError(null)

      try {
        console.log('[v0] Slide56: Auto-submitting questionnaire data...')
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
    if (!hasSubmittedData) return

    const ts = new Date().toISOString()

    updateFormData({
      processCompleted: true,
      processCompletedAt: ts,
    })

    try {
      localStorage.setItem("salonid:processCompleted", "true")
      localStorage.setItem("salonid:dateISO", ts)
    } catch {}

    if (hasValidOrder) {
      const timer = setTimeout(() => {
        fire()
      }, 500)

      return () => clearTimeout(timer)
    }
  }, [hasSubmittedData, hasValidOrder, updateFormData, fire])

  // Auto-redirect countdown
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

  const handleSelectPackage = useCallback((packageUrl: string) => {
    window.location.href = packageUrl
  }, [])

  // Auto-rotate timeline steps
  useEffect(() => {
    if (isPaused || !hasValidOrder) return

    const interval = setInterval(() => {
      setCurrentStep((prev) => (prev + 1) % timelineSteps.length)
    }, 3000)

    return () => clearInterval(interval)
  }, [isPaused, hasValidOrder])

  const goToStep = (index: number) => {
    setCurrentStep(index)
    setIsPaused(true)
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

  // Carousel navigation
  const nextSlide = useCallback(() => {
    setSelectedIndex((prev) => (prev + 1) % packages.length)
  }, [])

  const prevSlide = useCallback(() => {
    setSelectedIndex((prev) => (prev - 1 + packages.length) % packages.length)
  }, [])

  const goToSlide = useCallback((index: number) => {
    setSelectedIndex(index)
  }, [])

  const getCardTransform = useCardTransforms(selectedIndex, packages.length)

  const handleCardClick = useCallback((index: number, packageUrl: string) => {
    if (index === selectedIndex) {
      handleSelectPackage(packageUrl)
    } else {
      setSelectedIndex(index)
    }
  }, [selectedIndex, handleSelectPackage])

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') {
        prevSlide()
      } else if (event.key === 'ArrowRight') {
        nextSlide()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [nextSlide, prevSlide])

  // Show loading state
  if (isCheckingOrder) {
    return (
      <SlideContainer>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Bestellingsstatus controleren...</p>
          </div>
        </div>
      </SlideContainer>
    )
  }

  // Customer HAS a valid order - Success page
  if (hasValidOrder) {
    return (
      <SlideContainer width="wide">
        {/* Confetti Canvas */}
        <ReactCanvasConfetti
          refConfetti={(instance) => {
            refAnimationInstance.current = instance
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
          {/* Success Header */}
          <div className="text-center mb-8 sm:mb-10 lg:mb-12">
            <div className="w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24 mx-auto mb-4 sm:mb-6 bg-green-600 rounded-full flex items-center justify-center animate-pulse-soft">
              <CheckCircle className="w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14 text-white" strokeWidth={2} />
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground mb-3 sm:mb-4">
              Wij gaan voor je aan de slag!
            </h1>

            <p className="text-green-600 font-semibold text-lg sm:text-xl lg:text-2xl px-4 sm:px-0 mb-2">
              ✓ Bestelling ontvangen
            </p>

            {orderDetails && (
              <p className="text-muted-foreground text-sm sm:text-base">
                Order {orderDetails.orderNumber} - {orderDetails.currency} {orderDetails.total}
              </p>
            )}
          </div>

          {/* Success Information */}
          <div className="bg-green-50 dark:bg-green-950/30 border-2 border-green-200 dark:border-green-800 rounded-lg p-4 sm:p-6 lg:p-8 mb-6 sm:mb-8">
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 rounded-full bg-green-600 flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-white" strokeWidth={2} />
                </div>
              </div>
              <div className="space-y-3 sm:space-y-4">
                <p className="text-base sm:text-lg text-foreground font-semibold">
                  Bedankt voor je bestelling! We zijn direct begonnen met je ontwerp.
                </p>

                <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                  Je ontwerp wordt binnen 2-3 werkdagen klaargemaakt door onze designer. Zodra het klaar is, nemen we contact met je op voor goedkeuring.
                </p>

                <div className="bg-card rounded-lg p-3 border border-green-200 dark:border-green-800">
                  <p className="text-xs sm:text-sm text-muted-foreground">
                    💡 <strong>Tip:</strong> Je wordt over {redirectCountdown} seconden automatisch doorgestuurd naar je dashboard waar je de voortgang kunt volgen.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Timeline Slider */}
          <div className="mb-6 sm:mb-8 lg:mb-10">
            <h3 className="text-base sm:text-lg font-semibold text-foreground mb-4 sm:mb-6">Wat gebeurt er nu?</h3>

            <div className="bg-card rounded-lg border-2 border-green-200 dark:border-green-800 shadow-sm p-4 sm:p-6 lg:p-8">
              <div className="flex justify-center gap-2 mb-4 sm:mb-6">
                {timelineSteps.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => goToStep(index)}
                    className={`w-2 h-2 rounded-full transition-all duration-300 ${
                      index === currentStep 
                        ? 'w-6 sm:w-8 bg-green-600' 
                        : 'bg-muted hover:bg-muted-foreground/50'
                    }`}
                    aria-label={`Go to step ${index + 1}`}
                  />
                ))}
              </div>

              <div className="relative h-28 sm:h-32 overflow-hidden">
                <div className="flex items-center justify-between absolute inset-0">
                  <button
                    onClick={prevStep}
                    className="p-1 sm:p-1.5 lg:p-2 rounded-full bg-muted hover:bg-muted/80 transition-colors duration-200 z-10"
                    aria-label="Previous step"
                  >
                    <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5 text-foreground" />
                  </button>

                  <div className="flex-1 px-2 sm:px-4 lg:px-8">
                    <div key={currentStep} className="animate-fadeIn text-center">
                      <div className="flex justify-center items-center gap-2 sm:gap-3 lg:gap-4 mb-2 sm:mb-3 lg:mb-4">
                        <div className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 rounded-full bg-green-600 flex items-center justify-center">
                          <span className="text-white font-bold text-sm sm:text-base lg:text-lg">{currentStepData.number}</span>
                        </div>
                        <div className="w-7 h-7 sm:w-9 sm:h-9 lg:w-10 lg:h-10 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                          <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 lg:w-5 lg:h-5 text-green-700 dark:text-green-400" />
                        </div>
                      </div>

                      <h4 className="font-semibold text-foreground text-sm sm:text-base lg:text-lg mb-1 sm:mb-2">
                        {currentStepData.title}
                      </h4>
                      <p className="text-muted-foreground text-xs sm:text-sm lg:text-base px-2 sm:px-0">
                        {currentStepData.description}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={nextStep}
                    className="p-1 sm:p-1.5 lg:p-2 rounded-full bg-muted hover:bg-muted/80 transition-colors duration-200 z-10"
                    aria-label="Next step"
                  >
                    <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-foreground" />
                  </button>
                </div>
              </div>

              <div className="mt-4 sm:mt-6 h-1 bg-muted rounded-full overflow-hidden">
                <div 
                  className="h-full bg-green-600 transition-all duration-300"
                  style={{ width: `${((currentStep + 1) / timelineSteps.length) * 100}%` }}
                />
              </div>
            </div>
          </div>

          {/* Dashboard Button */}
          <div className="flex flex-col items-center gap-4 mb-6">
            <Button
              onClick={handleContinue}
              disabled={!hasSubmittedData || isSubmittingData || isRedirecting}
              className="px-8 sm:px-12 py-4 sm:py-5 bg-green-600 text-white hover:bg-green-700 rounded-lg text-lg sm:text-xl font-semibold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-3 shadow-lg hover:shadow-xl"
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

            <p className="text-sm text-muted-foreground">
              Automatisch doorsturen in <span className="font-bold text-green-600">{redirectCountdown}</span> seconden
            </p>
          </div>
        </section>
      </SlideContainer>
    )
  }

  // Customer has NO valid order - Show package selection
  return (
    <SlideContainer width="wide">
      <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-0">
        {/* Warning Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto mb-4 bg-primary rounded-full flex items-center justify-center animate-pulse">
            <AlertCircle className="w-10 h-10 text-primary-foreground" strokeWidth={2} />
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-3">
            Je design is klaar!
          </h1>

          <p className="text-primary font-semibold text-lg mb-2">
            ⚠️ Nog geen bestelling geplaatst
          </p>

          <p className="text-muted-foreground text-sm">
            Kies een pakket of bestel een product zodat wij kunnen starten
          </p>
        </div>

        {/* Warning Information */}
        <div className="bg-violet-50 dark:bg-violet-950/30 border-2 border-violet-200 dark:border-violet-800 rounded-lg p-4 sm:p-6 mb-8">
          <div className="flex gap-3">
            <div className="flex-shrink-0">
              <ShoppingCart className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="text-base font-semibold text-foreground mb-2">
                Je ontwerp is opgeslagen, maar we wachten op je bestelling om te starten
              </p>
              <p className="text-sm text-muted-foreground">
                Zodra je een pakket of een product hebt besteld, gaan we direct aan de slag met jouw eigen merk.
              </p>
            </div>
          </div>
        </div>

        {/* 3D Carousel */}
        <div className="relative h-[650px] mt-24 mb-20" style={{ perspective: '1200px' }}
          role="region"
          aria-label="Pakket selectie carousel">
          {/* Navigation Buttons */}
          <button
            onClick={prevSlide}
            className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 z-40 bg-primary backdrop-blur rounded-full p-3 shadow-lg hover:shadow-xl hover:scale-110 transition-all focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
            aria-label="Vorig pakket"
          >
            <ChevronLeft className="w-6 h-6 text-primary-foreground" />
          </button>

          <button
            onClick={nextSlide}
            className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 z-40 bg-primary backdrop-blur rounded-full p-3 shadow-lg hover:shadow-xl hover:scale-110 transition-all focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
            aria-label="Volgend pakket"
          >
            <ChevronRight className="w-6 h-6 text-primary-foreground" />
          </button>

          {/* 3D Cards */}
          <div className="relative w-full h-full" style={{ transformStyle: 'preserve-3d' }}>
            {packages.map((pkg, index) => {
              const transforms = getCardTransform(index)
              const isCenter = index === selectedIndex

              return (
                <div
                  key={pkg.id}
                  className="absolute left-1/2 top-1/2 -translate-y-1/2 w-[360px] transition-all duration-700 ease-out"
                  style={{ ...transforms, transformStyle: 'preserve-3d', backfaceVisibility: 'hidden' }}
                  role="tabpanel"
                  aria-hidden={!isCenter}
                  tabIndex={isCenter ? 0 : -1}
                >
                  <div className="relative">
                    <div className={`
                      relative bg-card rounded-2xl border-2 p-6 min-h-[620px] flex flex-col cursor-pointer transform-gpu
                      ${isCenter 
                        ? 'border-primary ring-4 ring-primary/20 shadow-2xl' 
                        : 'shadow-xl border-border hover:shadow-2xl hover:border-muted-foreground/50'}
                      transition-all duration-500 ease-out group
                    `}
                    onClick={() => handleCardClick(index, pkg.url)}
                    >
                      {/* Popular Badge */}
                      {pkg.popular && (
                        <div className={`text-center mb-3 transition-all duration-300 transform-gpu 
                          ${isCenter ? 'opacity-100 scale-100' : 'opacity-60 scale-90'}`}>
                          <span className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground px-6 py-1.5 rounded-full text-sm font-bold shadow-lg whitespace-nowrap inline-block hover:shadow-xl hover:scale-105 transition-all duration-300 transform-gpu">
                            MEEST GEKOZEN
                          </span>
                        </div>
                      )}

                      {/* Premium Badge */}
                      {pkg.premium && (
                        <div className={`text-center mb-3 transition-all duration-300 transform-gpu 
                          ${isCenter ? 'opacity-100 scale-100' : 'opacity-60 scale-90'}`}>
                          <span className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-6 py-1.5 rounded-full text-sm font-bold shadow-lg whitespace-nowrap inline-block animate-pulse hover:shadow-xl hover:scale-105 transition-all duration-300 transform-gpu">
                            💎 MAXIMALE WINST
                          </span>
                        </div>
                      )}

                      {/* Title */}
                      <div className="text-center mb-4">
                        <h3 className="text-2xl font-bold text-card-foreground mb-1 transform-gpu">
                          {pkg.name}
                        </h3>
                        <p className="text-sm text-muted-foreground transform-gpu">
                          {pkg.tagline}
                        </p>
                      </div>

                      {/* Investment Price */}
                      <div className="text-center mb-4">
                        <p className="text-xs text-muted-foreground uppercase tracking-wide transform-gpu">
                          Je investering:
                        </p>
                        <p className="text-2xl font-bold text-card-foreground transform-gpu">
                          {formatCurrency(pkg.basePrice)}
                        </p>
                      </div>

                      {/* Content Section */}
                      <div className="flex-grow mb-6">
                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3 transform-gpu">
                          Inhoud:
                        </p>
                        <ul className="space-y-1">
                          {pkg.highlights.map((highlight, hidx) => (
                            <li key={hidx} className="flex items-start">
                              <Check className={`w-4 h-4 mr-2 flex-shrink-0 mt-0.5 transform-gpu 
                                ${highlight.includes('GRATIS') ? 'text-primary' : 'text-green-500'}`} 
                              />
                              <span className={`text-xs leading-tight transform-gpu 
                                ${highlight.includes('GRATIS') ? 'font-semibold text-card-foreground' : 'text-muted-foreground'}`}>
                                {highlight}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Statistics: Products & Boxes */}
                      <div className="flex justify-center gap-6 mb-4">
                        <div className="flex items-center gap-1.5">
                          <Milk className="w-4 h-4 text-muted-foreground transform-gpu" />
                          <div>
                            <p className="text-sm font-bold text-card-foreground transform-gpu">{pkg.products}</p>
                            <p className="text-xs text-muted-foreground transform-gpu">producten</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <PackageIcon className="w-4 h-4 text-muted-foreground transform-gpu" />
                          <div>
                            <p className="text-sm font-bold text-card-foreground transform-gpu">{pkg.boxes}</p>
                            <p className="text-xs text-muted-foreground transform-gpu">dozen</p>
                          </div>
                        </div>
                      </div>

                      {/* Simple text line */}
                      <p className="text-center text-sm text-muted-foreground mb-2 transform-gpu">
                        Inclusief design en registratie
                      </p>

                      {/* Profit Display */}
                      <ProfitCard basePrice={pkg.basePrice} isCenter={isCenter} markup={markup} />

                      {/* CTA Button */}
                      <button className={`
                        w-full font-bold py-3 rounded-lg transition-all duration-300 mt-8 focus:outline-none focus:ring-2 focus:ring-offset-2 relative overflow-hidden group/btn transform-gpu
                        ${isCenter 
                          ? 'bg-gradient-to-r from-primary to-primary/80 text-primary-foreground shadow-lg hover:shadow-2xl focus:ring-primary hover:scale-105 hover:-translate-y-1' 
                          : 'bg-gradient-to-r from-muted to-muted/80 text-muted-foreground hover:from-primary/10 hover:to-primary/5 hover:text-primary hover:border-primary/30 border border-transparent hover:scale-102'}
                      `}
                        disabled={false}
                        onClick={(e) => {
                          e.stopPropagation()
                          handleCardClick(index, pkg.url)
                        }}
                        aria-label={`${isCenter ? 'Kies' : 'Selecteer'} ${pkg.name}`}
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full group-hover/btn:translate-x-full transition-transform duration-1000 ease-out" />

                        <span className="relative z-10 transform-gpu">
                          {isCenter ? 'Kies dit pakket' : 'Selecteer pakket'}
                        </span>

                        {isCenter && (
                          <div className="absolute inset-0 bg-gradient-to-r from-primary to-primary/80 rounded-lg opacity-0 group-hover/btn:opacity-20 transition-opacity duration-300" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Dot Indicators */}
        <div className="flex justify-center gap-3 mb-8" role="tablist" aria-label="Pakket navigatie">
          {packages.map((pkg, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`
                rounded-full transition-all duration-300 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2
                ${index === selectedIndex 
                  ? 'w-10 h-3 bg-primary shadow-md' 
                  : 'w-3 h-3 bg-muted-foreground/30 hover:bg-muted-foreground/50'}
              `}
              aria-label={`Ga naar ${pkg.name}`}
              role="tab"
              aria-selected={index === selectedIndex}
            />
          ))}
        </div>

        {/* Margin Calculator Slider */}
        <div className="bg-muted/30 rounded-xl p-6 border border-border mb-6">
          <div className="max-w-2xl mx-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-card-foreground">
                Pas je prijsstelling aan
              </h3>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-green-600">
                  {markup.toFixed(1)}×
                </span>
                <span className="text-sm text-muted-foreground">inkoop</span>
              </div>
            </div>

            <div className="relative mb-4">
              <label htmlFor="markup-slider" className="sr-only">
                Markup multiplier: {markup.toFixed(1)} times purchase price
              </label>
              <input
                id="markup-slider"
                type="range"
                min="2.0"
                max="3.0"
                step="0.1"
                value={markup}
                onChange={(e) => setMarkup(Number(e.target.value))}
                className="w-full h-3 rounded-full appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 transition-all duration-200 ease-out slider-thumb"
                style={{
                  background: `linear-gradient(to right, 
                    #10b981 0%, 
                    #10b981 ${((markup - 2.0) / 1.0) * 100}%, 
                    var(--color-muted) ${((markup - 2.0) / 1.0) * 100}%, 
                    var(--color-muted) 100%)`
                }}
                aria-valuemin={2.0}
                aria-valuemax={3.0}
                aria-valuenow={markup}
                aria-valuetext={`${markup.toFixed(1)} times purchase price`}
              />

              <div className="flex justify-between mt-1">
                <span className="text-xs text-muted-foreground">2.0×</span>
                <span className="text-xs text-muted-foreground">2.5×</span>
                <span className="text-xs text-muted-foreground">3.0×</span>
              </div>
            </div>
          </div>
        </div>

        {/* Two CTA Buttons */}
        <div className="flex gap-4 mb-8">
          <button
            onClick={() => window.location.href = 'https://salonid.com/shop'}
            className="flex-1 group bg-card hover:bg-muted/30 border-2 border-border hover:border-primary rounded-lg p-4 transition-all duration-300 shadow-sm hover:shadow-md text-center focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
          >
            <span className="text-lg font-semibold text-card-foreground group-hover:text-primary transition-colors block">
              Liever zelf samenstellen
            </span>
            <span className="text-sm text-muted-foreground">
              Bekijk onze combipacks vanaf €107,-
            </span>
          </button>

          <button
            onClick={() => window.location.href = 'https://salonid.com/products'}
            className="flex-1 group bg-card hover:bg-muted/30 border-2 border-border hover:border-primary rounded-lg p-4 transition-all duration-300 shadow-sm hover:shadow-md text-center focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
          >
            <span className="text-lg font-semibold text-card-foreground group-hover:text-primary transition-colors block">
              Bekijk onze producten
            </span>
            <span className="text-sm text-muted-foreground">
              Losse artikelen vanaf €107,-
            </span>
          </button>
        </div>

        {/* Timer and Dashboard Link */}
        <div className="text-center text-muted-foreground mb-6">
          <p className="mb-3">
            Je design is opgeslagen. Je wordt over <span className="font-bold text-primary">{redirectCountdown}</span> seconden doorgestuurd naar je dashboard.
          </p>
          <button 
            onClick={handleContinue}
            disabled={!hasSubmittedData || isSubmittingData || isRedirecting}
            className="text-primary hover:text-primary/80 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isRedirecting ? 'Doorsturen...' : 'Direct naar dashboard →'}
          </button>
        </div>

        {/* Submission Error Handling */}
        {submissionError && (
          <div className="mt-4 bg-destructive/10 border border-destructive/30 rounded-lg p-4">
            <div className="flex items-center gap-2 text-destructive text-sm font-medium mb-2">
              <XCircle className="w-4 h-4" />
              <span>Er is een fout opgetreden</span>
            </div>
            <p className="text-destructive/90 text-sm mb-3">{submissionError}</p>
            <Button
              onClick={handleRetrySubmission}
              disabled={isSubmittingData}
              className="w-full bg-destructive hover:bg-destructive/90 text-destructive-foreground text-sm"
            >
              {isSubmittingData ? 'Opnieuw proberen...' : 'Opnieuw proberen'}
            </Button>
          </div>
        )}
      </section>

      {/* Confetti for potential future use */}
      <ReactCanvasConfetti
        refConfetti={(instance) => {
          refAnimationInstance.current = instance
        }}
        style={{
          position: "fixed",
          pointerEvents: "none",
          width: "100%",
          height: "100%",
          top: 0,
          left: 0,
          zIndex: 1000,
        }}
      />
    </SlideContainer>
  )
}