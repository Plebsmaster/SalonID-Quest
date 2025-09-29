"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Slider } from "@/components/ui/slider"
import {
  ChevronLeft,
  ChevronRight,
  Star,
  CheckCircle,
  Clock,
  Award,
  Sparkles,
  TrendingUp,
  Shield,
  Zap,
} from "lucide-react"
import type { StepProps } from "@/lib/form/steps"
import { getTypographyClasses } from "@/lib/typography"
import { cn } from "@/lib/utils"

const AnimatedNumber = ({ value, duration = 800 }: { value: number; duration?: number }) => {
  const [displayValue, setDisplayValue] = useState(value)
  const [isAnimating, setIsAnimating] = useState(false)

  useEffect(() => {
    if (value !== displayValue) {
      setIsAnimating(true)
      const startValue = displayValue
      const endValue = value
      const startTime = Date.now()
      const animate = () => {
        const elapsed = Date.now() - startTime
        const progress = Math.min(elapsed / duration, 1)
        const easeOut = 1 - Math.pow(1 - progress, 3)
        const currentValue = Math.round(startValue + (endValue - startValue) * easeOut)
        setDisplayValue(currentValue)
        if (progress < 1) {
          requestAnimationFrame(animate)
        } else {
          setIsAnimating(false)
        }
      }
      requestAnimationFrame(animate)
    }
  }, [value, displayValue, duration])

  return (
    <span className={`transition-all duration-200 ${isAnimating ? "scale-110 text-green-600" : ""}`}>
      €{displayValue}
    </span>
  )
}

