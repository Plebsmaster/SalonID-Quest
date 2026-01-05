"use client"

import React, { useRef, useState, useCallback, useEffect } from "react"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { SlideContainer } from "@/components/ui/slide-container"
import { motion, useInView, useScroll, useTransform, AnimatePresence } from "framer-motion"
import {
  ChevronRight,
  Check,
  Sparkles,
  Package,
  Truck,
  HelpCircle,
  Award,
  UserPlus,
  ClipboardList,
  Palette,
} from "lucide-react"
import type { StepProps } from "@/lib/form/steps"
import { usePreloadNextSteps } from "@/lib/hooks/useImagePreload"
import { cn } from "@/lib/utils"
import { TypewriterEffect } from "@/components/ui/marketing/typewriter-effect"
import { ThreeColumnTestimonials } from "@/components/ui/marketing/three-column-testimonials"

const testimonials = [
  { quote: "SalonID heeft ons geholpen om eindelijk ons eigen merk te lanceren. Onze klanten zijn super enthousiast!", name: "Sarah van den Berg", salon: "Salon Elegance" },
  { quote: "Onze klanten zijn dol op onze private label producten. Het verschil met grote merken is niet te zien.", name: "Martijn de Vries", salon: "Hair Studio MV" },
  { quote: "Full-colour direct print maakt het verschil. De kwaliteit is echt premium.", name: "Emma Jansen", salon: "Beauty House" },
  { quote: "De lage MOQ van 4 stuks was perfect om te starten zonder groot risico.", name: "Lisa Peters", salon: "Salon Lisa" },
  { quote: "CPNP registratie is allemaal geregeld. Geen gedoe, gewoon verkopen.", name: "Tom Bakker", salon: "Bakker Hair Design" },
  { quote: "Binnen 3 weken hadden we onze eigen productlijn. De samples waren al een hit bij onze klanten.", name: "Michelle Smit", salon: "Hair & Beauty Studio" },
  { quote: "Het design team heeft perfect begrepen wat ik wilde. Mijn producten zien er duurder uit dan ze zijn!", name: "Fleur de Jong", salon: "Salon Fleur" },
  { quote: "Eindelijk een merk dat echt bij mijn salon past. Klanten vragen nu specifiek naar mijn producten.", name: "Kevin Visser", salon: "Kevin's Barbershop" },
  { quote: "De ondersteuning is geweldig. Elke vraag wordt snel en professioneel beantwoord.", name: "Anouk Vermeer", salon: "Anouk Hair" },
  { quote: "Ik was sceptisch, maar de kwaliteit overtreft mijn verwachtingen. Mijn klanten merken het verschil.", name: "Dennis Mulder", salon: "Salon DM" },
  { quote: "Het nabestellen is zo makkelijk. Met één klik heb ik nieuwe voorraad besteld.", name: "Sophie Klein", salon: "Sophie's Styling" },
  { quote: "Mijn omzet is gestegen sinds ik mijn eigen merk heb. Klanten kopen nu ook producten voor thuis.", name: "Robert Janssen", salon: "Robert's Hair" }
]

const faqs = [
  { value: 'samples', q: 'Kan ik eerst samples bestellen?', a: 'Ja! Je kunt een sample kit bestellen om de kwaliteit te ervaren voordat je grotere bestellingen plaatst. Zo kun je zelf beoordelen of onze producten bij jouw salon passen.' },
  { value: 'moq', q: 'Wat is de minimale bestelhoeveelheid?', a: 'Onze minimale bestelling is slechts 4 stuks per product. Dit maakt het eenvoudig om te starten zonder grote investeringen of overstock.' },
  { value: 'design', q: 'Is design inbegrepen?', a: 'Ja! Ons ontwerpteam maakt gratis professionele label ontwerpen op basis van jouw voorkeuren uit de vragenlijst. Je krijgt een design dat perfect past bij jouw salon.' },
  { value: 'cpnp', q: 'Hoe zit het met CPNP registratie?', a: 'Wij regelen de volledige CPNP registratie voor je producten. Dit is wettelijk verplicht voor cosmetica in de EU en is bij ons inbegrepen.' },
  { value: 'delivery', q: 'Hoe snel kan ik mijn producten ontvangen?', a: 'Na goedkeuring van je design worden je producten binnen 2-3 weken geproduceerd en geleverd. Verzending is gratis binnen Nederland.' },
  { value: 'reorder', q: 'Hoe werkt nabestellen?', a: 'Nabestellen is eenvoudig via je persoonlijke dashboard. Je design wordt opgeslagen zodat je met één klik kunt nabestellen wanneer je voorraad aanvult.' }
]

