"use client"

import { useEffect, useState, useCallback, useRef, useMemo } from "react"
import { SlideContainer } from "@/components/ui/slide-container"
import { PackageIcon, ChevronLeft, ChevronRight, AlertCircle, ShoppingCart, Check, Milk } from "lucide-react"
import type { StepProps } from "@/lib/form/steps"
import { useWizard } from "@/lib/form/wizard-context"
import { useRouter } from "next/navigation"
import ReactCanvasConfetti from "react-canvas-confetti"

// Custom hook for animated counter with enhanced smooth effect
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

      // Enhanced easing function for smoother animation
      let easeValue
      if (progress < 0.8) {
        easeValue = Math.pow(progress / 0.8, 2) * 0.9
      } else {
        const finalProgress = (progress - 0.8) / 0.2
        easeValue = 0.9 + 0.1 * (1 - Math.pow(1 - finalProgress, 3))
      }

      const current = startValue + (endValue - startValue) * easeValue
      const displayCurrent = current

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

// Package options with configurable URLs
const packages = [
  {
    id: "styling",
    name: "Styling Pakket",
    tagline: "Complete styling voorraad",
    basePrice: 425.00,
    boxes: 4,
    products: 48,
    url: "https://salonid.com/shop?package=styling", // Configurable URL
    highlights: [
      "Een complete styling voorraad",
      "8x Volume Mousse 300ml",
      "8x Hairspray & 8x Dry Shampoo",
      "6x Texture Paste & 6x Fiber Paste",
      "6x Control Cream & 6x Volume Gel",
    ],
    popular: false,
  },
  {
    id: "retail",
    name: "Retail Pakket",
    tagline: "Perfect voor doorverkoop",
    basePrice: 575.00,
    boxes: 5,
    products: 60,
    url: "https://salonid.com/shop?package=retail", // Configurable URL
    highlights: [
      "Complete collectie voor je winkelschap",
      "Color, Repair, Curly & No Yellow",
      "12x Shampoos van deze series",
      "12x Conditioners van deze series",
      "12x Haarmaskers van deze series",
      "Complete stylinglijn (sprays, pastes & gels)",
    ],
    popular: true,
  },
  {
    id: "complete",
    name: "Compleet Pakket",
    tagline: "Salon & retail combinatie",
    basePrice: 995.00,
    boxes: 10,
    products: 80,
    url: "https://salonid.com/shop?package=complete", // Configurable URL
    highlights: [
      "Voor salongebruik én doorverkoop",
      "20x Salonliters (1000ml)",
      "60x Retailproducten",
      "Alle 5 haarseries inbegrepen",
      "Volledige stylinglijn voor verkoop",
      "10× GRATIS dispensers",
    ],
    popular: false,
    premium: true,
  },
]

// Enhanced Profit Card with smooth animations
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
    <div
      className={`
      relative overflow-hidden rounded-xl p-3 sm:p-4
      bg-gradient-to-br ${colorIntensity}
      ${glowEffect}
      ${isCenter ? "scale-105" : ""}
      transition-all duration-500 ease-out
      border border-emerald-400/20
      hover:shadow-3xl hover:scale-[1.02] hover:border-emerald-300/40
    `}
    >
      {/* Animated background elements */}
      <div className="absolute inset-0 opacity-25">
        <div className="absolute -right-6 -top-6 w-16 sm:w-24 h-16 sm:h-24 bg-white rounded-full blur-2xl animate-pulse" />
        <div className="absolute -left-6 -bottom-6 w-16 sm:w-24 h-16 sm:h-24 bg-white rounded-full blur-2xl animate-pulse" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 sm:w-32 h-24 sm:h-32 bg-gradient-to-r from-emerald-300/20 to-green-300/20 rounded-full blur-3xl" />
      </div>

      {/* Premium glow for high markup */}
      {markup >= 2.6 && (
        <div className="absolute inset-0 bg-gradient-to-t from-transparent via-emerald-400/15 to-transparent" />
      )}

      {/* Content */}
      <div className="relative flex items-center justify-between">
        <div className="flex flex-col">
          <span className="text-white/95 text-xs sm:text-sm lg:text-base font-bold uppercase tracking-wider drop-shadow-sm transform-gpu">
            Je Winst
          </span>
          <span className="text-white/80 text-[10px] sm:text-xs lg:text-sm font-medium transform-gpu hidden sm:block">{markup.toFixed(1)}× markup</span>
        </div>
        <div className="flex items-baseline">
          <span className="text-xl sm:text-2xl lg:text-3xl font-black text-white mr-0.5 sm:mr-1 drop-shadow-sm transform-gpu">€</span>
          <span className="text-xl sm:text-2xl lg:text-3xl font-black text-white tracking-tight drop-shadow-sm transform-gpu">
            {wholePart.toLocaleString("nl-NL")}
          </span>
          <span className="text-sm sm:text-lg lg:text-xl font-bold text-white/95 drop-shadow-sm transform-gpu">
            ,{decimalPart.toString().padStart(2, "0")}
          </span>
        </div>
      </div>

      {/* Progress indicator - Desktop only */}
      <div className="hidden sm:block mt-2 sm:mt-3">
        <div className="relative h-1.5 sm:h-2 bg-white/20 rounded-full overflow-hidden">
          <div
            className="absolute inset-y-0 left-0 bg-gradient-to-r from-white/60 to-white/80 rounded-full transition-all duration-500 ease-out"
            style={{
              width: `${((markup - 2.0) / 1.0) * 100}%`,
            }}
          />
        </div>
      </div>

    </div>
  )
}