export default function Slide1({ formData, updateFormData, onNext }: StepProps) {
  const [userName, setUserName] = useState("Welkom")
  const [currentTestimonial, setCurrentTestimonial] = useState(0)
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 })
  const [remainingSpots, setRemainingSpots] = useState(0)
  const [animatedStats, setAnimatedStats] = useState({ salons: 0, years: 2017, products: 0 })
  const [markup, setMarkup] = useState([2.5])
  const [animatingNumbers, setAnimatingNumbers] = useState(false)

  const testimonialRef = useRef<HTMLDivElement>(null)
  const statsRef = useRef<HTMLDivElement>(null)
  const sliderRef = useRef<HTMLDivElement>(null)
  const [statsAnimated, setStatsAnimated] = useState(false)
  const [sliderAnimated, setSliderAnimated] = useState(false)
  const productCounterRef = useRef<number>(0)

  const testimonials = [
    {
      text: "Binnen twee weken lagen onze eigen flessen in de salon—klanten waren meteen enthousiast.",
      author: "Sanne Jansen",
      salon: "Salon Lumi",
      image: "/slide1/testimonials/professional-woman-salon-owner.png",
    },
    {
      text: "Geen gedoe met ontwerp: ik vulde de vragenlijst in en kreeg een stijl die perfect past.",
      author: "Mehmet Kaya",
      salon: "Studio MK",
      image: "/slide1/testimonials/professional-man-salon-owner.png",
    },
    {
      text: "Door mijn eigen merk verkopen klanten minder online—ze komen terug naar míjn salon.",
      author: "Fleur de Vries",
      salon: "Atelier Fleur",
      image: "/slide1/testimonials/professional-woman-hair-stylist.png",
    },
  ]

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search)
    const nameParam = urlParams.get("name")
    if (nameParam) {
      setUserName(nameParam)
    } else {
      const storedName = localStorage.getItem("salonUserName")
      if (storedName) setUserName(storedName)
    }

    const today = new Date().toDateString()
    const storedDate = localStorage.getItem("spotsDate")
    const storedSpots = localStorage.getItem("remainingSpots")

    if (storedDate !== today || !storedSpots) {
      const randomSpots = Math.floor(Math.random() * 4) + 3
      setRemainingSpots(randomSpots)
      localStorage.setItem("remainingSpots", randomSpots.toString())
      localStorage.setItem("spotsDate", today)
    } else {
      setRemainingSpots(Number.parseInt(storedSpots))
    }
  }, [])

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date()
      const endOfWeek = new Date(now)
      endOfWeek.setDate(now.getDate() + (7 - now.getDay()))
      endOfWeek.setHours(23, 59, 59, 999)
      const difference = endOfWeek.getTime() - now.getTime()
      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60),
        })
      }
    }
    calculateTimeLeft()
    const timer = setInterval(calculateTimeLeft, 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTestimonial((prev) => (prev + 1) % testimonials.length)
    }, 5000)
    return () => clearInterval(interval)
  }, [testimonials.length])

  useEffect(() => {
    const storedCount = localStorage.getItem("productCount")
    const storedTime = localStorage.getItem("productCountTime")
    const now = Date.now()
    let startCount = 15000
    if (storedCount && storedTime) {
      const timeDiff = now - Number.parseInt(storedTime)
      const incrementsSinceLastVisit = Math.floor(timeDiff / 3000)
      startCount = Math.min(Number.parseInt(storedCount) + incrementsSinceLastVisit, 25000)
    }
    productCounterRef.current = startCount
    setAnimatedStats((prev) => ({ ...prev, products: startCount }))
    const productInterval = setInterval(() => {
      productCounterRef.current += 1
      setAnimatedStats((prev) => ({ ...prev, products: productCounterRef.current }))
      localStorage.setItem("productCount", productCounterRef.current.toString())
      localStorage.setItem("productCountTime", Date.now().toString())
    }, 3000)
    return () => clearInterval(productInterval)
  }, [])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !statsAnimated) {
            setStatsAnimated(true)
            let salonCount = 0
            const salonInterval = setInterval(() => {
              salonCount += 25
              if (salonCount >= 1000) {
                salonCount = 1000
                clearInterval(salonInterval)
              }
              setAnimatedStats((prev) => ({ ...prev, salons: salonCount }))
            }, 30)
            let yearCount = 2017
            const yearInterval = setInterval(() => {
              yearCount += 1
              if (yearCount >= 2024) {
                yearCount = 2024
                clearInterval(yearInterval)
              }
              setAnimatedStats((prev) => ({ ...prev, years: yearCount }))
            }, 200)
          }
        })
      },
      { threshold: 0.5 }
    )
    if (statsRef.current) observer.observe(statsRef.current)
    return () => observer.disconnect()
  }, [statsAnimated])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !sliderAnimated) {
            setSliderAnimated(true)
            setTimeout(() => {
              const startValue = 2.0
              const targetValue = 2.5
              const duration = 3000
              const startTime = Date.now()
              const animateSlider = () => {
                const elapsed = Date.now() - startTime
                const progress = Math.min(elapsed / duration, 1)
                const easeOut = 1 - Math.pow(1 - progress, 2)
                const currentValue = startValue + (targetValue - startValue) * easeOut
                setMarkup([currentValue])
                setAnimatingNumbers(true)
                if (progress < 1) {
                  requestAnimationFrame(animateSlider)
                } else {
                  setAnimatingNumbers(false)
                }
              }
              requestAnimationFrame(animateSlider)
            }, 1000)
          }
        })
      },
      { threshold: 0.3 }
    )
    if (sliderRef.current) observer.observe(sliderRef.current)
    return () => observer.disconnect()
  }, [sliderAnimated])

  const handleMarkupChange = (value: number[]) => {
    setMarkup(value)
    setAnimatingNumbers(true)
    setTimeout(() => {
      setAnimatingNumbers(false)
    }, 1000)
  }

  const calculateRevenue = (markupValue: number) => {
    const basePrice = 107
    return Math.round(basePrice * markupValue)
  }

  const calculateProfit = (markupValue: number) => {
    const revenue = calculateRevenue(markupValue)
    return revenue - 107
  }

  const handleCTAClick = () => {
    if (typeof window !== "undefined" && (window as any).dataLayer) {
      (window as any).dataLayer.push({ event: "start_questionnaire_clicked" })
    }
    onNext()
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      {/* Full-width top banner */}
      <div className="absolute top-0 left-0 right-0 bg-gradient-to-r from-[#AB8FE9] to-[#8EBBDD] text-white py-3 text-center text-sm z-30">
        <div className="flex items-center justify-center gap-2">
          <CheckCircle className="h-4 w-4" />
          <span className="font-medium">
            Exclusief voor salons · Geen online concurrentie · Gratis design inbegrepen
          </span>
        </div>
      </div>

      {/* Full-viewport hero section */}
      <div className="absolute inset-0 pt-12">
        {/* Background gradients */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-50 to-white"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(171,143,233,0.1),transparent_50%)]"></div>

        {/* Hero content */}
        <div className="relative z-20 flex flex-col min-h-screen pt-16">
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center w-full px-4">
              <div className="mb-8">
                <div className="w-28 h-28 mx-auto mb-6 bg-gradient-to-br from-[#AB8FE9] to-[#8EBBDD] rounded-full flex items-center justify-center shadow-2xl">
                  <Sparkles className="h-14 w-14 text-white" />
                </div>
              </div>

              <h1 className={cn(
                getTypographyClasses("heroTitle", { alignment: "center", removeSpacing: true }), 
                "mb-6 text-balance bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent"
              )}>
                {userName}, jouw salon. Jouw merk. Vandaag.
              </h1>

              <p className={cn(
                getTypographyClasses("leadParagraph", { alignment: "center" }), 
                "mb-10 max-w-3xl mx-auto text-pretty leading-relaxed"
              )}>
                Welkom bij de SalonID Designvragenlijst – meer dan 1000+ salons gingen je voor. Start nu en zet de stap naar je eigen, exclusieve productlijn.
              </p>

              <div className="mb-8">
                <Button
                  size="lg"
                  className="text-lg px-10 py-6 mb-4 bg-gradient-to-r from-[#AB8FE9] to-[#8EBBDD] hover:from-[#9B7FE6] hover:to-[#7EABDA] shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-200"
                  onClick={handleCTAClick}
                >
                  Start mijn designvragenlijst
                </Button>
                <div className={cn(getTypographyClasses("label", { removeSpacing: true }), "flex items-center justify-center gap-2 text-slate-500")}>
                  <Clock className="h-4 w-4" />
                  <span>Duurt 10–15 minuten</span>
                </div>
              </div>

              <p className={cn(getTypographyClasses("label", { alignment: "center", removeSpacing: true }), "max-w-2xl mx-auto text-slate-500")}>
                Je antwoorden bepalen het ontwerp dat wij voor je maken—volledig op maat.
              </p>
            </div>
          </div>

          {/* Stats section overlaid in hero */}
          <div ref={statsRef} className="py-20 px-4 bg-slate-50/95 backdrop-blur-sm">
            <div className="max-w-6xl mx-auto text-center">
              <h2 className={cn(getTypographyClasses("displayTitle", { alignment: "center" }), "mb-12 text-gray-900")}>
                Waarom salons voor SalonID kiezen
              </h2>

              <div className="grid md:grid-cols-3 gap-8 mb-16">
                <div className="flex flex-col items-center group">
                  <div className={cn(getTypographyClasses("statNumber", { removeSpacing: true }), "group-hover:scale-110 transition-transform text-[#AB8FE9]")}>
                    1000+
                  </div>
                  <div className={cn(getTypographyClasses("label", { alignment: "center", removeSpacing: true }), "text-gray-600")}>
                    Tevreden salons
                  </div>
                </div>
                <div className="flex flex-col items-center group">
                  <div className={cn(getTypographyClasses("statNumber", { removeSpacing: true }), "group-hover:scale-110 transition-transform text-[#AB8FE9]")}>
                    Sinds 2024
                  </div>
                  <div className={cn(getTypographyClasses("label", { alignment: "center", removeSpacing: true }), "text-gray-600")}>
                    Marktleider
                  </div>
                </div>
                <div className="flex flex-col items-center group">
                  <div className={cn(getTypographyClasses("statNumber", { removeSpacing: true }), "group-hover:scale-110 transition-transform text-[#AB8FE9]")}>
                    25.000+
                  </div>
                  <div className={cn(getTypographyClasses("label", { alignment: "center", removeSpacing: true }), "text-gray-600")}>
                    Producten verkocht
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
