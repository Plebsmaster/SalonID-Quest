"use client"

import React, { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { SlideContainer } from "@/components/ui/slide-container"
import useEmblaCarousel from "embla-carousel-react"
import { motion } from "framer-motion"
import {
  ChevronRight,
  Check,
  Star,
  Award,
  Sparkles,
  Package,
  Truck,
  HelpCircle,
} from "lucide-react"
import type { StepProps } from "@/lib/form/steps"
import { usePreloadNextSteps } from "@/lib/hooks/useImagePreload"
import { cn } from "@/lib/utils"
import { TypewriterEffect } from "@/components/ui/marketing/typewriter-effect"

const testimonials = [
  { quote: "SalonID heeft ons geholpen om eindelijk ons eigen merk te lanceren. Onze klanten zijn super enthousiast!", name: "Sarah van den Berg", salon: "Salon Elegance", stat: "+45% productomzet" },
  { quote: "Onze klanten zijn dol op onze private label producten. Het verschil met grote merken is niet te zien.", name: "Martijn de Vries", salon: "Hair Studio MV", stat: "+32% klantretentie" },
  { quote: "Full-colour direct print maakt het verschil. De kwaliteit is echt premium.", name: "Emma Jansen", salon: "Beauty House", stat: "€800 extra omzet/maand" },
  { quote: "De lage MOQ van 4 stuks was perfect om te starten zonder groot risico.", name: "Lisa Peters", salon: "Salon Lisa", stat: "Binnen 2 weken gestart" },
  { quote: "CPNP registratie is allemaal geregeld. Geen gedoe, gewoon verkopen.", name: "Tom Bakker", salon: "Bakker Hair Design", stat: "100% compliant" }
]

const faqs = [
  { value: 'samples', q: 'Kan ik eerst samples bestellen?', a: 'Ja! Je kunt een sample kit bestellen om de kwaliteit te ervaren voordat je grotere bestellingen plaatst. Zo kun je zelf beoordelen of onze producten bij jouw salon passen.' },
  { value: 'moq', q: 'Wat is de minimale bestelhoeveelheid?', a: 'Onze minimale bestelling is slechts 4 stuks per product. Dit maakt het eenvoudig om te starten zonder grote investeringen of overstock.' },
  { value: 'design', q: 'Is design inbegrepen?', a: 'Ja! Ons ontwerpteam maakt gratis professionele label ontwerpen op basis van jouw voorkeuren uit de vragenlijst. Je krijgt een design dat perfect past bij jouw salon.' },
  { value: 'cpnp', q: 'Hoe zit het met CPNP registratie?', a: 'Wij regelen de volledige CPNP registratie voor je producten. Dit is wettelijk verplicht voor cosmetica in de EU en is bij ons inbegrepen.' },
  { value: 'delivery', q: 'Hoe snel kan ik mijn producten ontvangen?', a: 'Na goedkeuring van je design worden je producten binnen 2-3 weken geproduceerd en geleverd. Verzending is gratis binnen Nederland.' },
  { value: 'reorder', q: 'Hoe werkt nabestellen?', a: 'Nabestellen is eenvoudig via je persoonlijke dashboard. Je design wordt opgeslagen zodat je met één klik kunt nabestellen wanneer je voorraad aanvult.' }
]

export default function Slide1({ formData, updateFormData, onNext }: StepProps) {
  const [fadeState, setFadeState] = React.useState<'visible' | 'fading-out' | 'fading-in'>('fading-in')
  
  usePreloadNextSteps(['style-selection', 'elegant-styles', 'modern-styles'])
  
  const [currentTestimonialIndex, setCurrentTestimonialIndex] = useState(0)
  
  React.useEffect(() => {
    const id = requestAnimationFrame(() => {
      requestAnimationFrame(() => setFadeState('visible'))
    })
    return () => cancelAnimationFrame(id)
  }, [])

  const [emblaRef] = useEmblaCarousel({ 
    loop: true,
    align: 'start',
    skipSnaps: false,
  })

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTestimonialIndex((prev) => (prev + 1) % testimonials.length)
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  const handleCTAClick = () => {
    if (typeof window !== "undefined" && (window as any).dataLayer) {
      (window as any).dataLayer.push({ event: "start_questionnaire_clicked" })
    }
    onNext()
  }

  const scrollToFAQ = () => {
    document.getElementById('faq-section')?.scrollIntoView({ behavior: 'smooth' })
  }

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
      <SlideContainer width="full" className="bg-[#faf9f7]">
        
        {/* Hero Section */}
        <section className="relative overflow-x-clip bg-gradient-to-br from-[#f8f6fc] via-[#f5f9ff] to-[#faf8f5] min-h-[85vh] md:min-h-[80vh] flex items-center py-8 md:py-16">
          {/* Background Gradient Orbs */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute -top-20 -left-20 w-[40vw] h-[40vw] rounded-full opacity-40 blur-[80px]" 
                 style={{ background: 'radial-gradient(circle, #e7dbff 0%, transparent 60%)' }} />
            <div className="absolute top-1/3 -right-20 w-[35vw] h-[35vw] rounded-full opacity-30 blur-[80px]" 
                 style={{ background: 'radial-gradient(circle, #d4e8ff 0%, transparent 60%)' }} />
            <div className="absolute -bottom-10 left-1/3 w-[30vw] h-[30vw] rounded-full opacity-25 blur-[60px]" 
                 style={{ background: 'radial-gradient(circle, #ffe8d4 0%, transparent 60%)' }} />
          </div>

          <div className="container mx-auto px-4 md:px-6 max-w-7xl relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
              {/* Left Column - Content */}
              <div>
                {/* Social Proof Badge */}
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="inline-flex items-center gap-3 mb-6 bg-gradient-to-r from-amber-50 to-amber-100 px-4 py-2 rounded-full shadow-sm"
                >
                  <div className="flex -space-x-2">
                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-400 to-purple-600 border-2 border-white" />
                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 border-2 border-white" />
                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-pink-400 to-pink-600 border-2 border-white" />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="relative flex h-2.5 w-2.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
                    </span>
                    <span className="text-sm font-medium text-gray-700">
                      Deze maand al <span className="font-bold text-amber-700">237</span> salons gestart
                    </span>
                  </div>
                </motion.div>

                {/* Headline */}
                <motion.h1 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-[#2d2d2d] mb-4 leading-tight"
                  style={{ fontFamily: 'Poppins, sans-serif' }}
                >
                  <span className="block uppercase mb-2">Start jouw eigen merk <span className="text-amber-700">—</span></span>
                </motion.h1>
                
                {/* Rotating text */}
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="mb-6 text-2xl md:text-3xl lg:text-4xl text-[#7d55e1]"
                >
                  <span style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 400, fontStyle: 'italic' }}>
                    <TypewriterEffect 
                      phrases={['Vanaf 4 stuks', 'Vanaf €107', 'Inclusief design', 'Geen contract']}
                      holdDuration={3000}
                      showCursor={false}
                    />
                  </span>
                </motion.div>

                {/* Subhead */}
                <motion.p 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="text-base md:text-lg lg:text-xl text-[#3a3a3a] mb-6 leading-relaxed max-w-xl"
                >
                  Professionele formules met jouw logo. Full-colour print. Gratis verzending. CPNP & PIF inbegrepen.
                </motion.p>

                {/* Trust Pills */}
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                  className="flex flex-wrap gap-2 mb-8"
                >
                  {['Vanaf 4 stuks', 'Gratis design', 'CPNP inbegrepen', 'Geen contract'].map((pill, i) => (
                    <div 
                      key={i}
                      className="inline-flex items-center gap-1.5 bg-white/80 backdrop-blur-sm border border-gray-200 px-3 py-1.5 rounded-full text-sm text-gray-700 shadow-sm"
                    >
                      <Check className="w-3.5 h-3.5 text-green-500" />
                      <span>{pill}</span>
                    </div>
                  ))}
                </motion.div>

                {/* CTA Buttons */}
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.7 }}
                  className="flex flex-col sm:flex-row gap-3 mb-6"
                >
                  <button
                    onClick={handleCTAClick}
                    style={{ backgroundColor: '#7d55e1' }}
                    className="hover:opacity-90 text-white font-bold text-base md:text-lg px-6 md:px-8 py-3 md:py-4 shadow-lg hover:shadow-xl transition-all rounded-lg inline-flex items-center justify-center gap-2 uppercase tracking-wide"
                  >
                    Start vragenlijst
                    <ChevronRight className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={scrollToFAQ}
                    className="bg-white border-2 border-gray-300 hover:border-gray-400 text-[#2d2d2d] font-semibold text-base md:text-lg px-6 md:px-8 py-3 md:py-4 shadow-md hover:shadow-lg transition-all rounded-lg inline-flex items-center justify-center gap-2"
                  >
                    <HelpCircle className="w-5 h-5" />
                    Veelgestelde vragen
                  </button>
                </motion.div>
              </div>

              {/* Right Column - Decorative Visual */}
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5, duration: 0.6 }}
                className="hidden lg:block relative"
              >
                <div className="relative w-full aspect-square max-w-md mx-auto">
                  {/* Abstract gradient shapes */}
                  <motion.div 
                    animate={{ scale: [1, 1.05, 1], rotate: [0, 5, 0] }}
                    transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute top-8 left-8 w-48 h-48 rounded-3xl"
                    style={{ 
                      background: 'linear-gradient(135deg, #7d55e1 0%, #9b7ae8 100%)',
                      boxShadow: '0 20px 40px rgba(125, 85, 225, 0.3)'
                    }}
                  />
                  <motion.div 
                    animate={{ scale: [1, 1.08, 1], rotate: [0, -3, 0] }}
                    transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                    className="absolute top-24 right-4 w-40 h-40 rounded-2xl"
                    style={{ 
                      background: 'linear-gradient(135deg, #d4a574 0%, #e8c49a 100%)',
                      boxShadow: '0 20px 40px rgba(212, 165, 116, 0.3)'
                    }}
                  />
                  <motion.div 
                    animate={{ scale: [1, 1.03, 1], rotate: [0, 2, 0] }}
                    transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                    className="absolute bottom-16 left-16 w-36 h-52 rounded-2xl overflow-hidden"
                    style={{ 
                      background: 'linear-gradient(135deg, #f8f6fc 0%, #e7dbff 100%)',
                      boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)'
                    }}
                  >
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Sparkles className="w-12 h-12 text-[#7d55e1] opacity-60" />
                    </div>
                  </motion.div>
                  {/* Success story image overlay */}
                  <motion.div 
                    animate={{ y: [0, -8, 0] }}
                    transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute bottom-8 right-12 w-44 h-56 rounded-2xl overflow-hidden"
                    style={{ boxShadow: '0 20px 40px rgba(0, 0, 0, 0.15)' }}
                  >
                    <img 
                      src="/img/slide1/success-stories/salon-owner-with-custom-products.jpg" 
                      alt="Salon eigenaar met eigen producten" 
                      className="w-full h-full object-cover"
                    />
                  </motion.div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section className="py-16 md:py-24 bg-[#faf9f7] relative overflow-hidden">
          <div className="absolute top-0 right-0 w-[40vw] h-[40vw] rounded-full opacity-20 blur-[100px]" 
               style={{ background: 'radial-gradient(circle, #e7dbff 0%, transparent 60%)' }} />
          
          <div className="container mx-auto px-4 max-w-6xl relative z-10">
            <div className="text-center mb-12 md:mb-16">
              <p className="text-xs md:text-sm font-bold uppercase tracking-widest text-amber-700 mb-2 md:mb-3">4 Simpele Stappen</p>
              <h2 className="text-2xl md:text-4xl lg:text-5xl font-bold text-[#2d2d2d] mb-3 md:mb-4">
                Hoe het <span className="text-amber-700">werkt</span>
              </h2>
              <p className="text-base md:text-xl text-[#6b7280] max-w-2xl mx-auto">Van vragenlijst naar eigen productlijn in no-time</p>
            </div>

            {/* Desktop Steps */}
            <div className="hidden md:grid md:grid-cols-4 gap-6 lg:gap-8">
              {[
                { num: 1, title: 'Vul vragenlijst in', desc: 'Beantwoord vragen over je stijl, kleuren en voorkeuren', icon: Sparkles },
                { num: 2, title: 'Ontvang design', desc: 'Wij maken een uniek design gebaseerd op jouw antwoorden', icon: Award },
                { num: 3, title: 'Kies producten', desc: 'Selecteer de producten die passen bij jouw salon', icon: Package },
                { num: 4, title: 'Start verkopen', desc: 'Ontvang je producten en start met verkopen', icon: Truck }
              ].map((step, index) => (
                <motion.div 
                  key={step.num}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="relative"
                >
                  <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all border border-gray-100 h-full">
                    <div 
                      className="w-14 h-14 rounded-xl flex items-center justify-center mb-4 shadow-md"
                      style={{ background: 'linear-gradient(135deg, #7d55e1 0%, #6b45d1 100%)' }}
                    >
                      <step.icon className="w-7 h-7 text-white" />
                    </div>
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-bold text-[#2d2d2d] text-lg">{step.title}</h3>
                      <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-purple-100 text-purple-600">
                        {step.num}/4
                      </span>
                    </div>
                    <p className="text-sm text-[#6b7280] leading-relaxed">{step.desc}</p>
                  </div>
                  {index < 3 && (
                    <div className="hidden lg:block absolute top-1/2 -right-4 transform -translate-y-1/2 z-10">
                      <ChevronRight className="w-6 h-6 text-gray-300" />
                    </div>
                  )}
                </motion.div>
              ))}
            </div>

            {/* Mobile Steps */}
            <div className="md:hidden space-y-4">
              {[
                { num: 1, title: 'Vul vragenlijst in', desc: 'Beantwoord vragen over je stijl, kleuren en voorkeuren', icon: Sparkles },
                { num: 2, title: 'Ontvang design', desc: 'Wij maken een uniek design gebaseerd op jouw antwoorden', icon: Award },
                { num: 3, title: 'Kies producten', desc: 'Selecteer de producten die passen bij jouw salon', icon: Package },
                { num: 4, title: 'Start verkopen', desc: 'Ontvang je producten en start met verkopen', icon: Truck }
              ].map((step, index) => (
                <motion.div 
                  key={step.num}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-start gap-4"
                >
                  <div 
                    className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 shadow-md"
                    style={{ background: 'linear-gradient(135deg, #7d55e1 0%, #6b45d1 100%)' }}
                  >
                    <step.icon className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1 pb-4 border-b border-gray-200/60">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-bold text-[#2d2d2d] text-base">{step.title}</h3>
                      <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-600">
                        {step.num}/4
                      </span>
                    </div>
                    <p className="text-sm text-[#6b7280] leading-relaxed">{step.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section className="py-16 md:py-24 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-[#f8f6fc] via-[#faf8f5] to-white" />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-amber-50/30 to-transparent opacity-60" />
          
          <div className="container mx-auto px-4 max-w-6xl relative z-10">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-12 md:mb-16"
            >
              <p className="text-sm font-bold uppercase tracking-wider text-amber-700 mb-3">Getuigenissen</p>
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-[#2d2d2d] mb-4">
                Wat salon eigenaren <span className="text-amber-700">zeggen</span>
              </h2>
              <p className="text-lg md:text-xl text-[#6b7280]">Sluit je aan bij 500+ succesvolle salon ondernemers</p>
            </motion.div>

            {/* Desktop Grid - First row of 3, second row of 2 centered */}
            <div className="hidden md:block">
              {/* First row - 3 testimonials */}
              <div className="grid md:grid-cols-3 gap-6 lg:gap-8 mb-6">
                {testimonials.slice(0, 3).map((testimonial, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.15 }}
                  >
                    <Card className="h-full bg-white/80 backdrop-blur-sm border border-gray-100 shadow-lg hover:shadow-xl transition-all">
                      <CardContent className="p-6">
                        <div className="flex gap-1 mb-4">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                          ))}
                        </div>
                        <blockquote className="text-[#3a3a3a] text-base leading-relaxed mb-6 italic">
                          "{testimonial.quote}"
                        </blockquote>
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center text-white font-bold text-sm">
                            {testimonial.name.charAt(0)}
                          </div>
                          <div>
                            <p className="font-bold text-[#2d2d2d] text-sm">{testimonial.name}</p>
                            <p className="text-[#6b7280] text-xs">{testimonial.salon}</p>
                          </div>
                        </div>
                        <div className="inline-flex items-center gap-2 bg-amber-50 text-amber-800 font-bold px-3 py-1.5 rounded-full text-sm">
                          <Award className="w-4 h-4" />
                          <span>{testimonial.stat}</span>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
              {/* Second row - 2 testimonials centered */}
              <div className="grid md:grid-cols-2 gap-6 lg:gap-8 max-w-2xl mx-auto">
                {testimonials.slice(3, 5).map((testimonial, index) => (
                  <motion.div
                    key={index + 3}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: (index + 3) * 0.15 }}
                  >
                    <Card className="h-full bg-white/80 backdrop-blur-sm border border-gray-100 shadow-lg hover:shadow-xl transition-all">
                      <CardContent className="p-6">
                        <div className="flex gap-1 mb-4">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                          ))}
                        </div>
                        <blockquote className="text-[#3a3a3a] text-base leading-relaxed mb-6 italic">
                          "{testimonial.quote}"
                        </blockquote>
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center text-white font-bold text-sm">
                            {testimonial.name.charAt(0)}
                          </div>
                          <div>
                            <p className="font-bold text-[#2d2d2d] text-sm">{testimonial.name}</p>
                            <p className="text-[#6b7280] text-xs">{testimonial.salon}</p>
                          </div>
                        </div>
                        <div className="inline-flex items-center gap-2 bg-amber-50 text-amber-800 font-bold px-3 py-1.5 rounded-full text-sm">
                          <Award className="w-4 h-4" />
                          <span>{testimonial.stat}</span>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Mobile Carousel */}
            <div className="md:hidden overflow-hidden" ref={emblaRef}>
              <div className="flex">
                {testimonials.map((testimonial, index) => (
                  <div key={index} className="flex-[0_0_90%] min-w-0 pr-4">
                    <Card className="h-full bg-white/80 backdrop-blur-sm border border-gray-100 shadow-lg">
                      <CardContent className="p-5">
                        <div className="flex gap-1 mb-3">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                          ))}
                        </div>
                        <blockquote className="text-[#3a3a3a] text-sm leading-relaxed mb-4 italic">
                          "{testimonial.quote}"
                        </blockquote>
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center text-white font-bold text-xs">
                            {testimonial.name.charAt(0)}
                          </div>
                          <div>
                            <p className="font-bold text-[#2d2d2d] text-sm">{testimonial.name}</p>
                            <p className="text-[#6b7280] text-xs">{testimonial.salon}</p>
                          </div>
                        </div>
                        <div className="inline-flex items-center gap-1.5 bg-amber-50 text-amber-800 font-bold px-2.5 py-1 rounded-full text-xs">
                          <Award className="w-3.5 h-3.5" />
                          <span>{testimonial.stat}</span>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section id="faq-section" className="py-16 md:py-24 bg-[#faf9f7] relative overflow-hidden">
          <div className="absolute top-0 right-0 w-[60vw] h-[60vw] rounded-full opacity-40 blur-[120px]" 
               style={{ background: 'radial-gradient(circle, #e7dbff 0%, transparent 60%)' }} />
          
          <div className="container mx-auto px-4 max-w-4xl relative z-10">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-12 md:mb-16"
            >
              <p className="text-xs md:text-sm font-bold uppercase tracking-wider text-amber-700 mb-2 md:mb-3">Vragen</p>
              <h2 className="text-2xl md:text-4xl lg:text-5xl font-bold text-[#2d2d2d] mb-3 md:mb-4">
                Veelgestelde <span className="text-amber-700">vragen</span>
              </h2>
              <p className="text-base md:text-xl text-[#6b7280] max-w-2xl mx-auto">
                Alles wat je wilt weten over het starten van jouw eigen merk
              </p>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
            >
              <Accordion type="single" collapsible className="space-y-3">
                {faqs.map((faq, index) => (
                  <AccordionItem 
                    key={faq.value}
                    value={faq.value} 
                    className="bg-white/80 backdrop-blur-sm border border-gray-100 hover:border-amber-200 hover:shadow-lg transition-all rounded-xl overflow-hidden"
                  >
                    <AccordionTrigger className="text-left font-semibold text-[#2d2d2d] text-base md:text-lg px-5 md:px-6 py-4 md:py-5 hover:no-underline hover:text-amber-700 [&[data-state=open]]:text-amber-700">
                      {faq.q}
                    </AccordionTrigger>
                    <AccordionContent className="text-[#6b7280] text-sm md:text-base leading-relaxed px-5 md:px-6 pb-4 md:pb-5">
                      {faq.a}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </motion.div>
          </div>
        </section>

        {/* Final CTA Section */}
        <section className="py-16 md:py-24 bg-gray-900 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-[50vw] h-[50vw] rounded-full opacity-20 blur-[150px]" 
               style={{ background: 'radial-gradient(circle, #7d55e1 0%, transparent 60%)' }} />
          <div className="absolute bottom-0 left-0 w-[40vw] h-[40vw] rounded-full opacity-15 blur-[120px]" 
               style={{ background: 'radial-gradient(circle, #d4a574 0%, transparent 60%)' }} />
          
          <div className="container mx-auto px-4 max-w-4xl text-center relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <p className="text-xs md:text-sm font-bold uppercase tracking-wider text-amber-400 mb-3 md:mb-4">
                Begin Vandaag
              </p>
              
              <h2 className="text-2xl sm:text-4xl md:text-5xl font-bold mb-4 md:mb-6 text-white">
                Klaar om jouw merk te lanceren?
              </h2>
              <p className="text-base sm:text-lg md:text-xl mb-8 md:mb-10 text-gray-300 max-w-2xl mx-auto">
                Sluit je aan bij 500+ salons die al hun eigen productlijn verkopen
              </p>
              
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center mb-8 md:mb-10">
                <button 
                  onClick={handleCTAClick}
                  style={{ backgroundColor: '#7d55e1' }}
                  className="hover:opacity-90 text-white font-bold text-sm sm:text-lg px-6 sm:px-8 py-3 sm:py-4 shadow-lg rounded-lg inline-flex items-center justify-center gap-2 uppercase tracking-wide"
                >
                  Start vragenlijst
                  <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
                <button 
                  onClick={scrollToFAQ}
                  className="bg-white/10 backdrop-blur-sm border border-white/30 hover:bg-white hover:text-gray-900 text-white font-bold text-sm sm:text-lg px-6 sm:px-8 py-3 sm:py-4 rounded-lg inline-flex items-center justify-center gap-2 uppercase tracking-wide transition-all"
                >
                  <HelpCircle className="w-4 h-4 sm:w-5 sm:h-5" />
                  Veelgestelde vragen
                </button>
              </div>
              
              <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-gray-400 text-xs sm:text-sm">
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-green-400" />
                  <span>Gratis verzending</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-green-400" />
                  <span>Vanaf 4 stuks</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-green-400" />
                  <span>Geen contract</span>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

      </SlideContainer>
    </div>
  )
}
