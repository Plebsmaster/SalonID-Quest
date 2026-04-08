"use client"

import { useEffect, useState, useCallback, useRef, useMemo } from "react"
import { Package, ChevronLeft, ChevronRight, AlertCircle, ShoppingCart, Check, Milk, FileText, ImageIcon } from "lucide-react"
import PdfViewer from "./PdfViewer"
import ReactCanvasConfetti from "react-canvas-confetti"
import { resolveOrderScenario, type OrderStatus } from "@/lib/orders/order-scenarios"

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

      let easeValue
      if (progress < 0.8) {
        easeValue = Math.pow(progress / 0.8, 2) * 0.9
      } else {
        const finalProgress = (progress - 0.8) / 0.2
        easeValue = 0.9 + 0.1 * (1 - Math.pow(1 - finalProgress, 3))
      }

      const current = startValue + (endValue - startValue) * easeValue
      setDisplayValue(current)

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
    url: "https://salonid.com/products/startpakket-styling-compleet-salonid",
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
    url: "https://salonid.com/products/startpakket-retail-compleet-salonid",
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
    url: "https://salonid.com/products/startpakket-salon-retail-salonid",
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

// Enhanced Profit Card with green style and responsive sizing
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

interface DesignFile {
  name: string
  url: string
  size: number
  created_at: string
  barcode: string
  productName: string | null
}

interface ClientDashboardProps {
  clientData: any
  orderStatus: any
  designResponse: any
}