const howItWorksSteps = [
  { num: 1, title: 'Start Vragenlijst', desc: 'Beantwoord vragen over je stijl, kleuren en merkvoorkeuren', icon: ClipboardList },
  { num: 2, title: 'Kies Je Design', desc: 'Selecteer kleuren, patronen en jouw unieke merkidentiteit', icon: Palette },
  { num: 3, title: 'Ontvang Preview', desc: 'Bekijk je gepersonaliseerde ontwerp en geef feedback', icon: Sparkles },
  { num: 4, title: 'Wij Leveren', desc: 'Full-colour print productie en snelle levering naar jouw salon', icon: Truck }
]

const howItWorksImages = [
  '/img/slide1/logos/salon-logo-modern.jpg',
  '/img/slide1/logos/luxury-salon-branding.jpg', 
  '/img/slide1/logos/modern-hair-studio-logo.jpg',
  '/img/slide1/success-stories/salon-owner-with-custom-products.jpg'
]

const mobileStepImages = [
  { src: '/img/slide1/logos/salon-logo-modern.jpg', alt: 'Modern salon branding voorbeeld' },
  { src: '/img/slide1/logos/luxury-salon-branding.jpg', alt: 'Premium salon product collectie' },
  { src: '/img/slide1/success-stories/salon-owner-with-custom-products.jpg', alt: 'Salon eigenaar met eigen merkproducten' }
]

function MobileProcessStep({ 
  step, 
  index, 
  isLast,
  onVisible
}: { 
  step: { num: number; title: string; desc: string; icon: any };
  index: number;
  isLast: boolean;
  onVisible?: (index: number) => void;
}) {
  const Icon = step.icon;
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.5 });
  
  useEffect(() => {
    if (isInView && onVisible) {
      onVisible(index);
    }
  }, [isInView, index, onVisible]);
  
  return (
    <motion.div 
      ref={ref}
      initial={{ opacity: 0, y: 16 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
      transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94], delay: 0.05 }}
      className="flex items-start gap-4 pl-1"
      style={{ transform: 'translateZ(0)' }}
    >
      <div 
        className="relative z-10 w-14 h-14 rounded-xl flex items-center justify-center shrink-0 shadow-md"
        style={{ background: 'linear-gradient(135deg, #7d55e1 0%, #6b45d1 100%)' }}
      >
        <Icon className="w-6 h-6 text-white" />
      </div>
      
      <div className={`flex-1 pb-5 ${!isLast ? 'border-b border-gray-200/60' : ''}`}>
        <div className="flex items-center justify-between mb-1.5">
          <h3 className="font-bold text-gray-900 text-lg">{step.title}</h3>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-purple-100 text-purple-600">
            {step.num}/4
          </span>
        </div>
        <p className="text-sm text-gray-500 leading-relaxed">{step.desc}</p>
      </div>
    </motion.div>
  );
}

function MobileStepImage({ src, alt }: { src: string; alt: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.3 });
  
  return (
    <motion.div 
      ref={ref}
      initial={{ opacity: 0, y: 12, scale: 0.98 }}
      animate={isInView ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 12, scale: 0.98 }}
      transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94], delay: 0.1 }}
      className="relative my-5 mx-auto"
      style={{ transform: 'translateZ(0)' }}
    >
      <div className="relative rounded-2xl overflow-hidden shadow-lg max-w-[260px] mx-auto">
        <img src={src} alt={alt} className="w-full h-auto object-cover rounded-2xl" loading="lazy" />
        <div className="absolute inset-0 rounded-2xl ring-1 ring-inset ring-black/5" />
      </div>
    </motion.div>
  );
}

