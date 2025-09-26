"use client"

import { useEffect, useState, useCallback, useRef } from "react"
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

// Package options with updated prices
// ✅ VERVANG DE VOLLEDIGE 'packages' ARRAY

const packages = [
  {
    id: 'styling',
    name: 'Styling Pakket',
    tagline: 'Complete styling voorraad',
    basePrice: 425.00, // Prijs bijgewerkt
    boxes: 4,
    products: 48,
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
    basePrice: 575.00, // Prijs bijgewerkt
    boxes: 5,
    products: 60,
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
    basePrice: 995.00, // Prijs bijgewerkt
    boxes: 10,
    products: 80,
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

// Enhanced Animated Profit Card Component
import { Sparkles } from "lucide-react"; // Voeg Sparkles toe aan je imports bovenaan het bestand

const ProfitCard = ({ basePrice, isCenter, markup }: { basePrice: number; isCenter: boolean; markup: number }) => {
  const calculateProfit = (basePrice: number) => basePrice * (markup - 1);
  const profit = calculateProfit(basePrice);
  const animatedProfit = useAnimatedCounter(profit);

  const getColorIntensity = () => {
    if (markup < 2.3) return 'from-emerald-600 to-green-700';
    if (markup < 2.6) return 'from-emerald-700 to-green-800';
    return 'from-emerald-800 to-green-900';
  };

  const getGlowEffect = () => {
    if (markup < 2.3) return 'shadow-lg shadow-emerald-500/20';
    if (markup < 2.6) return 'shadow-xl shadow-emerald-600/25';
    return 'shadow-2xl shadow-emerald-700/30';
  };

  const wholePart = Math.floor(animatedProfit);
  const decimalPart = Math.floor((animatedProfit % 1) * 100);

  return (
    <div className={`
      relative overflow-hidden rounded-xl p-3
      bg-gradient-to-br ${getColorIntensity()}
      ${getGlowEffect()}
      ${isCenter ? 'scale-105' : ''}
      transition-all duration-300
      ${markup >= 2.6 ? 'ring-2 ring-emerald-400/50' : ''}
    `}>
      <div className="absolute inset-0 opacity-20">
        <div className="absolute -right-8 -top-8 w-32 h-32 bg-white rounded-full blur-xl" />
        <div className="absolute -left-8 -bottom-8 w-32 h-32 bg-white rounded-full blur-xl" />
      </div>

      {markup >= 2.6 && (
        <div className="absolute inset-0 bg-gradient-to-t from-transparent via-green-400/10 to-transparent animate-pulse" />
      )}

      {/* --- Aangepaste layout --- */}
      <div className="relative flex items-center justify-between">
        <span className="text-white/90 text-sm font-semibold uppercase tracking-wider">
          Je Winst
        </span>

        <div className="flex items-baseline">
          <span className="text-2xl font-bold text-white mr-1">€</span>
          <span className="text-2xl font-bold text-white tracking-tight">
            {wholePart.toLocaleString('nl-NL')}
          </span>
          <span className="text-lg font-semibold text-white/90">
            ,{decimalPart.toString().padStart(2, '0')}
          </span>
        </div>
      </div>
    </div>
  );
};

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
  const [redirectCountdown, setRedirectCountdown] = useState(12000)
  const refAnimationInstance = useRef<any>(null)
  const { submitForm } = useWizard()
  const router = useRouter()

  // Carousel state
  const [selectedIndex, setSelectedIndex] = useState(1) // Start at popular package (Retail)
  const [markup, setMarkup] = useState(2.5) // Using markup multiplier (2.5x = 60% margin)

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('nl-NL', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount)
  }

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

  const handleSelectPackage = (packageId: string) => {
    window.location.href = `https://salonid.com/shop?package=${packageId}`
  }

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
  const nextSlide = () => {
    setSelectedIndex((prev) => (prev + 1) % packages.length)
  }

  const prevSlide = () => {
    setSelectedIndex((prev) => (prev - 1 + packages.length) % packages.length)
  }

  const goToSlide = (index: number) => {
    setSelectedIndex(index)
  }

  // Show loading state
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

  // Customer HAS a valid order - Success page
  if (hasValidOrder) {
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
          {/* Success Header */}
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

          {/* Success Information */}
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

          {/* Timeline Slider */}
          <div className="mb-6 sm:mb-8 lg:mb-10">
            <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-4 sm:mb-6">Wat gebeurt er nu?</h3>

            <div className="bg-white rounded-lg border-2 border-green-200 shadow-sm p-4 sm:p-6 lg:p-8">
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

              <div className="relative h-28 sm:h-32 overflow-hidden">
                <div className="flex items-center justify-between absolute inset-0">
                  <button
                    onClick={prevStep}
                    className="p-1 sm:p-1.5 lg:p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors duration-200 z-10"
                    aria-label="Previous step"
                  >
                    <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5 text-gray-700" />
                  </button>

                  <div className="flex-1 px-2 sm:px-4 lg:px-8">
                    <div key={currentStep} className="animate-fadeIn text-center">
                      <div className="flex justify-center items-center gap-2 sm:gap-3 lg:gap-4 mb-2 sm:mb-3 lg:mb-4">
                        <div className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 rounded-full bg-green-600 flex items-center justify-center">
                          <span className="text-white font-bold text-sm sm:text-base lg:text-lg">{currentStepData.number}</span>
                        </div>
                        <div className="w-7 h-7 sm:w-9 sm:h-9 lg:w-10 lg:h-10 rounded-full bg-green-100 flex items-center justify-center">
                          <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 lg:w-5 lg:h-5 text-green-700" />
                        </div>
                      </div>

                      <h4 className="font-semibold text-gray-900 text-sm sm:text-base lg:text-lg mb-1 sm:mb-2">
                        {currentStepData.title}
                      </h4>
                      <p className="text-gray-600 text-xs sm:text-sm lg:text-base px-2 sm:px-0">
                        {currentStepData.description}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={nextStep}
                    className="p-1 sm:p-1.5 lg:p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors duration-200 z-10"
                    aria-label="Next step"
                  >
                    <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-gray-700" />
                  </button>
                </div>
              </div>

              <div className="mt-4 sm:mt-6 h-1 bg-gray-200 rounded-full overflow-hidden">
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

            <p className="text-sm text-gray-600">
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
          <div className="w-16 h-16 mx-auto mb-4 bg-orange-500 rounded-full flex items-center justify-center animate-pulse">
            <AlertCircle className="w-10 h-10 text-white" strokeWidth={2} />
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3">
            Je design is klaar!
          </h1>

          <p className="text-orange-600 font-semibold text-lg mb-2">
            ⚠️ Nog geen bestelling geplaatst
          </p>

          <p className="text-gray-600 text-sm">
            Kies een pakket om je custom productlijn te bestellen
          </p>
        </div>

        {/* Warning Information */}
        <div className="bg-orange-50 border-2 border-orange-200 rounded-lg p-4 sm:p-6 mb-8">
          <div className="flex gap-3">
            <div className="flex-shrink-0">
              <ShoppingCart className="w-6 h-6 text-orange-500" />
            </div>
            <div>
              <p className="text-base font-semibold text-gray-800 mb-2">
                Je ontwerp is opgeslagen, maar we wachten op je bestelling om te starten
              </p>
              <p className="text-sm text-gray-700">
                Zodra je een pakket hebt gekozen en besteld, gaan we direct aan de slag met je custom productlijn.
              </p>
            </div>
          </div>
        </div>

        {/* Package Selection Header */}
        <h3 className="text-xl font-bold text-gray-900 mb-6 text-center">
          Kies je pakket
        </h3>

        {/* 3D Carousel */}
        <div className="relative h-[650px] mb-20" style={{ perspective: '1200px' }}>
          {/* Navigation Buttons */}
          <button
            onClick={prevSlide}
            className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 z-40 bg-white/90 backdrop-blur rounded-full p-3 shadow-lg hover:shadow-xl hover:scale-110 transition-all"
            aria-label="Vorige"
          >
            <ChevronLeft className="w-6 h-6 text-gray-700" />
          </button>

          <button
            onClick={nextSlide}
            className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 z-40 bg-white/90 backdrop-blur rounded-full p-3 shadow-lg hover:shadow-xl hover:scale-110 transition-all"
            aria-label="Volgende"
          >
            <ChevronRight className="w-6 h-6 text-gray-700" />
          </button>

          {/* 3D Cards */}
          <div className="relative w-full h-full" style={{ transformStyle: 'preserve-3d' }}>
            {packages.map((pkg, index) => {
              let position = index - selectedIndex
              if (position > 1) position -= packages.length
              if (position < -1) position += packages.length

              const getCardTransform = () => {
                if (position === 0) {
                  return {
                    transform: 'translateX(-50%) translateZ(150px) scale(1.05)',
                    opacity: 1,
                    zIndex: 30,
                    pointerEvents: 'auto' as const
                  }
                }
                if (position === -1) {
                  return {
                    transform: 'translateX(-170%) translateZ(-100px) scale(0.85)',
                    opacity: 0.7,
                    zIndex: 20,
                    pointerEvents: 'none' as const
                  }
                }
                if (position === 1) {
                  return {
                    transform: 'translateX(70%) translateZ(-100px) scale(0.85)',
                    opacity: 0.7,
                    zIndex: 20,
                    pointerEvents: 'none' as const
                  }
                }
                return {
                  transform: 'translateX(-50%) translateZ(-300px) scale(0.5)',
                  opacity: 0,
                  zIndex: 10,
                  pointerEvents: 'none' as const
                }
              }

              const transforms = getCardTransform()
              const isCenter = position === 0

              return (
                <div
                  key={pkg.id}
                  className="absolute left-1/2 top-1/2 -translate-y-1/2 w-[360px] transition-all duration-700 ease-out"
                  style={{
                    ...transforms,
                    transformStyle: 'preserve-3d',
                    backfaceVisibility: 'hidden'
                  }}
                >
                  <div className={`
                    relative bg-white rounded-2xl border-2 p-6 h-[620px] flex flex-col
                    ${isCenter ? 'shadow-2xl border-[#AB8FE9] ring-4 ring-[#AB8FE9]/20' : 'shadow-xl border-gray-200'}
                  `}>
                    {/* Popular Badge */}
                    {pkg.popular && (
                      <div className={`
                        text-center mb-3 transition-all duration-300
                        ${isCenter ? 'opacity-100 scale-100' : 'opacity-60 scale-90'}
                      `}>
                        <span className="bg-gradient-to-r from-orange-500 to-orange-600 text-white px-6 py-1.5 rounded-full text-sm font-bold shadow-lg whitespace-nowrap inline-block">
                          MEEST GEKOZEN
                        </span>
                      </div>
                    )}

                    {/* Premium Badge */}
                    {pkg.premium && (
                      <div className={`
                        text-center mb-3 transition-all duration-300
                        ${isCenter ? 'opacity-100 scale-100' : 'opacity-60 scale-90'}
                      `}>
                        <span className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-6 py-1.5 rounded-full text-sm font-bold shadow-lg whitespace-nowrap inline-block animate-pulse">
                          💎 MAXIMALE WINST
                        </span>
                      </div>
                    )}
            
                    {/* Title */}
                    <div className="text-center mb-4">
                      <h3 className="text-2xl font-bold text-gray-900 mb-1">
                        {pkg.name}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {pkg.tagline}
                      </p>
                    </div>

                    {/* Investment Price */}
                    <div className="text-center mb-4">
                      <p className="text-xs text-gray-500 uppercase tracking-wide">Je investering:</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {formatCurrency(pkg.basePrice)}
                      </p>
                    </div>

                    {/* Content Section */}
                    <div className="flex-grow mb-6">
                      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Inhoud:</p>
                      <ul className="space-y-1">
                        {pkg.highlights.map((highlight, hidx) => (
                          <li key={hidx} className="flex items-start">
                            <Check 
                              className={`w-4 h-4 mr-2 flex-shrink-0 mt-0.5 
                                ${highlight.includes('GRATIS') ? 'text-orange-500' : 'text-green-500'}`} 
                            />
                            <span className={`text-sm leading-tight
                              ${highlight.includes('GRATIS') ? 'font-semibold text-gray-900' : 'text-gray-700'}`}>
                              {highlight}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    
                    {/* Statistieken: Producten & Dozen */}
                    <div className="flex justify-center gap-6 mb-4">
                      <div className="flex items-center gap-1.5">
                        <Milk className="w-4 h-4 text-gray-400" />
                        <div>
                          <p className="text-sm font-bold text-gray-900">{pkg.products}</p>
                          <p className="text-xs text-gray-500">producten</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <PackageIcon className="w-4 h-4 text-gray-400" />
                        <div>
                          <p className="text-sm font-bold text-gray-900">{pkg.boxes}</p>
                          <p className="text-xs text-gray-500">dozen</p>
                        </div>
                      </div>
                    </div>

                    {/* Simpele tekstregel */}
                    <p className="text-center text-sm text-gray-600 mb-2">
                      Inclusief design en registratie
                    </p>
                    {/* Profit Display */}
                    <ProfitCard basePrice={pkg.basePrice} isCenter={isCenter} markup={markup} />

                    {/* CTA Button */}
                    <button 
                      className={`
                        w-full font-bold py-3 rounded-lg transition-all duration-300 mt-4
                        ${isCenter 
                          ? 'bg-gradient-to-r from-[#AB8FE9] to-[#8EBBDD] hover:brightness-110 text-white shadow-lg hover:shadow-xl' 
                          : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        }
                      `}
                      disabled={!isCenter}
                      onClick={() => isCenter && handleSelectPackage(pkg.id)}
                    >
                      {isCenter ? 'Kies dit pakket' : 'Selecteer eerst'}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Dot Indicators */}
        <div className="flex justify-center gap-3 mb-8">
          {packages.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`
                rounded-full transition-all duration-300 hover:scale-110
                ${index === selectedIndex
                  ? 'w-10 h-3 bg-gradient-to-r from-orange-500 to-orange-600 shadow-md'
                  : 'w-3 h-3 bg-gray-300 hover:bg-gray-400'
                }
              `}
              aria-label={`Ga naar ${packages[index].name}`}
            />
          ))}
        </div>

        {/* Margin Calculator Slider */}
        <div className="bg-gray-50 rounded-xl p-6 border border-gray-200 mb-6">
          <div className="max-w-2xl mx-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">
                Pas je prijsstelling aan
              </h3>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-green-600">
                  {markup.toFixed(1)}×
                </span>
                <span className="text-sm text-gray-600">inkoop</span>
              </div>
            </div>

            <div className="relative mb-4">
              <input
                type="range"
                min="2.0"
                max="3.0"
                step="0.1"
                value={markup}
                onChange={(e) => setMarkup(Number(e.target.value))}
                className="w-full h-3 rounded-full appearance-none cursor-pointer"
                style={{
                  background: `linear-gradient(to right, 
                    #10b981 0%, 
                    #10b981 ${((markup - 2.0) / 1.0) * 100}%, 
                    #e5e7eb ${((markup - 2.0) / 1.0) * 100}%, 
                    #e5e7eb 100%)`
                }}
              />

              <div className="flex justify-between mt-1">
                <span className="text-xs text-gray-400">2.0×</span>
                <span className="text-xs text-gray-400">2.5×</span>
                <span className="text-xs text-gray-400">3.0×</span>
              </div>
            </div>
          </div>
        </div>

        {/* Two CTA Buttons */}
        <div className="flex gap-4 mb-8">
          <button
            onClick={() => window.location.href = 'https://salonid.com/shop'}
            className="flex-1 group bg-white hover:bg-gray-50 border-2 border-gray-300 hover:border-orange-400 rounded-lg p-4 transition-all duration-300 shadow-sm hover:shadow-md text-center"
          >
            <span className="text-lg font-semibold text-gray-900 group-hover:text-orange-600 transition-colors block">
              Liever zelf samenstellen
            </span>
            <span className="text-sm text-gray-600">
              Bekijk onze combipacks vanaf €107,-
            </span>
          </button>

          <button
            onClick={() => window.location.href = 'https://salonid.com/products'}
            className="flex-1 group bg-white hover:bg-gray-50 border-2 border-gray-300 hover:border-orange-400 rounded-lg p-4 transition-all duration-300 shadow-sm hover:shadow-md text-center"
          >
            <span className="text-lg font-semibold text-gray-900 group-hover:text-orange-600 transition-colors block">
              Bekijk onze producten
            </span>
            <span className="text-sm text-gray-600">
              Losse artikelen vanaf €107,-
            </span>
          </button>
        </div>

        {/* Timer and Dashboard Link */}
        <div className="text-center text-gray-600 mb-6">
          <p className="mb-3">
            Je design is opgeslagen. Je wordt over <span className="font-bold">{redirectCountdown}</span> seconden doorgestuurd naar je dashboard.
          </p>
          <button 
            onClick={handleContinue}
            disabled={!hasSubmittedData || isSubmittingData || isRedirecting}
            className="text-orange-600 hover:text-orange-700 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isRedirecting ? 'Doorsturen...' : 'Direct naar dashboard →'}
          </button>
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

      <style jsx>{`
        input[type="range"]::-webkit-slider-thumb {
          appearance: none;
          width: 20px;
          height: 20px;
          background: linear-gradient(135deg, #10b981, #059669);
          border: 3px solid white;
          border-radius: 50%;
          cursor: pointer;
          box-shadow: 0 2px 6px rgba(0,0,0,0.2);
          transition: all 0.2s;
        }

        input[type="range"]::-webkit-slider-thumb:hover {
          transform: scale(1.2);
          box-shadow: 0 3px 8px rgba(0,0,0,0.3);
        }

        input[type="range"]::-moz-range-thumb {
          width: 20px;
          height: 20px;
          background: linear-gradient(135deg, #10b981, #059669);
          border: 3px solid white;
          border-radius: 50%;
          cursor: pointer;
          box-shadow: 0 2px 6px rgba(0,0,0,0.2);
          transition: all 0.2s;
        }

        input[type="range"]::-moz-range-thumb:hover {
          transform: scale(1.2);
          box-shadow: 0 3px 8px rgba(0,0,0,0.3);
        }
      `}</style>
    </SlideContainer>
  )
}