// Custom hook for 3D card transforms
const useCardTransforms = (selectedIndex: number, packagesLength: number) => {
  return useMemo(() => {
    return (index: number) => {
      let position = index - selectedIndex
      // Handle wrap-around for carousel
      if (position > 1) position -= packagesLength
      if (position < -1) position += packagesLength

      // Get screen width for responsive transforms
      const isMobile = typeof window !== "undefined" && window.innerWidth < 640
      const isTablet = typeof window !== "undefined" && window.innerWidth < 1024

      // Mobile: Simple horizontal carousel (one card at a time, fully visible)
      if (isMobile) {
        if (position === 0) {
          // Current card - centered and fully visible
          return {
            transform: `translateX(-50%) translateY(-50%)`,
            opacity: 1,
            zIndex: 30,
            pointerEvents: "auto" as const,
          }
        }
        // Push non-active cards far off-screen so no edge shows
        const offscreen = position < 0 ? "calc(-50% - 120vw)" : "calc(-50% + 120vw)"
        return {
          transform: `translateX(${offscreen}) translateY(-50%)`,
          opacity: 0,
          zIndex: 10,
          pointerEvents: "none" as const,
        }
      }

      // Desktop/Tablet: 3D carousel effect (unchanged)
      // Center card
      if (position === 0) {
        const scale = isTablet ? 1.03 : 1.05
        const translateZ = isTablet ? "100px" : "150px"
        return {
          transform: `translateX(-50%) translateY(-50%) translateZ(${translateZ}) scale(${scale})`,
          opacity: 1,
          zIndex: 30,
          pointerEvents: "auto" as const,
        }
      }
      // Left card - constrained to viewport
      if (position === -1) {
        const translateX = isTablet ? "-130%" : "-140%"
        const scale = 0.85
        return {
          transform: `translateX(${translateX}) translateY(-50%) translateZ(-100px) scale(${scale})`,
          opacity: 0.7,
          zIndex: 20,
          pointerEvents: "none" as const,
        }
      }
      // Right card - constrained to viewport
      if (position === 1) {
        const translateX = isTablet ? "30%" : "40%"
        const scale = 0.85
        return {
          transform: `translateX(${translateX}) translateY(-50%) translateZ(-100px) scale(${scale})`,
          opacity: 0.7,
          zIndex: 20,
          pointerEvents: "none" as const,
        }
      }
      // Hidden cards
      return {
        transform: "translateX(-50%) translateY(-50%) translateZ(-300px) scale(0.5)",
        opacity: 0,
        zIndex: 10,
        pointerEvents: "none" as const,
      }
    }
  }, [selectedIndex, packagesLength])
}