function MobileHowItWorks() {
  const headerRef = useRef<HTMLDivElement>(null);
  const headerInView = useInView(headerRef, { once: true, amount: 0.5 });
  const [highestVisibleStep, setHighestVisibleStep] = useState(0);
  
  const handleStepVisible = useCallback((index: number) => {
    setHighestVisibleStep(prev => Math.max(prev, index + 1));
  }, []);
  
  const progressPercent = (highestVisibleStep / howItWorksSteps.length) * 100;
  
  return (
    <section className="md:hidden relative py-12 bg-[#faf9f7] overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-64 h-64 rounded-full opacity-20 blur-[40px]" 
             style={{ background: 'radial-gradient(circle, #e7dbff 0%, transparent 70%)' }} />
        <div className="absolute bottom-0 left-0 w-56 h-56 rounded-full opacity-15 blur-[30px]" 
             style={{ background: 'radial-gradient(circle, #d5e7ff 0%, transparent 70%)' }} />
      </div>
      
      <div className="relative z-10 container mx-auto px-5">
        <motion.div 
          ref={headerRef}
          initial={{ opacity: 0, y: 16 }}
          animate={headerInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
          transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="text-center mb-10"
        >
          <p className="text-xs font-bold uppercase tracking-widest text-amber-700 mb-2">
            4 Simpele Stappen
          </p>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Hoe het <span className="text-amber-700">werkt</span>
          </h2>
          <p className="text-sm text-gray-600">Van idee tot eigen merklijn in no-time</p>
        </motion.div>
        
        <div className="relative">
          <div className="absolute left-7 top-10 bottom-16 w-0.5 bg-gray-200 rounded-full overflow-hidden">
            <div 
              className="w-full rounded-full transition-[height] duration-500 ease-out"
              style={{ 
                height: `${progressPercent}%`,
                background: 'linear-gradient(180deg, #7d55e1 0%, #d4a574 100%)'
              }}
            />
          </div>
          
          <div className="space-y-2">
            {howItWorksSteps.map((step, index) => (
              <div key={step.num}>
                <MobileProcessStep 
                  step={step} 
                  index={index}
                  isLast={index === howItWorksSteps.length - 1}
                  onVisible={handleStepVisible}
                />
                {index < mobileStepImages.length && (
                  <MobileStepImage 
                    src={mobileStepImages[index].src}
                    alt={mobileStepImages[index].alt}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function DesktopHowItWorks() {
  const [activeStep, setActiveStep] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const stepsContainerRef = useRef<HTMLDivElement>(null);
  const firstIconRef = useRef<HTMLDivElement>(null);
  const lastIconRef = useRef<HTMLDivElement>(null);
  const [progressBarDimensions, setProgressBarDimensions] = useState({ top: 0, height: 0 });
  
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"]
  });
  const imageScale = useTransform(scrollYProgress, [0, 0.3, 0.7, 1], [0.95, 1, 1, 0.95]);
  
  useEffect(() => {
    const updateProgressBar = () => {
      if (firstIconRef.current && lastIconRef.current && stepsContainerRef.current) {
        const containerRect = stepsContainerRef.current.getBoundingClientRect();
        const firstRect = firstIconRef.current.getBoundingClientRect();
        const lastRect = lastIconRef.current.getBoundingClientRect();
        
        const top = firstRect.top - containerRect.top + firstRect.height / 2;
        const bottom = lastRect.top - containerRect.top + lastRect.height / 2;
        
        setProgressBarDimensions({ top, height: bottom - top });
      }
    };
    
    // Initial update after DOM is ready
    const timeoutId = setTimeout(updateProgressBar, 100);
    window.addEventListener('resize', updateProgressBar);
    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener('resize', updateProgressBar);
    };
  }, []);
  
  // Calculate progress: 0% at step 0, 33% at step 1, 67% at step 2, 100% at step 3
  const progressHeight = `${(activeStep / 3) * 100}%`;

  return (
    <motion.section 
      ref={sectionRef}
      className="hidden md:block relative py-24 overflow-hidden"
      style={{ background: 'linear-gradient(180deg, #faf9f7 0%, #f5f1ec 100%)' }}
    >
      <div className="relative z-10 h-full flex items-center">
        <div className="container mx-auto px-4 md:px-8 max-w-[1400px]">
          
          <div className="flex items-center gap-12 lg:gap-20 min-h-[85vh]">
            
            {/* Left: Large Image Container (65%) */}
            <div className="flex-[1.3] relative" style={{ willChange: 'transform' }}>
              <motion.div 
                className="relative"
                style={{ scale: imageScale, transform: 'translateZ(0)' }}
              >
                <div 
                  className="relative rounded-[32px] overflow-hidden"
                  style={{ 
                    height: '80vh',
                    maxHeight: '800px',
                    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                    transform: 'translateZ(0)',
                  }}
                >
                  <AnimatePresence mode="wait">
                    {howItWorksImages.map((img, index) => (
                      activeStep === index && (
                        <motion.img
                          key={index}
                          src={img}
                          alt={`Stap ${index + 1}`}
                          className="absolute inset-0 w-full h-full object-cover rounded-[32px]"
                          style={{ willChange: 'opacity' }}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.4, ease: 'easeOut' }}
                        />
                      )
                    ))}
                  </AnimatePresence>
                  
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent pointer-events-none rounded-[32px]" />
                  
                  <div className="absolute bottom-8 left-8 right-8">
                    <div className="flex items-center gap-2">
                      {[0, 1, 2, 3].map((i) => (
                        <div 
                          key={i}
                          className="h-1 flex-1 rounded-full overflow-hidden"
                          style={{ background: 'rgba(255,255,255,0.3)' }}
                        >
                          <div 
                            className="h-full rounded-full transition-all duration-300"
                            style={{ 
                              background: 'linear-gradient(90deg, #fff, rgba(255,255,255,0.8))',
                              width: activeStep >= i ? '100%' : '0%'
                            }}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                
                <div 
                  className="absolute -inset-12 rounded-[50px] -z-10 blur-3xl opacity-60 transition-all duration-500 hidden lg:block"
                  style={{
                    background: [
                      'radial-gradient(circle at 30% 50%, #e7dbff 0%, transparent 50%)',
                      'radial-gradient(circle at 70% 50%, #d5e7ff 0%, transparent 50%)',
                      'radial-gradient(circle at 50% 30%, #7d55e1 0%, transparent 50%)',
                      'radial-gradient(circle at 50% 70%, #d4a574 0%, transparent 50%)',
                    ][activeStep],
                    transform: 'translateZ(0)',
                  }}
                />
              </motion.div>
            </div>
            
            {/* Right: Steps Panel (35%) */}
            <div className="flex-1 max-w-md">
              <div className="mb-12">
                <motion.p 
                  className="text-sm font-bold uppercase tracking-wider text-amber-700 mb-3"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                >
                  4 Simpele Stappen
                </motion.p>
                <motion.h2 
                  className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 leading-[1.1] mb-4"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.1 }}
                >
                  Hoe het <span className="text-amber-700">werkt</span>
                </motion.h2>
                <motion.p 
                  className="text-lg md:text-xl text-gray-600"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.15 }}
                >
                  Van idee tot eigen merklijn in no-time
                </motion.p>
              </div>
              
              <div className="relative" ref={stepsContainerRef}>
                <div 
                  className="absolute left-[23px] w-[2px] bg-gray-200 rounded-full overflow-hidden"
                  style={{ top: progressBarDimensions.top, height: progressBarDimensions.height }}
                >
                  <motion.div 
                    className="w-full rounded-full"
                    style={{ 
                      height: progressHeight,
                      background: 'linear-gradient(180deg, #7d55e1 0%, #d4a574 100%)',
                    }}
                  />
                </div>
                
                <div className="space-y-2">
                  {howItWorksSteps.map((step, index) => {
                    const Icon = step.icon;
                    const isActive = activeStep === index;
                    const isPast = activeStep > index;
                    const isFirst = index === 0;
                    const isLast = index === 3;
                    
                    return (
                      <button
                        key={step.num}
                        onClick={() => setActiveStep(index)}
                        className="relative w-full text-left group hover:translate-x-1 transition-transform duration-200"
                      >
                        <div className="flex items-start gap-5">
                          <div className="relative z-10 flex-shrink-0">
                            <div 
                              ref={isFirst ? firstIconRef : isLast ? lastIconRef : undefined}
                              className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300 ${
                                isActive ? 'shadow-lg shadow-purple-500/30 scale-110' : 'scale-100'
                              }`}
                              style={{ 
                                background: isActive || isPast
                                  ? 'linear-gradient(135deg, #7d55e1 0%, #9b87f5 100%)' 
                                  : '#f3f4f6'
                              }}
                            >
                              <Icon className={`w-5 h-5 transition-colors ${
                                isActive || isPast ? 'text-white' : 'text-gray-400'
                              }`} />
                            </div>
                          </div>
                          
                          <div 
                            className={`flex-1 py-3 px-5 rounded-2xl transition-all duration-300 ${
                              isActive ? 'bg-white shadow-xl border border-gray-100' : 'hover:bg-white/50'
                            }`}
                          >
                            <div className="flex items-center gap-2 mb-1">
                              <span 
                                className="text-xs font-bold uppercase tracking-wider transition-colors duration-300"
                                style={{ color: isActive ? '#7d55e1' : '#9ca3af' }}
                              >
                                Stap {step.num}
                              </span>
                            </div>
                            <h3 className={`text-lg font-bold mb-1 transition-colors duration-300 ${
                              isActive ? 'text-gray-900' : 'text-gray-600'
                            }`}>
                              {step.title}
                            </h3>
                            <p 
                              className={`text-sm text-gray-500 leading-relaxed transition-all duration-300 overflow-hidden ${
                                isActive ? 'max-h-20 opacity-100' : 'max-h-0 opacity-0'
                              }`}
                            >
                              {step.desc}
                            </p>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}

export default function Slide1({ onNext }: StepProps) {
  const [fadeState, setFadeState] = React.useState<'visible' | 'fading-out' | 'fading-in'>('fading-in')
  
  usePreloadNextSteps(['style-selection', 'elegant-styles', 'modern-styles'])
  
  React.useEffect(() => {
    const id = requestAnimationFrame(() => {
      requestAnimationFrame(() => setFadeState('visible'))
    })
    return () => cancelAnimationFrame(id)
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
        <DesktopHowItWorks />
        <MobileHowItWorks />

        {/* Testimonials Section - 3 Column Sliding */}
        <section className="py-16 md:py-24 bg-white relative overflow-hidden">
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

            <ThreeColumnTestimonials testimonials={testimonials} />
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
