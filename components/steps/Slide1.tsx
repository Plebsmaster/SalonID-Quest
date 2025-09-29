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

export function WelcomeStep({ onNext }: StepProps) {
  const [userName, setUserName] = useState("Welkom")
  const [currentTestimonial, setCurrentTestimonial] = useState(0)
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 })
  const [remainingSpots, setRemainingSpots] = useState(0)
  const [animatedStats, setAnimatedStats] = useState({ salons: 0, years: 2017, products: 0 })
  const [markup, setMarkup] = useState([2.5])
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
      image: "/professional-woman-salon-owner.jpg",
    },
    {
      text: "Geen gedoe met ontwerp: ik vulde de vragenlijst in en kreeg een stijl die perfect past.",
      author: "Mehmet Kaya",
      salon: "Studio MK",
      image: "/professional-man-salon-owner.jpg",
    },
    {
      text: "Door mijn eigen merk verkopen klanten minder online—ze komen terug naar míjn salon.",
      author: "Fleur de Vries",
      salon: "Atelier Fleur",
      image: "/professional-woman-hair-stylist.jpg",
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
              const startValue = 2.0,
                targetValue = 2.5,
                duration = 3000,
                startTime = Date.now()
              const animateSlider = () => {
                const elapsed = Date.now() - startTime
                const progress = Math.min(elapsed / duration, 1)
                const easeOut = 1 - Math.pow(1 - progress, 2)
                const currentValue = startValue + (targetValue - startValue) * easeOut
                setMarkup([currentValue])
                if (progress < 1) requestAnimationFrame(animateSlider)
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

  const handleMarkupChange = (value: number[]) => setMarkup(value)
  const calculateRevenue = (markupValue: number) => Math.round(107 * markupValue)
  const calculateProfit = (markupValue: number) => calculateRevenue(markupValue) - 107

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-gradient-to-r from-[#AB8FE9] to-[#8EBBDD] text-white py-3 px-4 text-center text-sm">
        <div className="flex items-center justify-center gap-2">
          <CheckCircle className="h-4 w-4" />
          <span className="font-medium">
            Exclusief voor salons · Geen online concurrentie · Gratis design inbegrepen
          </span>
        </div>
      </div>

      <section className="py-20 px-4 text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-slate-50 to-white"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(171,143,233,0.1),transparent_50%)]"></div>
        <div className="w-full relative z-10">
          <div className="w-28 h-28 mx-auto mb-6 bg-gradient-to-br from-[#AB8FE9] to-[#8EBBDD] rounded-full flex items-center justify-center shadow-2xl">
            <Sparkles className="h-14 w-14 text-white" />
          </div>
          <h1 className={cn(getTypographyClasses("heroTitle", { alignment: "center", removeSpacing: true }), "mb-6 text-balance bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent")}>
            {userName}, jouw salon. Jouw merk. Vandaag.
          </h1>
          <p className={cn(getTypographyClasses("leadParagraph", { alignment: "center" }), "mb-10 max-w-3xl mx-auto")}>
            Welkom bij de SalonID Designvragenlijst – meer dan 1000+ salons gingen je voor. Start nu en zet de stap naar je eigen, exclusieve productlijn.
          </p>
          <div className="mb-8">
            <Button size="lg" className="text-lg px-10 py-6 mb-4 bg-gradient-to-r from-[#AB8FE9] to-[#8EBBDD] hover:from-[#9B7FE6] hover:to-[#7EABDA] shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-200" onClick={onNext}>
              Start mijn designvragenlijst
            </Button>
            <div className={cn(getTypographyClasses("label", { removeSpacing: true }), "flex items-center justify-center gap-2 text-slate-500")}>
              <Clock className="h-4 w-4" />
              <span>Duurt 10–15 minuten · Je gegevens zijn al ingevuld</span>
            </div>
          </div>
          <p className={cn(getTypographyClasses("label", { alignment: "center", removeSpacing: true }), "max-w-2xl mx-auto text-slate-500")}>
            Je antwoorden bepalen het ontwerp dat wij voor je maken—volledig op maat.
          </p>
        </div>
      </section>

      <section ref={statsRef} className="py-20 px-4 bg-slate-50">
        <div className="w-full text-center">
          <h2 className={cn(getTypographyClasses("displayTitle", { alignment: "center" }), "mb-12 text-gray-900")}>
            Waarom salons voor SalonID kiezen
          </h2>
          <div className="grid md:grid-cols-3 gap-8 mb-16">
            <div className="flex flex-col items-center group">
              <div className={cn(getTypographyClasses("statNumber", { removeSpacing: true }), "group-hover:scale-110 transition-transform")}>
                {animatedStats.salons}+
              </div>
              <div className={cn(getTypographyClasses("paragraph", { alignment: "center" }), "font-medium text-slate-600")}>salons in Nederland</div>
            </div>
            <div className="flex flex-col items-center group">
              <div className={cn(getTypographyClasses("statNumber", { removeSpacing: true }), "group-hover:scale-110 transition-transform")}>
                Sinds {animatedStats.years || 2017}
              </div>
              <div className={cn(getTypographyClasses("paragraph", { alignment: "center" }), "font-medium text-slate-600")}>actief</div>
            </div>
            <div className="flex flex-col items-center group">
              <div className={cn(getTypographyClasses("statNumber", { removeSpacing: true }), "group-hover:scale-110 transition-transform")}>
                {animatedStats.products.toLocaleString()}+
              </div>
              <div className={cn(getTypographyClasses("paragraph", { alignment: "center" }), "font-medium text-slate-600")}>producten gepersonaliseerd</div>
            </div>
          </div>
          <div className="relative overflow-hidden py-8">
            <div className="flex animate-marquee space-x-16 items-center">
              <div className="flex items-center space-x-16 min-w-max">
                <img src="/salon-logo-modern.jpg" alt="Salon Logo" className="h-16 w-32 object-contain opacity-60 hover:opacity-100 transition-opacity filter grayscale hover:grayscale-0" />
                <img src="/hair-salon-brand-logo.jpg" alt="Salon Logo" className="h-16 w-32 object-contain opacity-60 hover:opacity-100 transition-opacity filter grayscale hover:grayscale-0" />
                <img src="/beauty-salon-logo-elegant.jpg" alt="Salon Logo" className="h-16 w-32 object-contain opacity-60 hover:opacity-100 transition-opacity filter grayscale hover:grayscale-0" />
              </div>
              <div className="flex items-center space-x-16 min-w-max">
                <img src="/salon-logo-modern.jpg" alt="Salon Logo" className="h-16 w-32 object-contain opacity-60 hover:opacity-100 transition-opacity filter grayscale hover:grayscale-0" />
                <img src="/hair-salon-brand-logo.jpg" alt="Salon Logo" className="h-16 w-32 object-contain opacity-60 hover:opacity-100 transition-opacity filter grayscale hover:grayscale-0" />
                <img src="/beauty-salon-logo-elegant.jpg" alt="Salon Logo" className="h-16 w-32 object-contain opacity-60 hover:opacity-100 transition-opacity filter grayscale hover:grayscale-0" />
              </div>
            </div>
            <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-slate-50 to-transparent z-10"></div>
            <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-slate-50 to-transparent z-10"></div>
          </div>
        </div>
      </section>

      <section className="py-20 px-4">
        <div className="w-full flex justify-center">
          <div className="max-w-4xl w-full">
          <div className="relative">
            <Card className="p-10 shadow-xl border-0 bg-gradient-to-br from-white to-slate-50">
              <CardContent className="text-center">
                <div className="flex justify-center mb-6">{[...Array(5)].map((_, i) => (<Star key={i} className="h-6 w-6 fill-yellow-400 text-yellow-400" />))}</div>
                <blockquote className={cn(getTypographyClasses("testimonialQuote", { alignment: "center" }), "mb-8")}>"{testimonials[currentTestimonial].text}"</blockquote>
                <div className="flex items-center justify-center gap-4">
                  <img src={testimonials[currentTestimonial].image || "/placeholder.svg"} alt={testimonials[currentTestimonial].author} className="w-16 h-16 rounded-full border-4 border-white shadow-lg" />
                  <div className="text-left">
                    <div className={cn(getTypographyClasses("cardTitle", { removeSpacing: true }))}>{testimonials[currentTestimonial].author}</div>
                    <div className={cn(getTypographyClasses("cardDescription", { removeSpacing: true }))}>{testimonials[currentTestimonial].salon}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
            <div className="flex justify-center gap-3 mt-8">
              <Button variant="outline" size="icon" className="rounded-full" onClick={() => setCurrentTestimonial((prev) => (prev - 1 + testimonials.length) % testimonials.length)}><ChevronLeft className="h-4 w-4" /></Button>
              <Button variant="outline" size="icon" className="rounded-full" onClick={() => setCurrentTestimonial((prev) => (prev + 1) % testimonials.length)}><ChevronRight className="h-4 w-4" /></Button>
            </div>
          </div>
          </div>
        </div>
      </section>

      <section className="py-20 px-4 bg-slate-50">
        <div className="w-full">
          <h2 className={cn(getTypographyClasses("displayTitle", { alignment: "center" }), "mb-16 text-gray-900")}>Hoe het werkt</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[{ step: 1, title: "Personaliseer", icon: "✨" }, { step: 2, title: "Bestel", icon: "🛒" }, { step: 3, title: "Ontvang je design", icon: "🚀" }].map((item) => (
              <Card key={item.step} className="p-8 hover:shadow-xl transition-all duration-300 cursor-pointer group border-0 bg-white">
                <CardContent className="text-center">
                  <div className="text-4xl mb-4">{item.icon}</div>
                  <div className="w-12 h-12 bg-gradient-to-r from-[#AB8FE9] to-[#8EBBDD] text-white rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform font-bold">{item.step}</div>
                  <h3 className={cn(getTypographyClasses("cardTitle", { alignment: "center" }))}>{item.title}</h3>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-4 bg-gradient-to-br from-[#AB8FE9]/10 via-white to-[#8EBBDD]/10" ref={sliderRef}>
        <div className="w-full">
          <div className="text-center mb-16">
            <h2 className={cn(getTypographyClasses("displayTitle", { alignment: "center" }), "mb-6 bg-gradient-to-r from-[#AB8FE9] to-[#8EBBDD] bg-clip-text text-transparent")}>
              Je start met voorsprong
            </h2>
            <p className={cn(getTypographyClasses("leadParagraph", { alignment: "center" }), "max-w-3xl mx-auto")}>
              Alles wat je nodig hebt om direct te beginnen met je eigen productlijn
            </p>
          </div>
          <div className="grid lg:grid-cols-2 gap-12 items-center mb-12">
            <div className="space-y-8">
              <div className="flex items-start gap-4 group">
                <div className="w-12 h-12 bg-gradient-to-r from-[#AB8FE9] to-[#8EBBDD] rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform"><Award className="h-6 w-6 text-white" /></div>
                <div>
                  <h3 className={cn(getTypographyClasses("cardTitle"))}>Gratis professioneel design</h3>
                  <p className={cn(getTypographyClasses("paragraph"))}>Ons designteam maakt het ontwerp voor jou, op basis van je antwoorden.</p>
                </div>
              </div>
              <div className="flex items-start gap-4 group">
                <div className="w-12 h-12 bg-gradient-to-r from-[#8EBBDD] to-[#AB8FE9] rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform"><TrendingUp className="h-6 w-6 text-white" /></div>
                <div>
                  <h3 className={cn(getTypographyClasses("cardTitle"))}>Vanaf 12 premium producten voor €107</h3>
                  <p className={cn(getTypographyClasses("paragraph"))}>Direct retail-size producten met jouw eigen branding en design</p>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="bg-white rounded-2xl p-8 shadow-2xl border">
                <div className="text-center">
                  <div className="w-20 h-20 bg-gradient-to-r from-[#AB8FE9] to-[#8EBBDD] rounded-full flex items-center justify-center mx-auto mb-6"><Zap className="h-10 w-10 text-white" /></div>
                  <h4 className={cn(getTypographyClasses("displayTitle", { alignment: "center" }), "mb-4 text-gray-900 text-2xl")}>Jouw investering</h4>
                  <div className="text-5xl font-bold text-[#AB8FE9] mb-2">€107</div>
                  <p className={cn(getTypographyClasses("paragraph", { alignment: "center" }), "mb-6")}>Eenmalige startkosten</p>
                  <div className="mb-6">
                    <label className={cn(getTypographyClasses("label", { removeSpacing: true }), "block mb-3 text-center")}>Jouw markup: {markup[0].toFixed(1)}x</label>
                    <Slider value={markup} onValueChange={handleMarkupChange} max={3} min={2} step={0.1} className="mb-4" />
                    <div className="flex justify-between text-xs text-gray-500"><span>2x</span><span>3x</span></div>
                  </div>
                  <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-4 border border-green-200">
                    <p className="text-sm font-medium text-green-800 mb-1">Jouw verkoopprijs</p>
                    <p className="text-2xl font-bold text-green-700"><AnimatedNumber value={calculateRevenue(markup[0])} /></p>
                    <p className="text-sm text-green-600">Winst: <AnimatedNumber value={calculateProfit(markup[0])} /></p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 px-4 bg-gray-900 text-white relative overflow-hidden">
        <div className="w-full text-center relative z-10">
          <div className="mb-8">
            <Badge className="bg-gradient-to-r from-[#AB8FE9] to-[#8EBBDD] text-white border-0 px-4 py-2 text-sm font-medium shadow-lg">⚡ Beperkte tijd beschikbaar</Badge>
          </div>
          <h3 className={cn(getTypographyClasses("displayTitle", { alignment: "center", color: "text-white" }), "mb-4")}>
            Deze week nog beperkt aantal designplekken beschikbaar
          </h3>
          <p className={cn(getTypographyClasses("leadParagraph", { alignment: "center", color: "text-gray-300" }), "mb-8 max-w-2xl mx-auto")}>
            Mis het niet—start vandaag en claim jouw plek in de exclusieve SalonID community
          </p>
          <div className="flex justify-center gap-4 mb-8">
            {[{ value: timeLeft.days, label: "dagen" }, { value: timeLeft.hours, label: "uren" }, { value: timeLeft.minutes, label: "minuten" }, { value: timeLeft.seconds, label: "seconden" }].map((item, index) => (
              <div key={index} className="relative group">
                <div className="bg-white/10 backdrop-blur-sm border border-white/20 p-6 rounded-2xl shadow-2xl transform group-hover:scale-105 transition-all duration-300 min-w-[100px] hover:bg-white/15">
                  <div className={cn(getTypographyClasses("displayTitle", { alignment: "center", color: "text-white" }), "mb-1")}>{item.value.toString().padStart(2, "0")}</div>
                  <div className={cn(getTypographyClasses("label", { alignment: "center", color: "text-gray-300" }))}>{item.label}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-center gap-4 mb-6">
            <div className="flex -space-x-2">{[1, 2, 3, 4, 5].map((i) => (<div key={i} className="w-8 h-8 bg-gradient-to-r from-[#AB8FE9] to-[#8EBBDD] rounded-full border-2 border-white shadow-lg"></div>))}</div>
            <Badge className="bg-white/20 backdrop-blur-sm text-white border-white/30 px-3 py-1 shadow-lg">Nog {remainingSpots} designplekken deze week</Badge>
          </div>
          <Button size="lg" className="bg-white text-gray-900 hover:bg-gray-100 px-8 py-4 text-lg font-semibold shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-200" onClick={onNext}>
            Claim jouw plek nu
          </Button>
        </div>
      </section>

      <section className="py-20 px-4 bg-slate-50">
        <div className="w-full flex justify-center">
          <div className="max-w-3xl w-full">
          <h2 className="text-center mb-16 text-gray-900 text-3xl font-bold">
            Veelgestelde vragen
          </h2>
          <Accordion type="single" collapsible className="space-y-4">
            <AccordionItem value="duration" className="bg-white rounded-xl border shadow-sm">
              <AccordionTrigger className="px-6 py-4 hover:no-underline">
                Hoe lang duurt de vragenlijst?
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-4">
                Ongeveer 10–15 minuten. Je gegevens zijn al ingevuld.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="design" className="bg-white rounded-xl border shadow-sm">
              <AccordionTrigger className="px-6 py-4 hover:no-underline">
                Moet ik zelf ontwerpen?
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-4">
                Nee. Ons designteam maakt het ontwerp voor jou, op basis van je antwoorden.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="timeline" className="bg-white rounded-xl border shadow-sm">
              <AccordionTrigger className="px-6 py-4 hover:no-underline">
                Wanneer zie ik mijn design?
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-4">
                Na het invullen van de vragenlijst en het plaatsen van je eerste order gaan wij aan de slag.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="save" className="bg-white rounded-xl border shadow-sm">
              <AccordionTrigger className="px-6 py-4 hover:no-underline">
                Kan ik later doorgaan?
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-4">
                Nee, als je begint met de vragenlijst moet je hem helemaal afmaken.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="cost" className="bg-white rounded-xl border shadow-sm">
              <AccordionTrigger className="px-6 py-4 hover:no-underline">
                Wat kost het?
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-4">
                Je start voor €107 inclusief design en 12 producten.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
          </div>
        </div>
      </section>


      <div className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-sm border-t p-4 z-50 md:hidden shadow-2xl">
        <div className="w-full flex justify-center px-4">
          <div className="max-w-sm w-full">
          <Button className="w-full bg-gradient-to-r from-[#AB8FE9] to-[#8EBBDD] hover:from-[#9B7FE6] hover:to-[#7EABDA] py-3 text-base font-semibold shadow-lg" onClick={onNext}>
            Start mijn designvragenlijst
          </Button>
          <p className={cn(getTypographyClasses("label", { alignment: "center", removeSpacing: true }), "mt-2 text-slate-500 text-xs")}>Je bent nog maar één stap verwijderd</p>
          </div>
        </div>
      </div>

      <div className="h-20 md:hidden" />
    </div>
  )
}