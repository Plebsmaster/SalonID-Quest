"use client"

import React, { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Slider } from "@/components/ui/slider"
import { SlideContainer } from "@/components/ui/slide-container"
import useEmblaCarousel from "embla-carousel-react"
import { motion } from "framer-motion"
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
  Users,
  Package,
  Check,
  HelpCircle,
} from "lucide-react"
import type { StepProps } from "@/lib/form/steps"
import { getTypographyClasses } from "@/lib/typography"
import { usePreloadNextSteps } from "@/lib/hooks/useImagePreload"
import { cn } from "@/lib/utils"
import { ThreeColumnTestimonials } from "@/components/ui/three-column-testimonials"
import { ScrollFadeUp, StaggerContainer, StaggerItem } from "@/components/ui/scroll-fade-up"
import { PremiumBenefitCard } from "@/components/ui/premium-benefit-card"
import { MobileBenefitCard } from "@/components/ui/mobile-benefit-card"
import { BenefitsGrid } from "@/components/ui/marketing/benefits-grid"
import { TypewriterEffect } from "@/components/ui/typewriter-effect"
import { MovingImagesColumns, MobileMovingGallery } from "@/components/ui/moving-images-gallery"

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
    <span className={cn("transition-all duration-200", isAnimating && "scale-110 text-green-600")}>€{displayValue}</span>
  )
}

