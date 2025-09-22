"use client"

import { useEffect, useState, useCallback, useRef } from "react"
import { SlideContainer } from "@/components/ui/slide-container"
import { getTypographyClasses } from "@/lib/typography"
import { CheckCircle, Clock, Phone, Package, Send, Info, Mail, ChevronLeft, ChevronRight } from "lucide-react"
import ReactCanvasConfetti from "react-canvas-confetti"
import type { StepProps } from "@/lib/form/steps"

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
    icon: Package,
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

export default function Slide56({ updateFormData }: StepProps) {
  const [currentStep, setCurrentStep] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const refAnimationInstance = useRef<any>(null)

  // Make confetti shot
  const makeShot = useCallback((particleRatio: number, opts: any) => {
    refAnimationInstance.current &&
      refAnimationInstance.current({
        ...opts,
        origin: { y: 0.7 },
        particleCount: Math.floor(200 * particleRatio)
      })
  }, [])

  // Fire confetti with multiple shots for a celebration effect
  const fire = useCallback(() => {
    makeShot(0.25, {
      spread: 26,
      startVelocity: 55
    })

    makeShot(0.2, {
      spread: 60
    })

    makeShot(0.35, {
      spread: 100,
      decay: 0.91,
      scalar: 0.8
    })

    makeShot(0.1, {
      spread: 120,
      startVelocity: 25,
      decay: 0.92,
      scalar: 1.2
    })

    makeShot(0.1, {
      spread: 120,
      startVelocity: 45
    })
  }, [makeShot])

  useEffect(() => {
    const ts = new Date().toISOString()

    // Persist completion in global form state
    updateFormData({
      processCompleted: true,
      processCompletedAt: ts,
    })

    // Keep your localStorage behavior
    try {
      localStorage.setItem("salonid:processCompleted", "true")
      localStorage.setItem("salonid:dateISO", ts)
    } catch {}

    // Fire confetti when page loads
    const timer = setTimeout(() => {
      fire()
    }, 500) // Small delay for better effect

    return () => clearTimeout(timer)
  }, [updateFormData, fire])

  // Auto-rotate steps
  useEffect(() => {
    if (isPaused) return

    const interval = setInterval(() => {
      setCurrentStep((prev) => (prev + 1) % timelineSteps.length)
    }, 3000) // Change step every 3 seconds

    return () => clearInterval(interval)
  }, [isPaused])

  const goToStep = (index: number) => {
    setCurrentStep(index)
    setIsPaused(true)
    // Resume auto-rotation after 5 seconds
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

      <section className="w-full max-w-4xl mx-auto">
        {/* Success Header - Minimal and Corporate */}
        <div className="text-center mb-12">
          <div className="w-16 h-16 mx-auto mb-6 bg-gray-900 rounded-full flex items-center justify-center">
            <CheckCircle className="w-9 h-9 text-white" strokeWidth={1.5} />
          </div>

          <h1 className="text-3xl font-bold text-gray-900 mb-3">
            Wij gaan voor je aan de slag!
          </h1>
          
          <p className="text-gray-600 text-lg">
            Bedankt voor het invullen van de questionnaire
          </p>
        </div>

        {/* Information Section - Clean and Minimal */}
        <div className="bg-white rounded-lg border border-gray-200 p-8 mb-8 shadow-sm">
          <div className="flex gap-4">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 rounded-full bg-gray-900 flex items-center justify-center">
                <Info className="w-5 h-5 text-white" strokeWidth={2} />
              </div>
            </div>
            <div className="space-y-4">
              <p className="text-gray-700 leading-relaxed">
                We gaan zo snel mogelijk met deze gegevens aan de slag. Wat kun je in de tussentijd van ons verwachten?
              </p>
              
              <p className="text-gray-600 leading-relaxed">
                Zodra de ontwerper de gegevens heeft ontvangen zal hij hiermee aan de slag gaan. Het kan zijn dat er nog vragen zijn, er wordt dan contact met je opgenomen.
              </p>
              
              <p className="text-gray-600 leading-relaxed">
                Wanneer de ontwerper klaar is met het designen van jouw eigen productlijn wordt er ook contact opgenomen voor akkoord.
              </p>
              
              <p className="font-semibold text-gray-900 pt-2">
                Als alles klaar is zal de bestelling zo snel mogelijk worden verzonden!
              </p>
            </div>
          </div>
        </div>

        {/* Automated Timeline Slider */}
        <div className="mb-10">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Wat gebeurt er nu?</h3>
          
          {/* Slider Container */}
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-8">
            {/* Progress Dots */}
            <div className="flex justify-center gap-2 mb-6">
              {timelineSteps.map((_, index) => (
                <button
                  key={index}
                  onClick={() => goToStep(index)}
                  className={`w-2 h-2 rounded-full transition-all duration-300 ${
                    index === currentStep 
                      ? 'w-8 bg-gray-900' 
                      : 'bg-gray-300 hover:bg-gray-400'
                  }`}
                  aria-label={`Go to step ${index + 1}`}
                />
              ))}
            </div>

            {/* Step Content with Animation */}
            <div className="relative h-32 overflow-hidden">
              <div className="flex items-center justify-between absolute inset-0">
                {/* Previous Button */}
                <button
                  onClick={prevStep}
                  className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors duration-200 z-10"
                  aria-label="Previous step"
                >
                  <ChevronLeft className="w-5 h-5 text-gray-700" />
                </button>

                {/* Step Display */}
                <div className="flex-1 px-8">
                  <div 
                    key={currentStep}
                    className="animate-fadeIn text-center"
                  >
                    {/* Step Number and Icon */}
                    <div className="flex justify-center items-center gap-4 mb-4">
                      <div className="w-12 h-12 rounded-full bg-gray-900 flex items-center justify-center">
                        <span className="text-white font-bold text-lg">{currentStepData.number}</span>
                      </div>
                      <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                        <Icon className="w-5 h-5 text-gray-700" />
                      </div>
                    </div>
                    
                    {/* Step Text */}
                    <h4 className="font-semibold text-gray-900 text-lg mb-2">
                      {currentStepData.title}
                    </h4>
                    <p className="text-gray-600">
                      {currentStepData.description}
                    </p>
                  </div>
                </div>

                {/* Next Button */}
                <button
                  onClick={nextStep}
                  className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors duration-200 z-10"
                  aria-label="Next step"
                >
                  <ChevronRight className="w-5 h-5 text-gray-700" />
                </button>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mt-6 h-1 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gray-900 transition-all duration-300"
                style={{ width: `${((currentStep + 1) / timelineSteps.length) * 100}%` }}
              />
            </div>
          </div>
        </div>

        {/* Contact Section - Clean and Professional */}
        <div className="bg-gray-50 rounded-lg border border-gray-200 p-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Heb je nog vragen?
          </h3>
          <p className="text-gray-600 mb-6">
            Neem gerust contact met ons op, we helpen je graag verder!
          </p>
          
          <div className="space-y-4">
            <a 
              href="mailto:info@salonid.com"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors duration-200 font-medium"
            >
              <Mail className="w-5 h-5" />
              info@salonid.com
            </a>
            
            <div>
              <p className="text-sm text-gray-500 mb-1">Of bel ons op</p>
              <p className="text-lg font-semibold text-gray-900">+31 (0)20 123 4567</p>
            </div>
          </div>
        </div>

        {/* Success Indicator - Subtle */}
        <div className="mt-8 text-center">
          <div className="inline-flex items-center gap-2 text-sm text-gray-600">
            <div className="w-2 h-2 rounded-full bg-green-600"></div>
            <span>Je formulier is succesvol verzonden</span>
          </div>

          {/* Celebrate Button - Optional */}
          <button
            onClick={fire}
            className="mt-4 px-4 py-2 text-xs bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors duration-200"
          >
            🎉 Celebrate Again
          </button>
        </div>

        {/* Add fade animation styles */}
        <style jsx>{`
          @keyframes fadeIn {
            from {
              opacity: 0;
              transform: translateY(10px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          
          .animate-fadeIn {
            animation: fadeIn 0.5s ease-in-out;
          }
        `}</style>
      </section>
    </SlideContainer>
  )
}