export function ClientDashboard({ clientData, orderStatus, designResponse }: ClientDashboardProps) {
  const [selectedIndex, setSelectedIndex] = useState(1)
  const [markup, setMarkup] = useState(2.5)
  const [showAllOrders, setShowAllOrders] = useState(false)
  const [touchStart, setTouchStart] = useState<number | null>(null)
  const [touchEnd, setTouchEnd] = useState<number | null>(null)
  const [confettiInstance, setConfettiInstance] = useState<any>(null)
  const [isRestarting, setIsRestarting] = useState(false)
  const [designFiles, setDesignFiles] = useState<DesignFile[]>([])
  const [designEmailSent, setDesignEmailSent] = useState(false)
  const [loadingDesignFiles, setLoadingDesignFiles] = useState(true)
  const [currentPdfIndex, setCurrentPdfIndex] = useState(0)
  const [designStatus, setDesignStatus] = useState<'afwachten' | 'goedgekeurd' | 'afgekeurd'>('afwachten')
  const [showRejectModal, setShowRejectModal] = useState(false)
  const [rejectFeedback, setRejectFeedback] = useState('')
  const [isSubmittingStatus, setIsSubmittingStatus] = useState(false)

  useEffect(() => {
    const fetchDesignFiles = async () => {
      try {
        const response = await fetch('/api/client/design-files')
        if (response.ok) {
          const data = await response.json()
          setDesignFiles(data.files || [])
          setDesignEmailSent(data.design_email_sent || false)
        }
      } catch (error) {
        console.error('Failed to fetch design files:', error)
      } finally {
        setLoadingDesignFiles(false)
      }
    }

    const fetchDesignStatus = async () => {
      try {
        const response = await fetch('/api/client/design-status')
        if (response.ok) {
          const data = await response.json()
          setDesignStatus(data.design_status || 'afwachten')
        }
      } catch (error) {
        console.error('Failed to fetch design status:', error)
      }
    }

    fetchDesignFiles()
    fetchDesignStatus()
  }, [])

  const isLoadingOrder = orderStatus === null || orderStatus === undefined
  const hasOrder = orderStatus?.hasValidOrder || false

  const scenarioResult = useMemo(() => {
    if (!hasOrder || !orderStatus) return null
    return resolveOrderScenario(orderStatus as OrderStatus)
  }, [hasOrder, orderStatus])

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('nl-NL', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount)
  }

  const handleApproveDesign = async () => {
    console.log('[ClientDashboard] handleApproveDesign called')
    setIsSubmittingStatus(true)
    try {
      console.log('[ClientDashboard] Sending approve request...')
      const response = await fetch('/api/client/design-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'goedgekeurd' })
      })
      console.log('[ClientDashboard] Approve response status:', response.status)
      const data = await response.json()
      console.log('[ClientDashboard] Approve response data:', data)
      
      if (response.ok && data.success) {
        setDesignStatus('goedgekeurd')
        console.log('[ClientDashboard] Design approved successfully')
      } else {
        console.error('[ClientDashboard] Approve failed:', data.message)
        alert(`Fout bij goedkeuren: ${data.message || 'Onbekende fout'}`)
      }
    } catch (error) {
      console.error('[ClientDashboard] Failed to approve design:', error)
      alert('Er is een fout opgetreden bij het goedkeuren. Probeer het opnieuw.')
    } finally {
      setIsSubmittingStatus(false)
    }
  }

  const handleRejectDesign = async () => {
    console.log('[ClientDashboard] handleRejectDesign called, feedback:', rejectFeedback)
    if (!rejectFeedback.trim()) {
      console.log('[ClientDashboard] Reject blocked - no feedback provided')
      return
    }
    setIsSubmittingStatus(true)
    try {
      console.log('[ClientDashboard] Sending reject request...')
      const response = await fetch('/api/client/design-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'afgekeurd', feedback: rejectFeedback })
      })
      console.log('[ClientDashboard] Reject response status:', response.status)
      const data = await response.json()
      console.log('[ClientDashboard] Reject response data:', data)
      
      if (response.ok && data.success) {
        setDesignStatus('afgekeurd')
        setShowRejectModal(false)
        setRejectFeedback('')
        console.log('[ClientDashboard] Design rejected successfully')
      } else {
        console.error('[ClientDashboard] Reject failed:', data.message)
        alert(`Fout bij afkeuren: ${data.message || 'Onbekende fout'}`)
      }
    } catch (error) {
      console.error('[ClientDashboard] Failed to reject design:', error)
      alert('Er is een fout opgetreden bij het afkeuren. Probeer het opnieuw.')
    } finally {
      setIsSubmittingStatus(false)
    }
  }

  const getInstance = useCallback((instance: any) => {
    setConfettiInstance(instance)
  }, [])

  useEffect(() => {
    if (hasOrder && confettiInstance) {
      const fireConfetti = () => {
        if (confettiInstance.confetti) {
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
  }, [hasOrder, confettiInstance])

  const nextSlide = useCallback(() => {
    setSelectedIndex((prev) => (prev + 1) % packages.length)
  }, [])

  const prevSlide = useCallback(() => {
    setSelectedIndex((prev) => (prev - 1 + packages.length) % packages.length)
  }, [])

  const goToSlide = useCallback((index: number) => {
    setSelectedIndex(index)
  }, [])

  const getCardTransform = useMemo(() => {
    return (index: number) => {
      let position = index - selectedIndex
      if (position > 1) position -= packages.length
      if (position < -1) position += packages.length

      const isMobile = typeof window !== "undefined" && window.innerWidth < 640
      const isTablet = typeof window !== "undefined" && window.innerWidth < 1024

      if (isMobile) {
        if (position === 0) {
          return {
            transform: `translateX(-50%) translateY(-50%)`,
            opacity: 1,
            zIndex: 30,
            pointerEvents: "auto" as const,
          }
        }
        const offscreen = position < 0 ? "calc(-50% - 120vw)" : "calc(-50% + 120vw)"
        return {
          transform: `translateX(${offscreen}) translateY(-50%)`,
          opacity: 0,
          zIndex: 10,
          pointerEvents: "none" as const,
        }
      }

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
      return {
        transform: "translateX(-50%) translateY(-50%) translateZ(-300px) scale(0.5)",
        opacity: 0,
        zIndex: 10,
        pointerEvents: "none" as const,
      }
    }
  }, [selectedIndex])

  const handleSelectPackage = useCallback((packageUrl: string) => {
    window.open(packageUrl, '_blank', 'noopener,noreferrer')
  }, [])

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

  const handleRestart = useCallback(async () => {
    if (!confirm('Weet je zeker dat je je design wilt verwijderen en opnieuw wilt beginnen?')) {
      return
    }

    setIsRestarting(true)
    
    try {
      const response = await fetch('/api/design-response/delete', {
        method: 'DELETE',
      })

      if (response.ok) {
        // Redirect to email slide to restart questionnaire
        window.location.href = '/?step=email'
      } else {
        alert('Er is een fout opgetreden bij het verwijderen van je design. Probeer het opnieuw.')
      }
    } catch (error) {
      console.error('Error restarting design:', error)
      alert('Er is een fout opgetreden. Probeer het opnieuw.')
    } finally {
      setIsRestarting(false)
    }
  }, [])

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    setTouchEnd(null)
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
    const isMobile = window.innerWidth < 768

    if (isMobile) {
      if (isLeftSwipe) {
        nextSlide()
      } else if (isRightSwipe) {
        prevSlide()
      }
    }

    setTouchStart(null)
    setTouchEnd(null)
  }, [touchStart, touchEnd, nextSlide, prevSlide])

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

  return (
    <div className="w-full">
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
        {isLoadingOrder ? (
          <div className="text-center mb-6 sm:mb-8 mt-8 sm:mt-12 lg:mt-16">
            <div className="w-14 h-14 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4">
              <div className="animate-spin rounded-full h-full w-full border-b-2 border-[#AB8FE9]"></div>
            </div>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mb-2 sm:mb-3">
              Dashboard laden...
            </h1>
            <p className="text-gray-600 text-xs sm:text-sm lg:text-base px-4 sm:px-0">
              Even geduld
            </p>
          </div>
        ) : (
          <>
            <div className="text-center mb-6 sm:mb-8 mt-8 sm:mt-12 lg:mt-16">
              {hasOrder && scenarioResult ? (
                <>
                  <div className="w-14 h-14 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4 bg-green-500 rounded-full flex items-center justify-center animate-bounce">
                    <Check className="w-8 h-8 sm:w-10 sm:h-10 text-white" strokeWidth={3} />
                  </div>
                  <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mb-2 sm:mb-3">
                    {scenarioResult.scenario === 'single_sample_order' || scenarioResult.scenario === 'multiple_all_sample'
                      ? 'Bedankt voor je sample order!'
                      : 'Bedankt voor je bestelling!'}
                  </h1>
                  <p className="text-green-600 font-semibold text-base sm:text-lg mb-1 sm:mb-2">✅ Bestelling ontvangen</p>
                  <p className="text-gray-600 text-xs sm:text-sm lg:text-base px-4 sm:px-0">
                    {scenarioResult.message}
                  </p>
                </>
              ) : (
                <>
                  <div className="w-14 h-14 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4 bg-[#AB8FE9] rounded-full flex items-center justify-center animate-pulse">
                    <AlertCircle className="w-8 h-8 sm:w-10 sm:h-10 text-white" strokeWidth={2} />
                  </div>
                  <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mb-2 sm:mb-3">Je design is klaar!</h1>
                  <p className="text-[#AB8FE9] font-semibold text-base sm:text-lg mb-1 sm:mb-2">⚠️ Nog geen bestelling geplaatst</p>
                  <p className="text-gray-600 text-xs sm:text-sm lg:text-base px-4 sm:px-0">Kies een pakket of bestel een product zodat wij kunnen starten</p>
                </>
              )}
            </div>

            {designEmailSent && (
              <div className="bg-gradient-to-r from-purple-50 to-violet-50 border-2 border-[#AB8FE9]/30 rounded-2xl p-6 sm:p-8 mb-6 sm:mb-8">
                <div className="flex items-center gap-3 mb-4 sm:mb-6">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-[#8B5CF6] to-[#AB8FE9] rounded-xl flex items-center justify-center shadow-lg">
                    <ImageIcon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-gray-900">Jouw Designs</h2>
                    <p className="text-sm text-gray-600">Bekijk je gepersonaliseerde ontwerpen</p>
                  </div>
                </div>
                
                {designFiles.length > 0 ? (
                  <div className="space-y-4">
                    <div className="text-center mb-2">
                      <h3 className="font-semibold text-gray-900 text-base sm:text-lg">
                        {designFiles[currentPdfIndex]?.productName || designFiles[currentPdfIndex]?.name?.replace(/\.pdf$/i, '')}
                      </h3>
                    </div>
                    
                    <div className="relative max-w-sm mx-auto flex items-center justify-center">
                      <PdfViewer
                        url={designFiles[currentPdfIndex]?.url}
                        title={designFiles[currentPdfIndex]?.productName || designFiles[currentPdfIndex]?.name || "Design PDF"}
                        width={280}
                        onPrevious={designFiles.length > 1 ? () => setCurrentPdfIndex(prev => Math.max(0, prev - 1)) : undefined}
                        onNext={designFiles.length > 1 ? () => setCurrentPdfIndex(prev => Math.min(designFiles.length - 1, prev + 1)) : undefined}
                        hasPrevious={currentPdfIndex > 0}
                        hasNext={currentPdfIndex < designFiles.length - 1}
                        currentIndex={currentPdfIndex}
                        totalCount={designFiles.length}
                      />
                      
                      {designFiles.length > 1 && (
                        <>
                          <button
                            onClick={() => setCurrentPdfIndex(prev => Math.max(0, prev - 1))}
                            disabled={currentPdfIndex === 0}
                            className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 hover:bg-white rounded-full shadow-lg flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed transition-all z-10"
                          >
                            <ChevronLeft className="w-5 h-5 text-gray-700" />
                          </button>
                          <button
                            onClick={() => setCurrentPdfIndex(prev => Math.min(designFiles.length - 1, prev + 1))}
                            disabled={currentPdfIndex === designFiles.length - 1}
                            className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 hover:bg-white rounded-full shadow-lg flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed transition-all z-10"
                          >
                            <ChevronRight className="w-5 h-5 text-gray-700" />
                          </button>
                        </>
                      )}
                    </div>

                    {designFiles.length > 1 && (
                      <div className="flex items-center justify-center gap-3 px-2">
                        <span className="text-sm text-gray-500">
                          {currentPdfIndex + 1} / {designFiles.length}
                        </span>
                        <div className="flex gap-1.5">
                          {designFiles.map((_, index) => (
                            <button
                              key={index}
                              onClick={() => setCurrentPdfIndex(index)}
                              className={`w-2.5 h-2.5 rounded-full transition-all ${
                                index === currentPdfIndex
                                  ? "bg-[#AB8FE9] scale-110"
                                  : "bg-gray-300 hover:bg-gray-400"
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    )}

                    {designStatus === 'afwachten' && designEmailSent && designFiles.length > 0 && (
                      <div className="mt-6 space-y-4">
                        <p className="text-center text-sm text-gray-600">
                          Bekijk je designs en laat ons weten wat je ervan vindt
                        </p>
                        <div className="flex justify-center gap-3">
                          <button
                            onClick={handleApproveDesign}
                            disabled={isSubmittingStatus}
                            className="px-6 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center gap-2"
                          >
                            <Check className="w-4 h-4" />
                            Goedkeuren
                          </button>
                          <button
                            onClick={() => setShowRejectModal(true)}
                            disabled={isSubmittingStatus}
                            className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center gap-2"
                          >
                            <AlertCircle className="w-4 h-4" />
                            Afkeuren
                          </button>
                        </div>
                      </div>
                    )}

                    {designStatus === 'goedgekeurd' && (
                      <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg text-center">
                        <div className="flex items-center justify-center gap-2 text-green-700 font-medium">
                          <Check className="w-5 h-5" />
                          Je hebt de designs goedgekeurd
                        </div>
                        <p className="text-sm text-green-600 mt-1">Bedankt voor je feedback!</p>
                      </div>
                    )}

                    {designStatus === 'afgekeurd' && (
                      <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg text-center">
                        <div className="flex items-center justify-center gap-2 text-red-700 font-medium">
                          <AlertCircle className="w-5 h-5" />
                          Je hebt feedback gegeven
                        </div>
                        <p className="text-sm text-red-600 mt-1">We nemen zo snel mogelijk contact met je op</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <div className="w-16 h-16 mx-auto mb-4 bg-[#AB8FE9]/10 rounded-full flex items-center justify-center">
                      <FileText className="w-8 h-8 text-[#AB8FE9]" />
                    </div>
                    <p className="text-gray-600 font-medium">Je design bestanden worden nog voorbereid</p>
                    <p className="text-gray-500 text-sm mt-1">Zodra ze klaar zijn, kun je ze hier bekijken</p>
                  </div>
                )}
              </div>
            )}

            {!hasOrder && (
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
            )}

            {!hasOrder && (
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

                <div 
                  className="relative w-full h-full overflow-x-hidden" 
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
                            {pkg.popular && (
                              <div
                                className={`text-center mb-3 transition-all duration-300 transform-gpu ${isCenter ? "opacity-100 scale-100" : "opacity-60 scale-90"}`}
                              >
                                <span className="bg-gradient-to-r from-[#AB8FE9] to-[#8EBBDD] text-white px-6 py-1.5 rounded-full text-sm font-bold shadow-lg whitespace-nowrap inline-block hover:shadow-xl hover:scale-105 transition-all duration-300 transform-gpu">
                                  MEEST GEKOZEN
                                </span>
                              </div>
                            )}

                            {pkg.premium && (
                              <div
                                className={`text-center mb-3 transition-all duration-300 transform-gpu ${isCenter ? "opacity-100 scale-100" : "opacity-60 scale-90"}`}
                              >
                                <span className="relative bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-6 py-1.5 rounded-full text-sm font-bold shadow-lg whitespace-nowrap inline-flex items-center overflow-hidden hover:shadow-xl hover:scale-105 transition-all duration-300 transform-gpu">
                                  <span className="animate-shimmer-pill absolute inset-0 w-2/5 bg-gradient-to-r from-transparent via-white/40 to-transparent skew-x-12 pointer-events-none" />
                                  💎 MAXIMALE WINST
                                </span>
                              </div>
                            )}

                            <div className="text-center mb-2 sm:mb-4">
                              <h3 className="text-base sm:text-xl lg:text-3xl font-bold text-gray-900 mb-0.5 sm:mb-1 transform-gpu">{pkg.name}</h3>
                              <p className="text-[11px] sm:text-sm lg:text-base text-gray-600 transform-gpu">{pkg.tagline}</p>
                            </div>

                            <div className="text-center mb-2 sm:mb-4">
                              <p className="text-[10px] sm:text-xs lg:text-sm text-gray-500 uppercase tracking-wide transform-gpu">Je investering:</p>
                              <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 transform-gpu">
                                {formatCurrency(pkg.basePrice)}
                              </p>
                            </div>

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

                            <ProfitCard basePrice={pkg.basePrice} isCenter={isCenter} markup={markup} />

                            {isCenter ? (
                              <a
                                href={pkg.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="block w-full font-bold py-2 sm:py-3 rounded-lg transition-all duration-300 mt-4 sm:mt-6 lg:mt-8 focus:outline-none focus:ring-2 focus:ring-offset-2 relative overflow-hidden group/btn transform-gpu text-sm sm:text-base text-center bg-gradient-to-r from-[#AB8FE9] to-[#8EBBDD] text-white shadow-lg hover:shadow-2xl focus:ring-[#AB8FE9] hover:scale-105 hover:-translate-y-1"
                                aria-label={`Kies ${pkg.name}`}
                                onClick={(e) => e.stopPropagation()}
                              >
                                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full group-hover/btn:translate-x-full transition-transform duration-1000 ease-out" />
                                <span className="relative z-10 transform-gpu">Kies dit pakket</span>
                                <div className="absolute inset-0 bg-gradient-to-r from-[#AB8FE9] to-[#8EBBDD] rounded-lg opacity-0 group-hover/btn:opacity-20 transition-opacity duration-300" />
                              </a>
                            ) : (
                              <button
                                className="w-full font-bold py-2 sm:py-3 rounded-lg transition-all duration-300 mt-4 sm:mt-6 lg:mt-8 focus:outline-none focus:ring-2 focus:ring-offset-2 relative overflow-hidden group/btn transform-gpu text-sm sm:text-base bg-gradient-to-r from-gray-100 to-gray-200 text-gray-600 hover:from-[#AB8FE9]/10 hover:to-[#8EBBDD]/10 hover:text-[#AB8FE9] hover:border-[#AB8FE9]/30 border border-transparent hover:scale-102"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  handleCardClick(index, pkg.url)
                                }}
                                aria-label={`Selecteer ${pkg.name}`}
                              >
                                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full group-hover/btn:translate-x-full transition-transform duration-1000 ease-out" />
                                <span className="relative z-10 transform-gpu">Selecteer pakket</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {!hasOrder && (
              <>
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
                    />
                  ))}
                </div>

                {/* Markup slider - Now below carousel */}
                <div className="mb-8 sm:mb-12 max-w-xl mx-auto">
                  <div className="text-center mb-4">
                    <p className="text-sm font-semibold text-gray-700">Bereken je winst</p>
                    <p className="text-xs text-gray-500">Stel je verkoopprijs in (markup)</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm text-gray-600 w-12 text-right">2.0x</span>
                    <input
                      type="range"
                      min="2.0"
                      max="3.5"
                      step="0.1"
                      value={markup}
                      onChange={(e) => setMarkup(parseFloat(e.target.value))}
                      className="flex-1 slider-thumb"
                      style={{
                        background: `linear-gradient(to right, #AB8FE9 0%, #AB8FE9 ${((markup - 2.0) / 1.5) * 100}%, #E5E7EB ${((markup - 2.0) / 1.5) * 100}%, #E5E7EB 100%)`,
                      }}
                    />
                    <span className="text-sm text-gray-600 w-12">{markup.toFixed(1)}x</span>
                  </div>
                  <div className="text-center mt-2">
                    <p className="text-xs text-gray-500">
                      Verkoop voor <span className="font-semibold text-[#AB8FE9]">{markup.toFixed(1)}x</span> je inkoop
                    </p>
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
                    onClick={() => window.open("https://salonid.com/collections/combipacks", '_blank', 'noopener,noreferrer')}
                    className="flex-1 group bg-white hover:bg-gray-50 border-2 border-gray-300 hover:border-[#AB8FE9] rounded-lg p-3 sm:p-4 transition-all duration-300 shadow-sm hover:shadow-md text-center focus:outline-none focus:ring-2 focus:ring-[#AB8FE9] focus:ring-offset-2"
                  >
                    <span className="text-sm sm:text-base lg:text-lg font-semibold text-gray-900 group-hover:text-[#AB8FE9] transition-colors block">
                      Liever zelf samenstellen
                    </span>
                    <span className="text-xs sm:text-sm lg:text-base text-gray-600">Bekijk onze combipacks vanaf €107,-</span>
                  </button>
                  <button
                    onClick={() => window.open("https://salonid.com/products", '_blank', 'noopener,noreferrer')}
                    className="flex-1 group bg-white hover:bg-gray-50 border-2 border-gray-300 hover:border-[#AB8FE9] rounded-lg p-3 sm:p-4 transition-all duration-300 shadow-sm hover:shadow-md text-center focus:outline-none focus:ring-2 focus:ring-[#AB8FE9] focus:ring-offset-2"
                  >
                    <span className="text-sm sm:text-base lg:text-lg font-semibold text-gray-900 group-hover:text-[#AB8FE9] transition-colors block">
                      Bekijk onze producten
                    </span>
                    <span className="text-xs sm:text-sm lg:text-base text-gray-600">Losse artikelen vanaf €107,-</span>
                  </button>
                </div>
              </>
            )}

            {hasOrder && orderStatus?.orderDetails && (
              <div className="mt-8">
                <div className="bg-green-50 border-2 border-green-200 rounded-lg p-6">
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0">
                      <Check className="w-8 h-8 text-green-600" />
                    </div>
                    <div className="flex-grow">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        Bestelling {orderStatus.orderDetails.order_number}
                      </h3>
                      <p className="text-gray-700 mb-4">
                        Je bestelling is ontvangen en wordt nu verwerkt.
                      </p>
                      <div className="grid grid-cols-2 gap-4">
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
                    </div>
                  </div>
                </div>

                {scenarioResult?.showTimeline && (
                  <div className="mt-12">
                    <h3 className="text-xl font-bold text-gray-900 mb-6">Wat gebeurt er nu?</h3>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                      {[
                        { title: "Design klaar maken", description: "2-3 werkdagen", status: "active" },
                        { title: "Contact opnemen", description: "Voor goedkeuring", status: "pending" },
                        { title: "Productie", description: "Na goedkeuring", status: "pending" },
                        { title: "Verzending", description: "Binnen 2 weken", status: "pending" },
                      ].map((step, index) => (
                        <div key={index} className="relative">
                          <div className={`p-4 rounded-lg border-2 ${
                            step.status === 'active' 
                              ? 'border-[#AB8FE9] bg-[#AB8FE9]/5' 
                              : 'border-gray-200 bg-gray-50'
                          }`}>
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center mb-3 ${
                              step.status === 'active' 
                                ? 'bg-[#AB8FE9] text-white' 
                                : 'bg-gray-300 text-gray-600'
                            }`}>
                              {index + 1}
                            </div>
                            <h4 className="font-semibold text-gray-900 mb-1">{step.title}</h4>
                            <p className="text-sm text-gray-600">{step.description}</p>
                          </div>
                          {index < 3 && (
                            <div className="hidden md:block absolute top-1/2 -right-3 transform -translate-y-1/2">
                              <ChevronRight className="w-6 h-6 text-gray-400" />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {scenarioResult?.showOrdersButton && orderStatus.totalOrders > 1 && (
                  <div className="mt-4">
                    <button 
                      onClick={() => setShowAllOrders(!showAllOrders)}
                      className="text-[#AB8FE9] font-semibold hover:underline flex items-center gap-2"
                    >
                      {showAllOrders ? 'Verberg' : 'Bekijk je eerdere bestellingen'}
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
                                  {order.isSample && (
                                    <span className="ml-2 text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full">Sample</span>
                                  )}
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
            )}

            {/* Restart Design Button - Only show when unlocked */}
            {designResponse?.status === 'unlocked' && (
              <div className="mt-12 mb-6">
                <button
                  onClick={handleRestart}
                  disabled={isRestarting}
                  className="w-full md:w-auto px-6 py-3 bg-gradient-to-r from-[#AB8FE9] to-[#C5A8FF] text-white font-semibold rounded-lg shadow-md hover:shadow-lg hover:from-[#9A7FD9] hover:to-[#B598EF] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isRestarting ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span>
                      Bezig met verwijderen...
                    </span>
                  ) : (
                    'Opnieuw beginnen met design'
                  )}
                </button>
                <p className="mt-2 text-sm text-gray-600">
                  Verwijder je huidige design en begin opnieuw met de vragenlijst
                </p>
              </div>
            )}

            <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Je gegevens</h3>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-500">Naam:</p>
                    <p className="font-medium">{clientData.firstName} {clientData.lastName}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Email:</p>
                    <p className="font-medium">{clientData.email}</p>
                  </div>
                  {clientData.phone && (
                    <div>
                      <p className="text-sm text-gray-500">Telefoon:</p>
                      <p className="font-medium">{clientData.phone}</p>
                    </div>
                  )}
                  {clientData.company && (
                    <div>
                      <p className="text-sm text-gray-500">Bedrijf:</p>
                      <p className="font-medium">{clientData.company}</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Design</h3>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-500">Status:</p>
                    <p className={`font-medium ${
                      designResponse?.status === 'locked' ? 'text-red-600' : 
                      designResponse?.status === 'unlocked' ? 'text-green-600' : 
                      'text-gray-600'
                    }`}>
                      {designResponse?.status === 'locked' ? 'Vergrendeld' : 
                       designResponse?.status === 'unlocked' ? 'Ontgrendeld' : 
                       'In bewerking'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Aangemaakt op:</p>
                    <p className="font-medium">
                      {designResponse ? new Date(designResponse.created_at).toLocaleDateString('nl-NL') : '-'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Bestelling:</p>
                    <p className={`font-medium ${hasOrder ? 'text-green-600' : 'text-orange-600'}`}>
                      {hasOrder ? 'Bestelling ontvangen' : 'Wachten op bestelling'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </section>

      {showRejectModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-md w-full shadow-2xl">
            <h3 className="text-lg font-bold text-gray-900 mb-2">Design Afkeuren</h3>
            <p className="text-sm text-gray-600 mb-4">
              Laat ons weten wat je graag anders zou willen zien
            </p>
            <textarea
              value={rejectFeedback}
              onChange={(e) => setRejectFeedback(e.target.value)}
              placeholder="Beschrijf je feedback..."
              className="w-full h-32 p-3 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-[#AB8FE9] focus:border-transparent"
            />
            <div className="flex justify-end gap-3 mt-4">
              <button
                onClick={() => {
                  setShowRejectModal(false)
                  setRejectFeedback('')
                }}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 font-medium"
              >
                Annuleren
              </button>
              <button
                onClick={handleRejectDesign}
                disabled={!rejectFeedback.trim() || isSubmittingStatus}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium disabled:opacity-50"
              >
                {isSubmittingStatus ? 'Verzenden...' : 'Verstuur Feedback'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}