export default function Slide1({ formData, updateFormData, onNext }: StepProps) {
  // Fade animation state - start visible to ensure content is shown immediately
  const [fadeState, setFadeState] = React.useState<'visible' | 'fading-out' | 'fading-in'>('visible')
  
  // Preload all style images at the earliest possible moment (welcome page)
  usePreloadNextSteps(['style-selection', 'elegant-styles', 'modern-styles'])
  
  const [userName, setUserName] = useState("Welkom")
  const [currentTestimonial, setCurrentTestimonial] = useState(0)
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 })
  const [remainingSpots, setRemainingSpots] = useState(0)
  const [animatedStats, setAnimatedStats] = useState({ salons: 0, years: 2017, products: 0 })
  const [markup, setMarkup] = useState([2.5])
  const [animatingNumbers, setAnimatingNumbers] = useState(false)
  
  // Play initial entrance animation once
  React.useEffect(() => {
    const id = requestAnimationFrame(() => {
      requestAnimationFrame(() => setFadeState('visible'))
    })
    return () => cancelAnimationFrame(id)
  }, [])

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
      image: "/img/slide1/testimonials/salon-owner-woman-portrait.jpg",
    },
    {
      text: "Geen gedoe met ontwerp: ik vulde de vragenlijst in en kreeg een stijl die perfect past.",
      author: "Mehmet Kaya",
      salon: "Studio MK",
      image: "/img/slide1/testimonials/salon-owner-man-portrait.jpg",
    },
    {
      text: "Door mijn eigen merk verkopen klanten minder online—ze komen terug naar míjn salon.",
      author: "Fleur de Vries",
      salon: "Atelier Fleur",
      image: "/img/slide1/testimonials/hair-stylist-woman-portrait.jpg",
    },
  ]

  const galleryImages = [
    "/img/slide1/testimonials/salon-owner-woman-portrait.jpg",
    "/img/slide1/logos/salon-logo-modern.jpg",
    "/img/slide1/testimonials/salon-owner-man-portrait.jpg",
    "/img/slide1/logos/beauty-salon-logo-elegant.jpg",
    "/img/slide1/testimonials/hair-stylist-woman-portrait.jpg",
    "/img/slide1/logos/hair-salon-brand-logo.jpg",
  ]

  const handleFAQClick = () => {
    const faqSection = document.getElementById('faq-section')
    if (faqSection) {
      faqSection.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }
  
  // Mobile carousel for testimonials
  const [emblaTestimonialsRef, emblaTestimonialsApi] = useEmblaCarousel({ 
    loop: true,
    align: 'center',
    skipSnaps: false,
    dragFree: false
  })
  
  // Mobile carousel for "How it works" section
  const [emblaHowItWorksRef, emblaHowItWorksApi] = useEmblaCarousel({
    loop: false,
    align: 'center',
    skipSnaps: false,
    dragFree: false
  })
  
  // Mobile carousel for benefits section
  const [emblaBenefitsRef, emblaBenefitsApi] = useEmblaCarousel({
    loop: false,
    align: 'start',
    skipSnaps: false,
    dragFree: false
  })
  
  // Track current slide for testimonials carousel
  useEffect(() => {
    if (!emblaTestimonialsApi) return
    
    emblaTestimonialsApi.on('select', () => {
      setCurrentTestimonial(emblaTestimonialsApi.selectedScrollSnap())
    })
  }, [emblaTestimonialsApi])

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

    // Use onNext for consistent navigation flow
    onNext()
  }


  // Determine animation classes based on fade state
  const animationClasses = React.useMemo(() => {
    switch (fadeState) {
      case 'fading-out':
        return 'opacity-0 scale-98 blur-sm'
      case 'fading-in':
        return 'opacity-0 scale-102 blur-sm'
      case 'visible':
      default:
        return 'opacity-100 scale-100 blur-0'
    }
  }, [fadeState])

  return (
    <div className={`transition-all duration-700 ease-[cubic-bezier(0.4,0,0.2,1)] ${animationClasses}`}>
      <SlideContainer width="full" className="bg-background">
        {/* Top banner (contained) */}
        <div className="bg-gradient-to-r from-[#AB8FE9] to-[#8EBBDD] text-white py-3 px-4 text-center text-sm">
        <div className="flex items-center justify-center gap-2">
          <CheckCircle className="h-4 w-4" />
          <span className="font-medium">Exclusief voor salons · Geen online concurrentie · Gratis design inbegrepen</span>
        </div>
      </div>

      {/* Hero Section: full-width background with animated orbs */}
      <section className="relative overflow-x-clip bg-gradient-to-br from-[#f8f6fc] via-[#f5f9ff] to-[#faf8f5] min-h-[80svh] md:min-h-[70vh] flex items-center py-8 md:pt-16">
        {/* Background Gradient Orbs */}
        <div className="sl-bg-effects">
          <div className="sl-gradient-orb sl-gradient-orb--1 blur-[40px] md:blur-[80px]"></div>
          <div className="sl-gradient-orb sl-gradient-orb--2 blur-[40px] md:blur-[80px]"></div>
          <div className="sl-gradient-orb sl-gradient-orb--3 blur-[30px] md:blur-[60px]"></div>
        </div>

        <div className="container mx-auto px-4 md:px-6 max-w-7xl relative z-10">
          
          {/* Mobile Layout */}
          <div className="md:hidden flex flex-col">
            {/* Social Proof Badge */}
            <div className="flex items-center gap-2 mb-4 bg-gradient-to-r from-amber-50/80 to-amber-100/80 backdrop-blur-sm px-3 py-2 rounded-full shadow-sm w-fit">
              <div className="flex -space-x-1.5">
                {testimonials.slice(0, 3).map((t, i) => (
                  <div key={i} className="w-6 h-6 rounded-full border-2 border-white shadow-sm overflow-hidden">
                    <img src={t.image} alt="" className="w-full h-full object-cover" loading="lazy" />
                  </div>
                ))}
                <div className="w-6 h-6 rounded-full border-2 border-white shadow-sm bg-amber-100 flex items-center justify-center">
                  <span className="text-[8px] font-bold text-amber-700">+24</span>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                </span>
                <span className="text-xs font-medium text-gray-700">
                  <span className="font-bold text-amber-700">{animatedStats.salons}+</span> salons gestart
                </span>
              </div>
            </div>

            {/* Headline */}
            <h1 className="text-[1.75rem] leading-tight font-bold text-gray-900 mb-3">
              <span className="block uppercase">START JOUW EIGEN MERK <span className="text-amber-700">—</span></span>
            </h1>
            
            {/* Rotating Text */}
            <div className="mb-4">
              <span 
                className="text-xl tracking-wide text-gray-800"
                style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 400, fontStyle: 'italic' }}
              >
                <TypewriterEffect 
                  phrases={['Vanaf 4 stuks', 'Vanaf 107 Euro', 'Inclusief design', 'Geen contract']}
                  holdDuration={4000}
                  showCursor={false}
                />
              </span>
            </div>

            {/* Subhead */}
            <p className="text-base text-gray-600 mb-5 leading-relaxed">
              Professionele formules met jouw logo. Full-colour print. Gratis verzending.
            </p>

            {/* Mobile Moving Gallery */}
            <MobileMovingGallery images={galleryImages} className="mb-6" />

            {/* CTA Buttons - Side by side, less prominent */}
            <div className="flex flex-row gap-2 mb-5">
              <button
                style={{ backgroundColor: '#7d55e1' }}
                className="flex-1 hover:opacity-90 text-white font-semibold text-sm px-4 py-3 shadow-md transition-all rounded-lg inline-flex items-center justify-center gap-1.5 uppercase tracking-wide active:scale-[0.98]"
                onClick={handleCTAClick}
              >
                START VRAGENLIJST
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                className="flex-1 bg-white border border-gray-200 hover:border-gray-300 text-gray-700 font-medium text-sm px-4 py-3 shadow-sm transition-all rounded-lg inline-flex items-center justify-center gap-1.5 uppercase tracking-wide active:scale-[0.98]"
                onClick={handleFAQClick}
              >
                <HelpCircle className="w-4 h-4" />
                FAQ
              </button>
            </div>
          </div>

          {/* Desktop Layout */}
          <div className="hidden md:grid grid-cols-2 gap-16 lg:gap-20 xl:gap-28 items-center relative">
            {/* Left Content */}
            <div className="relative z-[2]">
              {/* Social Proof Badge */}
              <div className="inline-flex items-center gap-3 mb-4 bg-gradient-to-r from-amber-50 to-amber-100 px-4 py-2 rounded-full shadow-sm">
                <div className="flex -space-x-2">
                  {testimonials.slice(0, 3).map((t, i) => (
                    <div key={i} className="w-7 h-7 rounded-full border-2 border-white shadow-sm overflow-hidden">
                      <img src={t.image} alt="" className="w-full h-full object-cover" />
                    </div>
                  ))}
                  <div className="w-7 h-7 rounded-full border-2 border-white shadow-sm bg-gradient-to-br from-amber-100 to-amber-200 flex items-center justify-center">
                    <span className="text-[10px] font-bold text-amber-700">+24</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
                  </span>
                  <span className="text-sm font-medium text-gray-700">
                    Deze maand al <span className="font-bold text-amber-700">{animatedStats.salons}+</span> salons gestart
                  </span>
                </div>
              </div>

              {/* Headline */}
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-8 leading-tight">
                <span className="block uppercase mb-4">START JOUW EIGEN MERK <span className="text-amber-700">—</span></span>
              </h1>
              
              {/* Rotating Text */}
              <div className="mb-8">
                <span 
                  className="text-3xl md:text-4xl lg:text-5xl whitespace-nowrap tracking-wide text-gray-800"
                  style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 400, fontStyle: 'italic' }}
                >
                  <TypewriterEffect 
                    phrases={['Vanaf 4 stuks', 'Vanaf 107 Euro', 'Inclusief design', 'Geen contract', 'Al vanaf 1 product']}
                    holdDuration={8000}
                    showCursor={false}
                  />
                </span>
              </div>

              {/* Subhead */}
              <p className="text-lg md:text-xl text-gray-700 mb-8 leading-relaxed">
                Professionele formules met jouw logo. Full-colour print. Gratis verzending. CPNP & PIF inbegrepen.
              </p>

              {/* Trust Pills */}
              <div className="flex flex-wrap gap-3 mb-8">
                {['Vanaf 4 stuks', 'Gratis verzending', 'Full-colour print', 'CPNP & PIF inbegrepen'].map((text) => (
                  <div key={text} className="sl-pill sl-trust-pill">
                    <Check className="w-4 h-4 sl-pill-icon" />
                    <span>{text}</span>
                  </div>
                ))}
              </div>

              {/* CTA Buttons - Side by side, less prominent */}
              <div className="sl-fade-in-up flex flex-row gap-3">
                <button
                  style={{ backgroundColor: '#7d55e1' }}
                  className="hover:opacity-90 text-white font-semibold text-base px-6 py-3 shadow-md hover:shadow-lg transition-all rounded-lg inline-flex items-center justify-center gap-2 uppercase tracking-wide"
                  onClick={handleCTAClick}
                >
                  START VRAGENLIJST
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  className="bg-white border border-gray-300 hover:border-gray-400 text-gray-700 font-medium text-base px-6 py-3 shadow-sm hover:shadow-md transition-all rounded-lg inline-flex items-center justify-center gap-2 uppercase tracking-wide"
                  onClick={handleFAQClick}
                >
                  <HelpCircle className="w-4 h-4" />
                  FAQ
                </button>
              </div>
            </div>
            
            {/* Right Content - Moving Images */}
            <div className="relative">
              <MovingImagesColumns 
                leftImages={galleryImages.slice(0, 3)}
                rightImages={galleryImages.slice(3)}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-12 md:py-24 bg-gray-50 relative overflow-hidden">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full filter blur-3xl opacity-20 hidden md:block"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full filter blur-3xl opacity-20 hidden md:block"></div>

        <div className="container mx-auto px-4 max-w-6xl relative z-10">
          <ScrollFadeUp className="text-center mb-8 md:mb-16">
            <p className="text-xs md:text-sm font-bold uppercase tracking-wider text-amber-700 mb-2 md:mb-3">
              Voordelen
            </p>
            <h2 className="text-2xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-2 md:mb-4">
              Waarom een <span className="text-amber-700">eigen merk?</span>
            </h2>
            <p className="text-base md:text-xl text-gray-600">
              Ontdek de voordelen van jouw eigen productlijn
            </p>
          </ScrollFadeUp>

          <div className="md:hidden grid grid-cols-1 gap-4 px-4 auto-rows-fr">
            <MobileBenefitCard
              icon={TrendingUp}
              counterValue="300%"
              counterLabel="Meer marge"
              title="Hogere winst"
              description="Private label producten leveren tot 3x meer marge dan standaard merkproducten"
              index={0}
            />
            <MobileBenefitCard
              icon={Sparkles}
              counterValue="2x"
              counterLabel="Gemiddelde groei"
              title="Meer verkoop"
              description="Klanten kopen vaker wanneer ze exclusieve salonproducten kunnen krijgen"
              index={1}
            />
            <MobileBenefitCard
              icon={Award}
              counterValue="100%"
              counterLabel="Uniek voor jou"
              title="Exclusiviteit"
              description="Jouw merk, jouw formules - nergens anders verkrijgbaar"
              index={2}
            />
          </div>

          <StaggerContainer className="hidden md:grid grid-cols-3 gap-6 md:gap-8" staggerDelay={0.15}>
            <StaggerItem>
              <PremiumBenefitCard
                icon={TrendingUp}
                counterValue="300%"
                counterLabel="Meer marge"
                title="Hogere winst"
                description="Private label producten leveren tot 3x meer marge dan standaard merkproducten"
              />
            </StaggerItem>
            <StaggerItem>
              <PremiumBenefitCard
                icon={Sparkles}
                counterValue="2x"
                counterLabel="Gemiddelde groei"
                title="Meer verkoop"
                description="Klanten kopen vaker wanneer ze exclusieve salonproducten kunnen krijgen"
              />
            </StaggerItem>
            <StaggerItem>
              <PremiumBenefitCard
                icon={Award}
                counterValue="100%"
                counterLabel="Uniek voor jou"
                title="Exclusiviteit"
                description="Jouw merk, jouw formules - nergens anders verkrijgbaar"
              />
            </StaggerItem>
          </StaggerContainer>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-16 md:py-24 relative overflow-hidden bg-white">
        <div className="container mx-auto px-4 max-w-6xl">
          <ScrollFadeUp className="text-center mb-12 md:mb-16">
            <p className="text-sm font-bold uppercase tracking-wider text-amber-700 mb-3">
              Getuigenissen
            </p>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
              Wat salon eigenaren <span className="text-amber-700">zeggen</span>
            </h2>
            <p className="text-lg md:text-xl text-gray-600">
              Sluit je aan bij 500+ succesvolle salon ondernemers
            </p>
          </ScrollFadeUp>

          <ScrollFadeUp delay={0.2}>
            <ThreeColumnTestimonials testimonials={[
              {
                quote: "SalonID heeft ons geholpen om eindelijk ons eigen merk te lanceren. De kwaliteit is top en het proces was super eenvoudig!",
                name: "Sarah van den Berg",
                salon: "Salon Elegance"
              },
              {
                quote: "Onze klanten zijn dol op onze private label producten. Het heeft onze omzet met 30% verhoogd!",
                name: "Martijn de Vries",
                salon: "Hair Studio MV"
              },
              {
                quote: "Full-colour direct print maakt het verschil. Geen goedkope stickers maar echte premium uitstraling.",
                name: "Emma Jansen",
                salon: "Beauty House"
              },
              {
                quote: "De lage MOQ van 4 stuks was perfect om te starten. Nu bestellen we maandelijks!",
                name: "Lisa Peters",
                salon: "Salon Lisa"
              },
              {
                quote: "CPNP registratie is allemaal geregeld. Wij focussen op verkopen, SalonID regelt de rest.",
                name: "Tom Bakker",
                salon: "Bakker Hair Design"
              },
              {
                quote: "Binnen 2 weken hadden we onze eigen shampoo lijn. Klanten vragen er nu naar!",
                name: "Anna Visser",
                salon: "Salon Anna"
              },
              {
                quote: "Eindelijk een partner die ons serieus neemt. Professionele service en top producten.",
                name: "Mark Hendriks",
                salon: "The Hair Lab"
              },
              {
                quote: "Het design team heeft iets moois gemaakt dat perfect bij onze salon past.",
                name: "Sophie de Jong",
                salon: "Sophie's Beauty"
              },
              {
                quote: "Gratis verzending en snelle levering. Onze klanten merken het verschil in kwaliteit.",
                name: "Kevin Smit",
                salon: "Kapper Kevin"
              }
            ]} />
          </ScrollFadeUp>
        </div>
      </section>

      {/* How It Works - Premium 2026 Design */}
      <section className="relative py-16 md:py-28 overflow-hidden" id="how-it-works">
        {/* Luxury gradient background */}
        <div className="absolute inset-0 bg-[#faf9f7]" />
        <div 
          className="absolute top-1/2 left-0 w-[50vw] h-[50vw] rounded-full opacity-30 blur-[120px] -translate-y-1/2"
          style={{ background: 'radial-gradient(circle, #fef3c7 0%, transparent 60%)' }}
        />
        <div 
          className="absolute bottom-0 right-0 w-[40vw] h-[40vw] rounded-full opacity-25 blur-[100px]"
          style={{ background: 'radial-gradient(circle, #e7dbff 0%, transparent 60%)' }}
        />
        
        <div className="container mx-auto px-4 max-w-6xl relative z-10">
          {/* Section Header */}
          <motion.div 
            className="text-center mb-12 md:mb-20"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <p className="text-xs md:text-sm font-bold uppercase tracking-wider text-amber-700 mb-2 md:mb-3">
              Simpel proces
            </p>
            <h2 className="text-2xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-3 md:mb-4">
              Hoe het <span className="text-amber-700">werkt</span>
            </h2>
            <p className="text-base md:text-xl text-gray-600 max-w-2xl mx-auto">
              In drie stappen naar jouw eigen productlijn
            </p>
          </motion.div>

          {/* Desktop Timeline */}
          <div className="hidden md:block">
            {/* Connecting line */}
            <div className="absolute left-1/2 top-[280px] w-[calc(100%-200px)] max-w-4xl h-0.5 bg-gradient-to-r from-amber-200 via-amber-300 to-amber-200 -translate-x-1/2 z-0" />
            
            <div className="grid md:grid-cols-3 gap-8 lg:gap-12 relative z-10">
              {[
                { 
                  step: 1, 
                  title: "Personaliseer", 
                  icon: Sparkles, 
                  description: "Beantwoord vragen over je salon en stijl. Wij leren jouw merk kennen.",
                  duration: "10-15 min"
                },
                { 
                  step: 2, 
                  title: "Bestel", 
                  icon: Package, 
                  description: "Kies je starterspakket vanaf €107. Geen verborgen kosten.",
                  duration: "5 min"
                },
                { 
                  step: 3, 
                  title: "Ontvang", 
                  icon: Award, 
                  description: "Binnen 2 weken je eigen productlijn met professioneel design.",
                  duration: "2 weken"
                },
              ].map((item, index) => (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.15 }}
                  className="group"
                >
                  <div className="relative">
                    {/* Card */}
                    <div className="hiw-card bg-white/80 backdrop-blur-sm border border-gray-100 rounded-2xl p-8 text-center transition-all duration-500 group-hover:shadow-2xl group-hover:border-amber-200 group-hover:-translate-y-2">
                      {/* Step number badge */}
                      <div className="absolute -top-5 left-1/2 -translate-x-1/2">
                        <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-amber-600 text-white rounded-full flex items-center justify-center font-bold text-lg shadow-lg shadow-amber-500/30 group-hover:scale-110 transition-transform duration-300">
                          {item.step}
                        </div>
                      </div>
                      
                      {/* Icon */}
                      <div className="w-16 h-16 mx-auto mt-4 mb-6 rounded-2xl bg-gradient-to-br from-amber-50 to-amber-100 flex items-center justify-center group-hover:from-amber-100 group-hover:to-amber-200 transition-all duration-300">
                        <item.icon className="w-8 h-8 text-amber-700" />
                      </div>
                      
                      {/* Content */}
                      <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-amber-700 transition-colors">
                        {item.title}
                      </h3>
                      <p className="text-gray-600 text-sm leading-relaxed mb-4">
                        {item.description}
                      </p>
                      
                      {/* Duration badge */}
                      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 text-amber-700 text-xs font-medium">
                        <Clock className="w-3 h-3" />
                        {item.duration}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Mobile Carousel */}
          <div className="block md:hidden">
            <div className="overflow-hidden" ref={emblaHowItWorksRef}>
              <div className="flex">
                {[
                  { 
                    step: 1, 
                    title: "Personaliseer", 
                    icon: Sparkles, 
                    description: "Beantwoord vragen over je salon en stijl",
                    duration: "10-15 min"
                  },
                  { 
                    step: 2, 
                    title: "Bestel", 
                    icon: Package, 
                    description: "Kies je starterspakket vanaf €107",
                    duration: "5 min"
                  },
                  { 
                    step: 3, 
                    title: "Ontvang", 
                    icon: Award, 
                    description: "Binnen 2 weken je eigen productlijn",
                    duration: "2 weken"
                  },
                ].map((item) => (
                  <div key={item.step} className="flex-[0_0_85%] min-w-0 px-2">
                    <div className="relative pt-6">
                      <div className="hiw-card bg-white/90 backdrop-blur-sm border border-gray-100 rounded-2xl p-6 text-center shadow-lg">
                        {/* Step number badge */}
                        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                          <div className="w-8 h-8 bg-gradient-to-br from-amber-500 to-amber-600 text-white rounded-full flex items-center justify-center font-bold text-sm shadow-lg shadow-amber-500/30">
                            {item.step}
                          </div>
                        </div>
                        
                        {/* Icon */}
                        <div className="w-14 h-14 mx-auto mt-2 mb-4 rounded-xl bg-gradient-to-br from-amber-50 to-amber-100 flex items-center justify-center">
                          <item.icon className="w-7 h-7 text-amber-700" />
                        </div>
                        
                        {/* Content */}
                        <h3 className="text-lg font-bold text-gray-900 mb-2">
                          {item.title}
                        </h3>
                        <p className="text-gray-600 text-sm leading-relaxed mb-3">
                          {item.description}
                        </p>
                        
                        {/* Duration badge */}
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-medium">
                          <Clock className="w-3 h-3" />
                          {item.duration}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Mobile dots indicator */}
            <div className="flex justify-center gap-2 mt-6">
              {[1, 2, 3].map((_, index) => (
                <button
                  key={index}
                  className="w-2 h-2 rounded-full transition-all duration-300 bg-amber-300 hover:bg-amber-500"
                  onClick={() => emblaHowItWorksApi?.scrollTo(index)}
                />
              ))}
            </div>
          </div>

          {/* CTA Below Steps */}
          <motion.div 
            className="mt-12 md:mt-16 text-center"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <Button
              size="lg"
              className="bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white px-8 py-6 text-base md:text-lg font-semibold shadow-lg shadow-amber-500/25 hover:shadow-xl hover:shadow-amber-500/30 transition-all duration-300"
              onClick={handleCTAClick}
            >
              Start nu - het is gratis
              <ChevronRight className="w-5 h-5 ml-2" />
            </Button>
            <p className="text-gray-500 text-sm mt-3">Geen account nodig om te starten</p>
          </motion.div>
        </div>
      </section>

      {/* Investment section with ROI Calculator - Enhanced with motion */}
      <section ref={sliderRef} className="relative py-12 sm:py-16 md:py-20 bg-gradient-to-br from-[#AB8FE9]/10 via-white to-[#8EBBDD]/10">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2
              className={cn(
                getTypographyClasses("displayTitle", { alignment: "center" }),
                "mb-6 bg-gradient-to-r from-[#AB8FE9] to-[#8EBBDD] bg-clip-text text-transparent"
              )}
            >
              Je start met voorsprong
            </h2>
            <p className={cn(getTypographyClasses("leadParagraph", { alignment: "center" }), "max-w-3xl mx-auto")}>
              Alles wat je nodig hebt om direct te beginnen met je eigen productlijn
            </p>
          </div>

          {/* Mobile Carousel for benefits */}
          <div className="block lg:hidden mb-8">
            <div className="overflow-hidden" ref={emblaBenefitsRef}>
              <div className="flex">
                {[
                  { icon: Award, title: "Gratis professioneel design", description: "Ons designteam maakt het ontwerp voor jou, op basis van je antwoorden." },
                  { icon: TrendingUp, title: "Vanaf 12 premium producten voor €107", description: "Direct retail-size producten met jouw eigen branding en design" },
                  { icon: Shield, title: "100% exclusief verkrijgbaar", description: "Geen online concurrentie - alleen jouw klanten kunnen jouw producten kopen" },
                  { icon: Clock, title: "Uitbreiden in je eigen tempo", description: "Begin klein en bouw je productlijn uit wanneer jij er klaar voor bent" }
                ].map((benefit, index) => (
                  <div key={index} className="flex-[0_0_100%] min-w-0 px-2">
                    <Card className="p-6 bg-white border-0 shadow-lg">
                      <CardContent className="flex items-start gap-3">
                        <div className="w-10 h-10 bg-gradient-to-r from-[#AB8FE9] to-[#8EBBDD] rounded-xl flex items-center justify-center flex-shrink-0">
                          <benefit.icon className="h-5 w-5 text-white" />
                        </div>
                        <div>
                          <h3 className={cn(getTypographyClasses("cardTitle"), "text-base mb-1")}>{benefit.title}</h3>
                          <p className={cn(getTypographyClasses("paragraph"), "text-sm")}>
                            {benefit.description}
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Mobile dots indicator */}
            <div className="flex justify-center gap-2 mt-6">
              {[0, 1, 2, 3].map((index) => (
                <button
                  key={index}
                  className={cn(
                    "w-2 h-2 rounded-full transition-all duration-300 bg-gray-300"
                  )}
                  onClick={() => emblaBenefitsApi?.scrollTo(index)}
                />
              ))}
            </div>
          </div>

          <div className="grid gap-8 lg:grid-cols-2 lg:gap-12 items-center mb-12">
            {/* Desktop benefits list */}
            <div className="hidden lg:block space-y-8">
              <div className="flex items-start gap-4 group">
                <div className="w-12 h-12 bg-gradient-to-r from-[#AB8FE9] to-[#8EBBDD] rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                  <Award className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h3 className={cn(getTypographyClasses("cardTitle"))}>Gratis professioneel design</h3>
                  <p className={cn(getTypographyClasses("paragraph"))}>
                    Ons designteam maakt het ontwerp voor jou, op basis van je antwoorden.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 group">
                <div className="w-12 h-12 bg-gradient-to-r from-[#8EBBDD] to-[#AB8FE9] rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                  <TrendingUp className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h3 className={cn(getTypographyClasses("cardTitle"))}>Vanaf 12 premium producten voor €107</h3>
                  <p className={cn(getTypographyClasses("paragraph"))}>
                    Direct retail-size producten met jouw eigen branding en design
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 group">
                <div className="w-12 h-12 bg-gradient-to-r from-[#AB8FE9] to-[#8EBBDD] rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                  <Shield className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h3 className={cn(getTypographyClasses("cardTitle"))}>100% exclusief verkrijgbaar</h3>
                  <p className={cn(getTypographyClasses("paragraph"))}>
                    Geen online concurrentie - alleen jouw klanten kunnen jouw producten kopen
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 group">
                <div className="w-12 h-12 bg-gradient-to-r from-[#AB8FE9] to-[#8EBBDD] rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                  <Clock className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h3 className={cn(getTypographyClasses("cardTitle"))}>Uitbreiden in je eigen tempo</h3>
                  <p className={cn(getTypographyClasses("paragraph"))}>
                    Begin klein en bouw je productlijn uit wanneer jij er klaar voor bent
                  </p>
                </div>
              </div>
            </div>

            {/* Enhanced ROI Calculator with motion */}
            <motion.div 
              className="relative"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <motion.div 
                className="bg-gradient-to-br from-white via-slate-50 to-white rounded-2xl p-8 shadow-2xl border border-white/20"
                whileHover={{ scale: 1.02 }}
                transition={{ duration: 0.3 }}
              >
                <div className="text-center">
                  <motion.div 
                    className="w-20 h-20 bg-gradient-to-r from-[#AB8FE9] to-[#8EBBDD] rounded-full flex items-center justify-center mx-auto mb-6"
                    whileHover={{ rotate: 360 }}
                    transition={{ duration: 0.6 }}
                  >
                    <Zap className="h-10 w-10 text-white" />
                  </motion.div>
                  <h4
                    className={cn(
                      getTypographyClasses("displayTitle", { alignment: "center" }),
                      "mb-4 text-gray-900 text-2xl"
                    )}
                  >
                    Jouw investering
                  </h4>
                  <motion.div 
                    className="text-5xl font-bold text-[#AB8FE9] mb-2"
                    initial={{ scale: 0.8 }}
                    whileInView={{ scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                  >
                    €107
                  </motion.div>
                  <p className={cn(getTypographyClasses("paragraph", { alignment: "center" }), "mb-6")}>
                    Eenmalige startkosten
                  </p>

                  <div className="mb-6">
                    <label className={cn(getTypographyClasses("label", { removeSpacing: true }), "block mb-3 text-center")}>
                      Jouw markup: {markup[0].toFixed(1)}x
                    </label>
                    <Slider value={markup} onValueChange={handleMarkupChange} max={3} min={2} step={0.1} className="mb-4" />
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>2x</span>
                      <span>3x</span>
                    </div>
                  </div>

                  <motion.div 
                    className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-4 border border-green-200 relative overflow-hidden"
                    animate={animatingNumbers ? { scale: [1, 1.05, 1] } : {}}
                    transition={{ duration: 0.3 }}
                  >
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-green-100/50 to-emerald-100/50"
                      initial={{ x: "-100%" }}
                      animate={animatingNumbers ? { x: "100%" } : {}}
                      transition={{ duration: 0.6 }}
                    />
                    <p className="text-sm font-medium text-green-800 mb-1 relative z-10">Jouw verkoopprijs</p>
                    <p className="text-2xl font-bold text-green-700 relative z-10">
                      <AnimatedNumber value={calculateRevenue(markup[0])} />
                    </p>
                    <p className="text-sm text-green-600 relative z-10">
                      Winst: <AnimatedNumber value={calculateProfit(markup[0])} />
                    </p>
                  </motion.div>
                </div>
              </motion.div>

              <motion.div 
                className="absolute -top-4 -right-4 w-24 h-24 bg-gradient-to-r from-[#AB8FE9] to-[#8EBBDD] rounded-full opacity-20"
                animate={{ scale: [1, 1.2, 1], rotate: [0, 180, 360] }}
                transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
              />
              <motion.div 
                className="absolute -bottom-4 -left-4 w-16 h-16 bg-gradient-to-r from-[#8EBBDD] to-[#AB8FE9] rounded-full opacity-20"
                animate={{ scale: [1, 1.3, 1], rotate: [360, 180, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Benefits Grid Section */}
      <BenefitsGrid
        title="Waarom meer dan 1000 salons voor SalonID kozen"
        subtitle="Voordelen"
        benefits={[
          {
            icon: TrendingUp,
            title: "Hogere omzet",
            description: "Verhoog je winst met eigen merkproducten en behoud klanten in je salon"
          },
          {
            icon: Users,
            title: "Loyale klanten",
            description: "Klanten kopen exclusief bij jou, geen online concurrentie"
          },
          {
            icon: Package,
            title: "Minimale bestelling",
            description: "Start vanaf slechts 4 stuks, perfect voor elk salon"
          },
          {
            icon: Zap,
            title: "Snel geleverd",
            description: "Binnen 2 weken jouw complete productlijn in huis"
          }
        ]}
      />

      {/* Urgency section: full-width dark bg + contained content */}
      <section className="relative py-12 sm:py-14 md:py-16 bg-gray-900 text-white overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_70%,rgba(171,143,233,0.15),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(142,187,221,0.15),transparent_50%)]" />

        <div className="relative z-10 max-w-4xl mx-auto px-4 text-center">
          <div className="mb-8">
            <Badge className="bg-gradient-to-r from-[#AB8FE9] to-[#8EBBDD] text-white border-0 px-4 py-2 text-sm font-medium shadow-lg">
              ⚡ Beperkte tijd beschikbaar
            </Badge>
          </div>

          <h3
            className={cn(
              getTypographyClasses("displayTitle", { alignment: "center", color: "text-white" }),
              "mb-4 text-balance"
            )}
          >
            Deze week nog beperkt aantal designplekken beschikbaar
          </h3>
          <p
            className={cn(
              getTypographyClasses("leadParagraph", { alignment: "center", color: "text-gray-300" }),
              "mb-8 max-w-2xl mx-auto"
            )}
          >
            Mis het niet—start vandaag en claim jouw plek in de exclusieve SalonID community
          </p>

          <div className="flex flex-wrap sm:flex-nowrap justify-center gap-2 md:gap-4 mb-8">
            {[
              { value: timeLeft.days, label: "dagen" },
              { value: timeLeft.hours, label: "uren" },
              { value: timeLeft.minutes, label: "minuten" },
              { value: timeLeft.seconds, label: "seconden" },
            ].map((item, index) => (
              <div key={index} className="relative group">
                <div className="bg-white/10 backdrop-blur-sm border border-white/20 p-4 md:p-6 rounded-2xl shadow-2xl transform group-hover:scale-105 transition-all duration-300 min-w-[80px] md:min-w-[100px] hover:bg-white/15">
                  <div className="absolute inset-0 bg-gradient-to-br from-[#AB8FE9]/20 to-[#8EBBDD]/20 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <div className="relative z-10">
                    <div className={cn(getTypographyClasses("displayTitle", { alignment: "center", color: "text-white" }), "mb-1")}>
                      {item.value.toString().padStart(2, "0")}
                    </div>
                    <div className={cn(getTypographyClasses("label", { alignment: "center", color: "text-gray-300" }))}>
                      {item.label}
                    </div>
                  </div>
                </div>
                <div className="absolute inset-0 bg-gradient-to-br from-[#AB8FE9]/30 to-[#8EBBDD]/30 rounded-2xl blur-xl opacity-0 group-hover:opacity-40 transition-opacity duration-300 -z-10" />
              </div>
            ))}
          </div>

          <div className="flex items-center justify-center gap-4 mb-6">
            <div className="flex -space-x-2">
              {[1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className="w-8 h-8 bg-gradient-to-r from-[#AB8FE9] to-[#8EBBDD] rounded-full border-2 border-white shadow-lg"
                />
              ))}
            </div>
            <Badge className="bg-white/20 backdrop-blur-sm text-white border-white/30 px-3 py-1 shadow-lg">
              Nog {remainingSpots} designplekken deze week
            </Badge>
          </div>

          <Button
            size="lg"
            className="w-full sm:w-auto bg-white text-gray-900 hover:bg-gray-100 px-6 md:px-8 py-4 text-base md:text-lg font-semibold shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-200"
            onClick={handleCTAClick}
          >
            Claim jouw plek nu
          </Button>
        </div>
      </section>


      {/* FAQ Section - Enhanced with luxury gradients */}
      <section className="py-16 md:py-28 relative overflow-hidden" id="faq">
        {/* Luxury gradient background */}
        <div className="absolute inset-0 bg-[#faf9f7]" />
        <div 
          className="absolute top-0 right-0 w-[60vw] h-[60vw] rounded-full opacity-40 blur-[120px] faq-bg-gradient-purple" 
        />
        <div 
          className="absolute bottom-0 left-0 w-[50vw] h-[50vw] rounded-full opacity-30 blur-[100px] faq-bg-gradient-blue" 
        />
        
        <div className="container mx-auto px-4 max-w-6xl relative z-10">
          {/* Section Header */}
          <motion.div 
            className="text-center mb-12 md:mb-20"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <p className="text-xs md:text-sm font-bold uppercase tracking-wider text-amber-700 mb-2 md:mb-3">
              Vragen
            </p>
            <h2 className="text-2xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-3 md:mb-4">
              Veelgestelde <span className="text-amber-700">vragen</span>
            </h2>
            <p className="text-base md:text-xl text-gray-600 max-w-2xl mx-auto">
              Alles wat je wilt weten over de designvragenlijst
            </p>
          </motion.div>
          
          {/* Two-column FAQ grid on desktop */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
            {/* Left Column */}
            <Accordion type="single" collapsible className="space-y-4">
              {[
                { 
                  value: 'duration', 
                  q: 'Hoe lang duurt de vragenlijst?',
                  a: 'Ongeveer 10–15 minuten. Je gegevens zijn al ingevuld, dus je hoeft alleen je voorkeuren aan te geven.'
                },
                { 
                  value: 'design', 
                  q: 'Moet ik zelf ontwerpen?',
                  a: 'Nee. Ons designteam maakt het ontwerp voor jou, op basis van je antwoorden. Je krijgt een professioneel design zonder zelf te hoeven ontwerpen.'
                },
                {
                  value: 'timeline',
                  q: 'Wanneer zie ik mijn design?',
                  a: 'Na het invullen van de vragenlijst en het plaatsen van je eerste order gaan wij direct aan de slag. Binnen 48 uur ontvang je de eerste concepten.'
                }
              ].map((faq, index) => (
                <motion.div
                  key={faq.value}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                >
                  <AccordionItem 
                    value={faq.value} 
                    className="faq-accordion-item group rounded-xl"
                  >
                    <AccordionTrigger className="text-left font-semibold text-gray-900 text-base md:text-lg px-6 py-5 hover:no-underline group-hover:text-amber-700 transition-colors [&[data-state=open]]:text-amber-700">
                      {faq.q}
                    </AccordionTrigger>
                    <AccordionContent className="text-gray-600 text-sm md:text-base leading-relaxed px-6 pb-5">
                      {faq.a}
                    </AccordionContent>
                  </AccordionItem>
                </motion.div>
              ))}
            </Accordion>
            
            {/* Right Column */}
            <Accordion type="single" collapsible className="space-y-4">
              {[
                {
                  value: 'save',
                  q: 'Kan ik later doorgaan?',
                  a: 'Nee, als je begint met de vragenlijst moet je hem helemaal afmaken. Dit zorgt voor de beste resultaten en voorkomt dat informatie verloren gaat.'
                },
                {
                  value: 'cost',
                  q: 'Wat kost het?',
                  a: 'Je start voor €107 inclusief design en 12 premium producten. Er zijn geen verborgen kosten en je bent nergens aan gebonden.'
                }
              ].map((faq, index) => (
                <motion.div
                  key={faq.value}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: (index + 3) * 0.1 }}
                >
                  <AccordionItem 
                    value={faq.value} 
                    className="faq-accordion-item group rounded-xl"
                  >
                    <AccordionTrigger className="text-left font-semibold text-gray-900 text-base md:text-lg px-6 py-5 hover:no-underline group-hover:text-amber-700 transition-colors [&[data-state=open]]:text-amber-700">
                      {faq.q}
                    </AccordionTrigger>
                    <AccordionContent className="text-gray-600 text-sm md:text-base leading-relaxed px-6 pb-5">
                      {faq.a}
                    </AccordionContent>
                  </AccordionItem>
                </motion.div>
              ))}
            </Accordion>
          </div>
          
          {/* Contact CTA for unanswered questions */}
          <motion.div 
            className="mt-12 md:mt-16 text-center"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <p className="text-gray-600 mb-4">Staat je vraag er niet bij?</p>
            <a 
              href="mailto:info@salonid.nl" 
              className="inline-flex items-center gap-2 text-amber-700 font-semibold hover:text-amber-800 transition-colors group"
            >
              <span>Neem contact met ons op</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </a>
          </motion.div>
        </div>
      </section>

      {/* Bottom spacer to prevent sticky footer overlay */}
      <div className="h-40 bg-slate-50" />
    </SlideContainer>
    </div>
  )
}