export default function Slide56({ formData, updateFormData, onNext }: StepProps) {
  const [isSubmittingData, setIsSubmittingData] = useState(false)
  const [isRedirecting, setIsRedirecting] = useState(false)
  const [hasSubmittedData, setHasSubmittedData] = useState(false)
  const [submissionError, setSubmissionError] = useState<string | null>(null)
  const [hasValidOrder, setHasValidOrder] = useState<boolean | null>(null)
  const [isCheckingOrder, setIsCheckingOrder] = useState(true)
  const refAnimationInstance = useRef<any>(null)
  
  const getInstance = useCallback((instance: any) => {
    refAnimationInstance.current = instance
  }, [])
  const { submitForm } = useWizard()
  const router = useRouter()

  // Carousel state
  const [selectedIndex, setSelectedIndex] = useState(1) // Start with popular package (Retail)
  const [markup, setMarkup] = useState(2.5) // 2.5x markup = 60% margin
  const [redirectCountdown, setRedirectCountdown] = useState(10)
  
  // Touch/Swipe state for mobile navigation
  const [touchStart, setTouchStart] = useState<number | null>(null)
  const [touchEnd, setTouchEnd] = useState<number | null>(null)

  // Format currency
  const formatCurrency = useCallback((amount: number) => {
    return new Intl.NumberFormat("nl-NL", {
      style: "currency",
      currency: "EUR",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount)
  }, [])

  // Confetti animation
  const makeShot = useCallback((particleRatio: number, opts: any) => {
    refAnimationInstance.current &&
      refAnimationInstance.current({
        ...opts,
        origin: { y: 0.7 },
        particleCount: Math.floor(200 * particleRatio),
      })
  }, [])

  // Check order status on mount
  useEffect(() => {
    const checkOrderStatus = async () => {
      try {
        // Check for debug variant first (for development testing)
        if (formData.debugVariant === 'with-order') {
          console.log('[Slide56] Debug mode: Simulating valid order')
          setHasValidOrder(true)
          setIsCheckingOrder(false)
          return
        }
        
        if (formData.debugVariant === 'without-order') {
          console.log('[Slide56] Debug mode: Simulating no order')
          setHasValidOrder(false)
          setIsCheckingOrder(false)
          return
        }
        
        // Production: Call the actual API to check order status
        console.log('[Slide56] Checking order status via API...')
        const response = await fetch('/api/check-order-status', {
          method: 'GET',
          credentials: 'include', // Include cookies for session
        })
        
        if (!response.ok) {
          console.error('[Slide56] API error:', response.status)
          setHasValidOrder(false)
          setIsCheckingOrder(false)
          return
        }
        
        const data = await response.json()
        console.log('[Slide56] Order status response:', data)
        setHasValidOrder(data.hasValidOrder || false)
      } catch (error) {
        console.error('[Slide56] Error checking order status:', error)
        setHasValidOrder(false)
      } finally {
        setIsCheckingOrder(false)
      }
    }
    checkOrderStatus()
  }, [formData.debugVariant])

  // Submit form data when order status is determined
  useEffect(() => {
    const submitQuestionnaireData = async () => {
      if (hasSubmittedData || isCheckingOrder || hasValidOrder === null) return

      try {
        setIsSubmittingData(true)
        await submitForm()
        setHasSubmittedData(true)
        
        // Trigger confetti on successful submission
        makeShot(0.25, { spread: 60, startVelocity: 55, origin: { x: 0.1, y: 0.4 } })
        makeShot(0.2, { spread: 80, startVelocity: 50, origin: { x: 0.3, y: 0.5 } })
        makeShot(0.35, { spread: 120, decay: 0.91, scalar: 0.8, origin: { x: 0.5, y: 0.6 } })
        makeShot(0.2, { spread: 80, startVelocity: 50, origin: { x: 0.7, y: 0.5 } })
        makeShot(0.25, { spread: 60, startVelocity: 55, origin: { x: 0.9, y: 0.4 } })
      } catch (error) {
        // Handle submission errors gracefully - this is expected if form data is incomplete
        console.log("Form submission not completed:", error instanceof Error ? error.message : 'Unknown error')
        setSubmissionError("Er is een fout opgetreden bij het verzenden van je gegevens.")
      } finally {
        setIsSubmittingData(false)
      }
    }
    submitQuestionnaireData()
  }, [submitForm, hasSubmittedData, isCheckingOrder, hasValidOrder, makeShot])

  // Countdown timer for dashboard redirect
  useEffect(() => {
    if (hasSubmittedData && !submissionError) {
      const interval = setInterval(() => {
        setRedirectCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(interval)
            router.push('/dashboard')
            return 0
          }
          return prev - 1
        })
      }, 1000)
      return () => clearInterval(interval)
    }
  }, [hasSubmittedData, submissionError, router])

  // Handle package selection
  const handleSelectPackage = useCallback((packageUrl: string) => {
    window.location.href = packageUrl
  }, [])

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

  // Get card transform styles
  const getCardTransform = useCardTransforms(selectedIndex, packages.length)

  // Dynamic card glow effect based on markup
  const getCardGlowEffect = useMemo(() => {
    const intensity = Math.min((markup - 2.0) / 1.0, 1)

    if (intensity < 0.3) {
      return "before:absolute before:inset-[-2px] before:rounded-2xl before:bg-gradient-to-r before:from-[#AB8FE9]/20 before:to-[#8EBBDD]/20 before:opacity-0 before:transition-opacity before:duration-500 before:z-[-1] hover:before:opacity-100"
    } else if (intensity < 0.6) {
      return "before:absolute before:inset-[-3px] before:rounded-2xl before:bg-gradient-to-r before:from-[#AB8FE9]/40 before:to-[#8EBBDD]/40 before:opacity-60 before:transition-all before:duration-500 before:blur-sm before:z-[-1] hover:before:opacity-100 hover:before:blur-md after:absolute after:inset-[-6px] after:rounded-2xl after:bg-gradient-to-r after:from-[#AB8FE9]/20 after:to-[#8EBBDD]/20 after:blur-lg after:opacity-40 after:transition-all after:duration-500 after:z-[-1] hover:after:opacity-60"
    } else {
      return "before:absolute before:inset-[-4px] before:rounded-2xl before:bg-gradient-to-r before:from-[#AB8FE9]/60 before:to-[#8EBBDD]/60 before:opacity-80 before:transition-all before:duration-500 before:blur-md before:z-[-1] hover:before:opacity-100 hover:before:blur-lg after:absolute after:inset-[-8px] after:rounded-2xl after:bg-gradient-to-r after:from-[#AB8FE9]/40 after:to-[#8EBBDD]/40 after:blur-xl after:opacity-60 after:transition-all after:duration-500 after:z-[-1] hover:after:opacity-80 hover:after:blur-2xl"
    }
  }, [markup])

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") {
        prevSlide()
      } else if (event.key === "ArrowRight") {
        nextSlide()
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [nextSlide, prevSlide])

  // Swipe detection for mobile navigation
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    setTouchEnd(null) // Reset touch end
    setTouchStart(e.targetTouches[0].clientX)
  }, [])

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX)
  }, [])

  const handleTouchEnd = useCallback(() => {
    if (!touchStart || !touchEnd) return

    const distance = touchStart - touchEnd
    const isLeftSwipe = distance > 50
    const isRightSwipe = distance < -50

    // Only handle swipes on mobile devices
    const isMobile = window.innerWidth < 768

    if (isMobile) {
      if (isLeftSwipe) {
        nextSlide() // Swipe left = next slide
      } else if (isRightSwipe) {
        prevSlide() // Swipe right = previous slide
      }
    }

    // Reset touch state
    setTouchStart(null)
    setTouchEnd(null)
  }, [touchStart, touchEnd, nextSlide, prevSlide])

  // Handle card click
  const handleCardClick = useCallback(
    (index: number, packageUrl: string) => {
      if (index === selectedIndex) {
        handleSelectPackage(packageUrl)
      } else {
        setSelectedIndex(index)
      }
    },
    [selectedIndex, handleSelectPackage],
  )

  // Add CSS to prevent body horizontal scroll - MOVED BEFORE EARLY RETURN
  useEffect(() => {
    const originalOverflow = document.body.style.overflowX
    document.body.style.overflowX = 'hidden'
    
    return () => {
      document.body.style.overflowX = originalOverflow
    }
  }, [])

  // Loading state - EARLY RETURN AFTER ALL HOOKS
  if (isCheckingOrder) {
    return (
      <SlideContainer>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#AB8FE9] mx-auto mb-4"></div>
            <p className="text-gray-600">Bestellingsstatus controleren...</p>
          </div>
        </div>
      </SlideContainer>
    )
  }

  // SUCCESS STATE - Customer has placed an order
  if (hasValidOrder) {
    return (
      <SlideContainer>
        <ReactCanvasConfetti
          onInit={getInstance}
          style={{
            position: "fixed",
            pointerEvents: "none",
            width: "100%",
            height: "100%",
            top: 0,
            left: 0,
            zIndex: 9999,
          }}
        />
        
        <section className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Success Header */}
          <div className="text-center mb-8">
            <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-br from-emerald-500 to-green-600 rounded-full flex items-center justify-center shadow-lg shadow-emerald-500/50">
              <Check className="w-12 h-12 text-white" strokeWidth={3} />
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">Bestelling ontvangen!</h1>
            <p className="text-emerald-600 font-semibold text-xl mb-2">✅ We gaan aan de slag met je merk</p>
            <p className="text-gray-600 text-base px-4 sm:px-0">Je design is opgeslagen en we hebben je bestelling ontvangen</p>
          </div>

          {/* Success Banner */}
          <div className="bg-gradient-to-r from-emerald-50 to-green-50 border-2 border-emerald-200 rounded-lg p-6 mb-8">
            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-emerald-500 rounded-full flex items-center justify-center">
                  <Check className="w-7 h-7 text-white" strokeWidth={3} />
                </div>
              </div>
              <div>
                <p className="text-lg font-semibold text-gray-800 mb-2">
                  Je bestelling is in behandeling
                </p>
                <p className="text-sm text-gray-700 mb-4">
                  We starten direct met de voorbereiding van jouw producten. Je ontvangt binnenkort meer informatie per e-mail.
                </p>
                
                {/* Next Steps */}
                <div className="space-y-3 mt-4">
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center flex-shrink-0 text-sm font-bold">1</div>
                    <p className="text-sm text-gray-700 pt-0.5">Design wordt voorbereid voor productie</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center flex-shrink-0 text-sm font-bold">2</div>
                    <p className="text-sm text-gray-700 pt-0.5">Je ontvangt een bevestiging en tijdslijn per e-mail</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center flex-shrink-0 text-sm font-bold">3</div>
                    <p className="text-sm text-gray-700 pt-0.5">Productie en verzending binnen 2-3 weken</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Dashboard Redirect */}
          <div className="text-center">
            <div className="inline-block bg-white border-2 border-gray-200 rounded-lg p-6 shadow-sm">
              <p className="text-gray-700 mb-3">
                Je wordt over <span className="font-bold text-emerald-600">{redirectCountdown}</span> seconden doorgestuurd naar je dashboard
              </p>
              <button
                onClick={() => router.push('/dashboard')}
                className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg transition-colors"
              >
                Ga nu naar dashboard
              </button>
            </div>
          </div>
        </section>
      </SlideContainer>
    )
  }

  // DEFAULT STATE - No order yet, show packages
  return (
    <SlideContainer width="wide">
      <ReactCanvasConfetti
        onInit={getInstance}
        style={{
          position: "fixed",
          pointerEvents: "none",
          width: "100%",
          height: "100%",
          top: 0,
          left: 0,
          zIndex: 9999,
        }}
      />
      
      <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 overflow-x-hidden">
        {/* Header */}
        <div className="text-center mb-6 sm:mb-8">
          <div className="w-14 h-14 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4 bg-[#AB8FE9] rounded-full flex items-center justify-center animate-pulse">
            <AlertCircle className="w-8 h-8 sm:w-10 sm:h-10 text-white" strokeWidth={2} />
          </div>
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mb-2 sm:mb-3">Je design is klaar!</h1>
          <p className="text-[#AB8FE9] font-semibold text-base sm:text-lg mb-1 sm:mb-2">⚠️ Nog geen bestelling geplaatst</p>
          <p className="text-gray-600 text-xs sm:text-sm lg:text-base px-4 sm:px-0">Kies een pakket of bestel een product zodat wij kunnen starten</p>
        </div>

        {/* Info banner */}
        <div className="bg-violet-50 border-2 border-violet-200 rounded-lg p-4 sm:p-6 mb-6 sm:mb-8">
          <div className="flex gap-3">
            <div className="flex-shrink-0">
              <ShoppingCart className="w-5 h-5 sm:w-6 sm:h-6 text-[#AB8FE9]" />
            </div>
            <div>
              <p className="text-sm sm:text-base lg:text-lg font-semibold text-gray-800 mb-1 sm:mb-2">
                Je ontwerp is opgeslagen, maar we wachten op je bestelling om te starten
              </p>
              <p className="text-xs sm:text-sm lg:text-base text-gray-700">
                Zodra je een pakket of een product hebt besteld, gaan we direct aan de slag met jouw eigen merk.
              </p>
            </div>
          </div>
        </div>


        {/* 3D Carousel (desktop) / Simple Slider (mobile) */}
        <div
          className="relative h-[520px] sm:h-[600px] lg:h-[750px] mt-8 sm:mt-16 lg:mt-24 mb-0 sm:mb-16 lg:mb-20 overflow-hidden"
          style={{ 
            perspective: "800px",
            touchAction: "pan-y pinch-zoom",
            WebkitOverflowScrolling: "touch"
          }}
          role="region"
          aria-label="Pakket selectie carousel"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {/* Navigation buttons */}
          <button
            onClick={prevSlide}
            className="absolute left-2 sm:left-4 md:left-8 top-1/2 -translate-y-1/2 z-40 bg-gray-900 backdrop-blur rounded-full p-2 sm:p-3 shadow-lg hover:shadow-xl hover:scale-110 transition-all focus:outline-none focus:ring-2 focus:ring-[#AB8FE9] focus:ring-offset-2"
            aria-label="Vorig pakket"
          >
            <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
          </button>
          <button
            onClick={nextSlide}
            className="absolute right-2 sm:right-4 md:right-8 top-1/2 -translate-y-1/2 z-40 bg-gray-900 backdrop-blur rounded-full p-2 sm:p-3 shadow-lg hover:shadow-xl hover:scale-110 transition-all focus:outline-none focus:ring-2 focus:ring-[#AB8FE9] focus:ring-offset-2"
            aria-label="Volgend pakket"
          >
            <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
          </button>

          {/* Card container */}
          <div 
            className="relative w-full h-full overflow-hidden" 
            style={{ 
              transformStyle: "preserve-3d",
              contain: "layout style"
            }}
          >
            {packages.map((pkg, index) => {
              const transforms = getCardTransform(index)
              const isCenter = index === selectedIndex

              return (
                <div
                  key={pkg.id}
                  className="absolute left-1/2 top-1/2 w-[90%] sm:w-[320px] lg:w-[360px] max-w-[340px] sm:max-w-none transition-all duration-700 ease-out select-none"
                  style={{ 
                    ...transforms, 
                    transformStyle: "preserve-3d", 
                    backfaceVisibility: "hidden",
                    willChange: "transform",
                    contain: "layout style paint"
                  }}
                  role="tabpanel"
                  aria-hidden={!isCenter}
                  tabIndex={isCenter ? 0 : -1}
                  onTouchStart={(e) => {
                    // Prevent default touch behavior on side cards
                    if (!isCenter) {
                      e.preventDefault()
                    }
                  }}
                >
                  <div className={`relative ${isCenter ? getCardGlowEffect : ""}`}>
                    <div
                      className={`relative bg-white rounded-2xl border-2 p-3 sm:p-5 lg:p-6 min-h-[380px] sm:min-h-[560px] lg:min-h-[680px] flex flex-col cursor-pointer transform-gpu
                        ${
                          isCenter
                            ? `border-[#AB8FE9] ring-4 ring-[#AB8FE9]/20`
                            : `shadow-xl border-gray-200 hover:shadow-2xl hover:border-gray-300`
                        }
                        transition-all duration-500 ease-out
                        group
                      `}
                      onClick={() => handleCardClick(index, pkg.url)}
                    >
                      {/* Popular badge */}
                      {pkg.popular && (
                        <div
                          className={`text-center mb-3 transition-all duration-300 transform-gpu ${isCenter ? "opacity-100 scale-100" : "opacity-60 scale-90"}`}
                        >
                          <span className="bg-gradient-to-r from-[#AB8FE9] to-[#8EBBDD] text-white px-6 py-1.5 rounded-full text-sm font-bold shadow-lg whitespace-nowrap inline-block hover:shadow-xl hover:scale-105 transition-all duration-300 transform-gpu">
                            MEEST GEKOZEN
                          </span>
                        </div>
                      )}
                      
                      {/* Premium badge */}
                      {pkg.premium && (
                        <div
                          className={`text-center mb-3 transition-all duration-300 transform-gpu ${isCenter ? "opacity-100 scale-100" : "opacity-60 scale-90"}`}
                        >
                          <span className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-6 py-1.5 rounded-full text-sm font-bold shadow-lg whitespace-nowrap inline-block animate-pulse hover:shadow-xl hover:scale-105 transition-all duration-300 transform-gpu">
                            💎 MAXIMALE WINST
                          </span>
                        </div>
                      )}
                      
                      {/* Package header */}
                      <div className="text-center mb-2 sm:mb-4">
                        <h3 className="text-base sm:text-xl lg:text-3xl font-bold text-gray-900 mb-0.5 sm:mb-1 transform-gpu">{pkg.name}</h3>
                        <p className="text-[11px] sm:text-sm lg:text-base text-gray-600 transform-gpu">{pkg.tagline}</p>
                      </div>
                      
                      {/* Price */}
                      <div className="text-center mb-2 sm:mb-4">
                        <p className="text-[10px] sm:text-xs lg:text-sm text-gray-500 uppercase tracking-wide transform-gpu">Je investering:</p>
                        <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 transform-gpu">
                          {formatCurrency(pkg.basePrice)}
                        </p>
                      </div>
                      
                      {/* Highlights */}
                      <div className="flex-grow mb-4 sm:mb-6">
                        <p className="text-[11px] sm:text-xs lg:text-sm font-semibold text-gray-500 uppercase tracking-wide mb-1.5 sm:mb-3 transform-gpu">
                          Inhoud:
                        </p>
                        <ul className="space-y-0.5 sm:space-y-1">
                          {pkg.highlights.map((highlight, hidx) => (
                            <li key={hidx} className="flex items-start">
                              <Check
                                className={`w-3 h-3 sm:w-4 sm:h-4 mr-1.5 sm:mr-2 flex-shrink-0 mt-0.5 transform-gpu ${highlight.includes("GRATIS") ? "text-[#AB8FE9]" : "text-green-500"}`}
                              />
                              <span
                                className={`text-[9px] sm:text-xs lg:text-sm leading-tight transform-gpu ${highlight.includes("GRATIS") ? "font-semibold text-gray-900" : "text-gray-700"}`}
                              >
                                {highlight}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      
                      {/* Product count */}
                      <div className="flex justify-center gap-4 sm:gap-6 mb-3 sm:mb-4">
                        <div className="flex items-center gap-1 sm:gap-1.5">
                          <Milk className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400 transform-gpu" />
                          <div>
                            <p className="text-xs sm:text-sm lg:text-base font-bold text-gray-900 transform-gpu">{pkg.products}</p>
                            <p className="text-[10px] sm:text-xs lg:text-sm text-gray-500 transform-gpu">producten</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 sm:gap-1.5">
                          <PackageIcon className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400 transform-gpu" />
                          <div>
                            <p className="text-xs sm:text-sm lg:text-base font-bold text-gray-900 transform-gpu">{pkg.boxes}</p>
                            <p className="text-[10px] sm:text-xs lg:text-sm text-gray-500 transform-gpu">dozen</p>
                          </div>
                        </div>
                      </div>
                      
                      <p className="text-center text-xs sm:text-sm lg:text-base text-gray-600 mb-2 transform-gpu">
                        Inclusief design en registratie
                      </p>

                      {/* Profit card */}
                      <ProfitCard basePrice={pkg.basePrice} isCenter={isCenter} markup={markup} />

                      {/* CTA button */}
                      <button
                        className={`w-full font-bold py-2 sm:py-3 rounded-lg transition-all duration-300 mt-4 sm:mt-6 lg:mt-8 focus:outline-none focus:ring-2 focus:ring-offset-2 relative overflow-hidden group/btn transform-gpu text-sm sm:text-base
                        ${
                          isCenter
                            ? "bg-gradient-to-r from-[#AB8FE9] to-[#8EBBDD] text-white shadow-lg hover:shadow-2xl focus:ring-[#AB8FE9] hover:scale-105 hover:-translate-y-1"
                            : "bg-gradient-to-r from-gray-100 to-gray-200 text-gray-600 hover:from-[#AB8FE9]/10 hover:to-[#8EBBDD]/10 hover:text-[#AB8FE9] hover:border-[#AB8FE9]/30 border border-transparent hover:scale-102"
                        }
                      `}
                        disabled={false}
                        onClick={(e) => {
                          e.stopPropagation()
                          handleCardClick(index, pkg.url)
                        }}
                        aria-label={`${isCenter ? "Kies" : "Selecteer"} ${pkg.name}`}
                      >
                        {/* Shine effect */}
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full group-hover/btn:translate-x-full transition-transform duration-1000 ease-out" />

                        <span className="relative z-10 transform-gpu">
                          {isCenter ? "Kies dit pakket" : "Selecteer pakket"}
                        </span>

                        {isCenter && (
                          <div className="absolute inset-0 bg-gradient-to-r from-[#AB8FE9] to-[#8EBBDD] rounded-lg opacity-0 group-hover/btn:opacity-20 transition-opacity duration-300" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Pagination Dots - Mobile only, matching elegant-styles pattern */}
        <div className="flex justify-center gap-2 mt-6 mb-6 sm:mb-8 md:hidden">
          {packages.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`rounded-full transition-all duration-200 touch-target ${
                index === selectedIndex 
                  ? 'w-10 h-3 bg-gray-900 shadow-md' 
                  : 'w-3 h-3 bg-gray-500 hover:bg-gray-700'
              }`}
              style={{ minWidth: '32px', minHeight: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              aria-label={`Ga naar pakket ${index + 1}`}
            >
              <span className={`block rounded-full transition-all ${
                index === selectedIndex 
                  ? 'w-10 h-3 bg-gray-900' 
                  : 'w-3 h-3 bg-gray-500'
              }`}></span>
            </button>
          ))}
        </div>

        {/* Markup slider */}
        <div className="mb-6 sm:mb-12 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl border border-gray-200 shadow-sm p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 sm:mb-4 gap-3 sm:gap-2">
            <div>
              <label className="text-sm sm:text-sm lg:text-base font-semibold text-gray-700">Stel je verkoopprijs in</label>
              <p className="text-xs sm:text-xs lg:text-sm text-gray-500">Zie hoeveel winst je maakt</p>
            </div>
            <div className="sm:text-right">
              <p className="text-lg sm:text-lg lg:text-xl font-bold text-gray-900">{markup.toFixed(1)}× markup</p>
              <p className="text-xs sm:text-xs lg:text-sm text-gray-500">{((markup - 1) * 100).toFixed(0)}% winst</p>
            </div>
          </div>
          <div className="relative py-3 sm:py-1">
            <input
              type="range"
              min="2"
              max="3"
              step="0.1"
              value={markup}
              onChange={(e) => setMarkup(parseFloat(e.target.value))}
              className="w-full h-10 sm:h-4 md:h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider-thumb touch-manipulation"
              style={{
                background: `linear-gradient(to right, 
                  #10b981 0%, 
                  #10b981 ${((markup - 2.0) / 1.0) * 100}%, 
                  #e5e7eb ${((markup - 2.0) / 1.0) * 100}%, 
                  #e5e7eb 100%)`,
              }}
            />
            <style jsx>{`
              input[type="range"].slider-thumb {
                appearance: none;
                -webkit-appearance: none;
                -moz-appearance: none;
              }
              .slider-thumb::-webkit-slider-thumb {
                appearance: none;
                -webkit-appearance: none;
                height: 28px;
                width: 28px;
                background: #10b981;
                cursor: pointer;
                border-radius: 50%;
                border: 3px solid #ffffff;
                box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15);
              }
              .slider-thumb::-moz-range-thumb {
                appearance: none;
                -moz-appearance: none;
                height: 28px;
                width: 28px;
                background: #10b981;
                cursor: pointer;
                border-radius: 50%;
                border: 3px solid #ffffff;
                box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15);
              }
              @media (min-width: 640px) {
                .slider-thumb::-webkit-slider-thumb {
                  height: 20px;
                  width: 20px;
                  border: 2px solid #ffffff;
                }
                .slider-thumb::-moz-range-thumb {
                  height: 20px;
                  width: 20px;
                  border: 2px solid #ffffff;
                }
              }
              @media (min-width: 768px) {
                .slider-thumb::-webkit-slider-thumb {
                  height: 24px;
                  width: 24px;
                  border: 3px solid #ffffff;
                }
                .slider-thumb::-moz-range-thumb {
                  height: 24px;
                  width: 24px;
                  border: 3px solid #ffffff;
                }
              }
            `}</style>
            <div className="flex justify-between text-sm sm:text-xs lg:text-sm text-gray-500 mt-3 sm:mt-1">
              <span>2.0×</span>
              <span>2.5×</span>
              <span>3.0×</span>
            </div>
          </div>
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-6 sm:mb-8">
          <button
            onClick={() => (window.location.href = "https://salonid.com/shop")}
            className="flex-1 group bg-white hover:bg-gray-50 border-2 border-gray-300 hover:border-[#AB8FE9] rounded-lg p-3 sm:p-4 transition-all duration-300 shadow-sm hover:shadow-md text-center focus:outline-none focus:ring-2 focus:ring-[#AB8FE9] focus:ring-offset-2"
          >
            <span className="text-sm sm:text-base lg:text-lg font-semibold text-gray-900 group-hover:text-[#AB8FE9] transition-colors block">
              Liever zelf samenstellen
            </span>
            <span className="text-xs sm:text-sm lg:text-base text-gray-600">Bekijk onze combipacks vanaf €107,-</span>
          </button>
          <button
            onClick={() => (window.location.href = "https://salonid.com/products")}
            className="flex-1 group bg-white hover:bg-gray-50 border-2 border-gray-300 hover:border-[#AB8FE9] rounded-lg p-3 sm:p-4 transition-all duration-300 shadow-sm hover:shadow-md text-center focus:outline-none focus:ring-2 focus:ring-[#AB8FE9] focus:ring-offset-2"
          >
            <span className="text-sm sm:text-base lg:text-lg font-semibold text-gray-900 group-hover:text-[#AB8FE9] transition-colors block">
              Bekijk onze producten
            </span>
            <span className="text-xs sm:text-sm lg:text-base text-gray-600">Losse artikelen vanaf €107,-</span>
          </button>
        </div>

        {/* Timer and Dashboard Link */}
        <div className="text-center text-gray-600 mb-6">
          <p className="text-xs sm:text-sm lg:text-base mb-3 px-4 sm:px-0">
            Je design is opgeslagen. Je wordt over <span className="font-bold">{redirectCountdown}</span> seconden doorgestuurd naar je dashboard.
          </p>
        </div>
      </section>
    </SlideContainer>
  )
}