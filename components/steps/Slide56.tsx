"use client"

import { useEffect, useState, useCallback, useRef, useMemo } from "react"
import { SlideContainer } from "@/components/ui/slide-container"
import { Package, ChevronLeft, ChevronRight, AlertCircle, ShoppingCart, Check, Milk } from "lucide-react"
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
    url: "https://salonid.com/shop?package=styling",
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
    url: "https://salonid.com/shop?package=retail",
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
    url: "https://salonid.com/shop?package=complete",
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

// Enhanced Profit Card matching Document 3 style
const ProfitCard = ({ basePrice, isCenter, markup }: { basePrice: number; isCenter: boolean; markup: number }) => {
  const revenue = useMemo(() => Math.round(basePrice * markup), [basePrice, markup])
  const profit = useMemo(() => revenue - basePrice, [revenue, basePrice])
  const animatedRevenue = useAnimatedCounter(revenue)
  const animatedProfit = useAnimatedCounter(profit)

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('nl-NL', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  return (
    <div className={`mt-4 sm:mt-6 transition-all duration-500 ${isCenter ? 'opacity-100 scale-100' : 'opacity-80 scale-95'}`}>
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-4 border border-green-200">
        <p className="text-sm font-medium text-green-800 mb-1">Jouw verkoopprijs</p>
        <p className="text-2xl font-bold text-green-700">
          {formatCurrency(animatedRevenue)}
        </p>
        <p className="text-sm text-green-600">
          Winst: {formatCurrency(animatedProfit)}
        </p>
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

      // Desktop/Tablet: 3D carousel effect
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
  const [orderStatus, setOrderStatus] = useState<any>(null)
  const [isCheckingOrder, setIsCheckingOrder] = useState(true)
  const [confettiInstance, setConfettiInstance] = useState<any>(null)

  const getInstance = useCallback((instance: any) => {
    setConfettiInstance(instance)
  }, [])
  const { submitForm } = useWizard()
  const router = useRouter()

  // Carousel state
  const [selectedIndex, setSelectedIndex] = useState(1) // Start with popular package (Retail)
  const [markup, setMarkup] = useState(2.5) // 2.5x markup
  const [redirectCountdown, setRedirectCountdown] = useState(30) // Default to 30s for no-order state
  const [isPaused, setIsPaused] = useState(false) // Allow pausing the countdown
  const [showAllOrders, setShowAllOrders] = useState(false) // Toggle for previous orders list

  // Touch/Swipe state for mobile navigation
  const [touchStart, setTouchStart] = useState<number | null>(null)
  const [touchEnd, setTouchEnd] = useState<number | null>(null)

  // Derived order status values
  const hasRealOrder = orderStatus?.hasRealOrder || false
  const hasSampleOrderOnly = orderStatus?.hasSampleOrderOnly || false
  const totalRealOrders = orderStatus?.totalRealOrders || 0
  const totalSampleOrders = orderStatus?.totalSampleOrders || 0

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
    if (confettiInstance?.confetti) {
      confettiInstance.confetti({
        ...opts,
        origin: { y: 0.7 },
        particleCount: Math.floor(200 * particleRatio),
      })
    }
  }, [confettiInstance])

  // Check order status on mount using the API route
  useEffect(() => {
    const checkOrderStatus = async () => {
      try {
        console.log('[Slide56] Checking order status via API...')
        const response = await fetch('/api/check-order-status', {
          method: 'GET',
          credentials: 'include', // Include cookies for session
        })

        if (!response.ok) {
          console.error('[Slide56] API error:', response.status)
          setOrderStatus({ hasValidOrder: false })
          setIsCheckingOrder(false)
          return
        }

        const data = await response.json()
        console.log('[Slide56] Order status response:', data)
        setOrderStatus(data)
      } catch (error) {
        console.error('[Slide56] Error checking order status:', error)
        setOrderStatus({ hasValidOrder: false })
      } finally {
        setIsCheckingOrder(false)
      }
    }
    checkOrderStatus()
  }, [])

  // Set different countdown times based on order status
  useEffect(() => {
    if (orderStatus !== null && !isCheckingOrder) {
      // 15 seconds for confirmed orders, 30 seconds for no order (to explore packages)
      setRedirectCountdown(orderStatus.hasValidOrder ? 15 : 30)
    }
  }, [orderStatus, isCheckingOrder])

  // Submit form data when order status is determined
  useEffect(() => {
    const submitQuestionnaireData = async () => {
      if (hasSubmittedData || isCheckingOrder || orderStatus === null) return

      try {
        setIsSubmittingData(true)
        await submitForm()
        setHasSubmittedData(true)

        // Trigger confetti on successful submission
        if (orderStatus.hasValidOrder) {
          makeShot(0.25, { spread: 60, startVelocity: 55, origin: { x: 0.1, y: 0.4 } })
          makeShot(0.2, { spread: 80, startVelocity: 50, origin: { x: 0.3, y: 0.5 } })
          makeShot(0.35, { spread: 120, decay: 0.91, scalar: 0.8, origin: { x: 0.5, y: 0.6 } })
          makeShot(0.2, { spread: 80, startVelocity: 50, origin: { x: 0.7, y: 0.5 } })
          makeShot(0.25, { spread: 60, startVelocity: 55, origin: { x: 0.9, y: 0.4 } })
        }
      } catch (error) {
        console.log("Form submission not completed:", error instanceof Error ? error.message : 'Unknown error')
        setSubmissionError("Er is een fout opgetreden bij het verzenden van je gegevens.")
      } finally {
        setIsSubmittingData(false)
      }
    }
    submitQuestionnaireData()
  }, [submitForm, hasSubmittedData, isCheckingOrder, orderStatus, makeShot])

  // Fire confetti for successful orders
  useEffect(() => {
    if (orderStatus?.hasValidOrder && confettiInstance?.confetti) {
      const fireConfetti = () => {
        if (confettiInstance?.confetti) {
          confettiInstance.confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#AB8FE9', '#8EBBDD', '#FF69B4', '#FFD700'],
          })
        }
      }

      setTimeout(fireConfetti, 500)
      setTimeout(fireConfetti, 1200)
      setTimeout(fireConfetti, 2000)
    }
  }, [orderStatus, confettiInstance])

  // Countdown timer for dashboard redirect
  useEffect(() => {
    if (hasSubmittedData && !submissionError && !isPaused) {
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
  }, [hasSubmittedData, submissionError, router, isPaused])

  // Handle package selection
  const handleSelectPackage = useCallback((packageUrl: string) => {
    window.location.href = packageUrl
  }, [])

  // Carousel navigation with timer reset
  const nextSlide = useCallback(() => {
    setSelectedIndex((prev) => (prev + 1) % packages.length)
    // Reset timer when user interacts
    if (!orderStatus?.hasValidOrder) {
      setRedirectCountdown(30)
      setIsPaused(false)
    }
  }, [orderStatus])

  const prevSlide = useCallback(() => {
    setSelectedIndex((prev) => (prev - 1 + packages.length) % packages.length)
    // Reset timer when user interacts
    if (!orderStatus?.hasValidOrder) {
      setRedirectCountdown(30)
      setIsPaused(false)
    }
  }, [orderStatus])

  const goToSlide = useCallback((index: number) => {
    setSelectedIndex(index)
    // Reset timer when user interacts
    if (!orderStatus?.hasValidOrder) {
      setRedirectCountdown(30)
      setIsPaused(false)
    }
  }, [orderStatus])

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

  // Handle card click with timer reset
  const handleCardClick = useCallback(
    (index: number, packageUrl: string) => {
      if (index === selectedIndex) {
        handleSelectPackage(packageUrl)
      } else {
        setSelectedIndex(index)
        // Reset timer when user interacts with cards
        if (!orderStatus?.hasValidOrder) {
          setRedirectCountdown(30)
          setIsPaused(false)
        }
      }
    },
    [selectedIndex, handleSelectPackage, orderStatus],
  )

  // Add CSS to prevent body horizontal scroll
  useEffect(() => {
    const originalOverflow = document.body.style.overflowX
    document.body.style.overflowX = 'hidden'

    return () => {
      document.body.style.overflowX = originalOverflow
    }
  }, [])

  // Loading state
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
  if (orderStatus?.hasValidOrder) {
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
            <div className="w-14 h-14 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4 bg-green-500 rounded-full flex items-center justify-center animate-bounce">
              <Check className="w-8 h-8 sm:w-10 sm:h-10 text-white" strokeWidth={3} />
            </div>
            {hasSampleOrderOnly ? (
              <>
                <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mb-2 sm:mb-3">Bedankt voor je sample bestelling!</h1>
                <p className="text-green-600 font-semibold text-base sm:text-lg mb-1 sm:mb-2">✅ Sample order ontvangen</p>
                <p className="text-gray-600 text-xs sm:text-sm lg:text-base px-4 sm:px-0">
                  We gaan aan de slag met je sample. Na ontvangst kun je een volledig pakket bestellen.
                </p>
              </>
            ) : (
              <>
                <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mb-2 sm:mb-3">Bedankt voor je bestelling!</h1>
                <p className="text-green-600 font-semibold text-base sm:text-lg mb-1 sm:mb-2">✅ Bestelling ontvangen</p>
                <p className="text-gray-600 text-xs sm:text-sm lg:text-base px-4 sm:px-0">
                  {orderStatus.totalOrders > 1 
                    ? 'Je bestelling wordt verwerkt met jouw bestaande merknaam'
                    : 'We zijn begonnen met de productie van jouw eigen merk'}
                </p>
              </>
            )}
          </div>

          {/* Success Box with Order Details */}
          <div className="bg-green-50 border-2 border-green-200 rounded-lg p-6 mb-8">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0">
                <Check className="w-8 h-8 text-green-600" />
              </div>
              <div className="flex-grow">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Bestelling {orderStatus.orderDetails?.order_number}
                </h3>
                <p className="text-gray-700 mb-4">
                  Je bestelling is ontvangen en wordt nu verwerkt.
                </p>

                {/* Order details if available */}
                {orderStatus.orderDetails && (
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div>
                      <p className="text-sm text-gray-500">Besteldatum:</p>
                      <p className="font-medium">
                        {new Date(orderStatus.orderDetails.created_at).toLocaleDateString('nl-NL')}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Totaalbedrag:</p>
                      <p className="font-medium">
                        {formatCurrency(parseFloat(orderStatus.orderDetails.total_price))}
                      </p>
                    </div>
                  </div>
                )}

                {/* What happens next timeline - show when it's the first real order (regardless of sample orders) */}
                {totalRealOrders === 1 && !hasSampleOrderOnly && (
                  <div className="mt-6">
                    <h4 className="text-base font-semibold text-gray-900 mb-4">Wat gebeurt er nu?</h4>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      {[
                        { title: "Design klaar maken", description: "2-3 werkdagen", status: "active" },
                        { title: "Contact opnemen", description: "Voor goedkeuring", status: "pending" },
                        { title: "Productie", description: "Na goedkeuring", status: "pending" },
                        { title: "Verzending", description: "Binnen 2 weken", status: "pending" },
                      ].map((step, index) => (
                        <div key={index} className="relative">
                          <div className={`p-3 rounded-lg border-2 ${
                            step.status === 'active' 
                              ? 'border-[#AB8FE9] bg-[#AB8FE9]/5' 
                              : 'border-gray-200 bg-gray-50'
                          }`}>
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center mb-2 text-xs font-bold ${
                              step.status === 'active' 
                                ? 'bg-[#AB8FE9] text-white' 
                                : 'bg-gray-300 text-gray-600'
                            }`}>
                              {index + 1}
                            </div>
                            <h5 className="font-semibold text-sm text-gray-900 mb-1">{step.title}</h5>
                            <p className="text-xs text-gray-600">{step.description}</p>
                          </div>
                          {index < 3 && (
                            <div className="hidden md:block absolute top-1/2 -right-2 transform -translate-y-1/2">
                              <ChevronRight className="w-4 h-4 text-gray-400" />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Show previous orders button when there are multiple orders */}
                {orderStatus.totalOrders > 1 && (
                  <div className="mt-4">
                    <button 
                      onClick={() => setShowAllOrders(!showAllOrders)}
                      className="text-[#AB8FE9] font-semibold hover:underline flex items-center gap-2"
                    >
                      {showAllOrders ? 'Verberg' : 'Bekijk je vorige bestellingen'}
                      <ChevronRight className={`w-4 h-4 transition-transform ${showAllOrders ? 'rotate-90' : ''}`} />
                    </button>

                    {showAllOrders && orderStatus.allOrders && (
                      <div className="mt-4 space-y-3">
                        {orderStatus.allOrders.slice(1).map((order: any) => (
                          <div key={order.orderId} className="bg-white border border-gray-200 rounded-lg p-4">
                            <div className="flex justify-between items-start">
                              <div>
                                <h4 className="font-semibold text-gray-900">
                                  Bestelling {order.order_number}
                                  {order.isSample && <span className="ml-2 text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded">Sample</span>}
                                </h4>
                                <p className="text-sm text-gray-600 mt-1">
                                  {new Date(order.created_at).toLocaleDateString('nl-NL')}
                                </p>
                              </div>
                              <p className="font-medium text-gray-900">
                                {formatCurrency(parseFloat(order.total_price))}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Dashboard Redirect */}
          <div className="text-center">
            <div className="inline-block bg-white border-2 border-gray-200 rounded-lg p-6 shadow-sm">
              <p className="text-gray-700 mb-3">
                Je wordt over <span className="font-bold text-[#AB8FE9]">{redirectCountdown}</span> seconden doorgestuurd naar je dashboard
              </p>
              <button
                onClick={() => setIsPaused(!isPaused)}
                className="px-6 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold rounded-lg transition-all"
              >
                {isPaused ? 'Hervat' : 'Pauzeer'}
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

        {/* 3D Carousel */}
        <div
          className="relative h-[580px] sm:h-[660px] lg:h-[800px] mt-8 sm:mt-16 lg:mt-24 mb-0 sm:mb-16 lg:mb-20 overflow-hidden"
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
                          <Package className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400 transform-gpu" />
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

        {/* Pagination Dots - Mobile only */}
        <div className="flex justify-center gap-2 mt-6 mb-8 md:hidden">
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

        {/* Markup slider - Now below carousel matching Document 3 style */}
        <div className="mb-8 sm:mb-12 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl border border-gray-200 shadow-sm p-5 sm:p-6 max-w-xl mx-auto">
          <div className="text-center mb-4">
            <label className="text-sm font-semibold text-gray-700 block mb-1">
              Bereken je winst
            </label>
            <p className="text-xs text-gray-500">
              Jouw markup: {markup.toFixed(1)}x
            </p>
          </div>
          <div className="mb-4">
            <input
              type="range"
              min="2"
              max="3"
              step="0.1"
              value={markup}
              onChange={(e) => {
                setMarkup(parseFloat(e.target.value))
                // Reset timer when user interacts with slider
                if (!orderStatus?.hasValidOrder) {
                  setRedirectCountdown(30)
                  setIsPaused(false)
                }
              }}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider-thumb"
              style={{
                background: `linear-gradient(to right, #AB8FE9 0%, #AB8FE9 ${((markup - 2.0) / 1.0) * 100}%, #E5E7EB ${((markup - 2.0) / 1.0) * 100}%, #E5E7EB 100%)`,
              }}
            />
            <div className="flex justify-between text-xs text-gray-500 mt-2">
              <span>2x</span>
              <span>3x</span>
            </div>
          </div>
          <style jsx>{`
            input[type="range"].slider-thumb {
              -webkit-appearance: none;
              appearance: none;
            }
            .slider-thumb::-webkit-slider-thumb {
              appearance: none;
              width: 20px;
              height: 20px;
              background: #AB8FE9;
              cursor: pointer;
              border-radius: 50%;
              border: 2px solid #ffffff;
              box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15);
            }
            .slider-thumb::-moz-range-thumb {
              width: 20px;
              height: 20px;
              background: #AB8FE9;
              cursor: pointer;
              border-radius: 50%;
              border: 2px solid #ffffff;
              box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15);
            }
          `}</style>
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

        {/* Timer and Pause Button */}
        <div className="text-center text-gray-600 mb-6">
          <p className="text-xs sm:text-sm lg:text-base mb-3 px-4 sm:px-0">
            Je design is opgeslagen. Je wordt over <span className="font-bold text-[#AB8FE9]">{redirectCountdown}</span> seconden doorgestuurd naar je dashboard.
          </p>
          <button
            onClick={() => setIsPaused(!isPaused)}
            className="px-6 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold rounded-lg transition-all text-sm"
          >
            {isPaused ? 'Hervat' : 'Pauzeer'}
          </button>
        </div>
      </section>
    </SlideContainer>
  )
}