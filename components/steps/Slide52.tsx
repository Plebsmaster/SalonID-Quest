"use client"

import { useState, useEffect } from "react"
import { SlideContainer } from "@/components/ui/slide-container"
import { Building2, Award, Star } from "lucide-react"
import type { StepProps } from "@/lib/form/steps"

const MAX_LEN = 100

export default function Slide52({ updateFormData, formData, onNext, onBack }: StepProps) {
  const initial = (formData?.merknaam as string | undefined) ?? ""
  const [merknaam, setMerknaam] = useState<string>(initial)
  const [selectedExample, setSelectedExample] = useState<string | null>(null)
  const charCount = merknaam.length

  useEffect(() => {
    // Keep global state in sync as user types
    updateFormData({ merknaam })
    try {
      localStorage.setItem("salonid:merknaam", merknaam)
      localStorage.setItem("salonid:dateISO", new Date().toISOString())
    } catch {}
  }, [merknaam, updateFormData])

  const handleMerknaamChange = (value: string) => {
    if (value.length <= MAX_LEN) setMerknaam(value)
  }

  const handleExampleClick = (example: string) => {
    setSelectedExample(example)
    setMerknaam(example)
  }

  const exampleBrandNames = [
    {
      text: "SalonID Beauty",
      icon: <Star className="w-5 h-5" />,
      category: "Premium"
    },
    {
      text: "Professional Hair Care",
      icon: <Award className="w-5 h-5" />,
      category: "Professioneel"
    },
    {
      text: "Studio Elegance",
      icon: <Building2 className="w-5 h-5" />,
      category: "Elegant"
    }
  ]

  return (
    <SlideContainer width="wide">
      <section>
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 text-left mb-6">
            Kies jouw unieke merknaam
          </h2>

          <div className="max-w-[760px] space-y-4">
            <p className="text-gray-700 text-left leading-relaxed">
              Jouw merknaam is het gezicht van je producten. Het is het eerste wat klanten zien en onthouden. 
              Kies een naam die past bij jouw salon en de uitstraling die je wilt bereiken.
            </p>
            <p className="text-gray-700 text-left leading-relaxed">
              <span className="font-semibold">Tip:</span> Een goede merknaam is kort, memorabel en onderscheidend. 
              Maximaal 100 karakters voor optimale weergave op de verpakking.
            </p>
          </div>
        </div>

        {/* Example brand names for inspiration */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Laat je inspireren door deze voorbeelden:
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {exampleBrandNames.map((example, index) => (
              <button
                key={index}
                type="button"
                onClick={() => handleExampleClick(example.text)}
                className={`relative border-2 rounded-xl p-4 transition-all duration-300 ease-out hover:shadow-lg hover:scale-105 text-left ${
                  merknaam === example.text 
                    ? "border-black shadow-lg scale-105" 
                    : "border-gray-200 hover:border-gray-400"
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className={`p-2 rounded-lg ${
                    merknaam === example.text ? "bg-black text-white" : "bg-gray-100 text-gray-700"
                  }`}>
                    {example.icon}
                  </div>
                  <span className="text-xs font-medium text-gray-500">{example.category}</span>
                </div>
                <p className="text-sm font-semibold text-gray-900">{example.text}</p>
                <p className="text-xs text-gray-500 mt-2">({example.text.length} karakters)</p>
                {merknaam === example.text && (
                  <div className="absolute top-2 right-2 z-10 flex items-center justify-center w-6 h-6 bg-white rounded-full shadow-lg pointer-events-none">
                    <div className="w-3 h-3 bg-gray-900 rounded-full"></div>
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Brand name input area */}
        <div className="bg-gradient-to-r from-gray-50 to-gray-100 p-8 rounded-xl border border-gray-200">
          <h3 className="text-xl font-bold text-gray-900 mb-4">
            Jouw merknaam:
          </h3>
          
          <div className="relative">
            <div className="absolute left-4 top-4 text-gray-400">
              <Building2 className="w-5 h-5" />
            </div>
            <textarea
              value={merknaam}
              onChange={(e) => handleMerknaamChange(e.target.value)}
              placeholder="Typ hier jouw unieke merknaam..."
              className="w-full pl-12 pr-4 py-4 border-2 border-gray-300 rounded-lg focus:border-black focus:outline-none focus:ring-4 focus:ring-black focus:ring-opacity-10 resize-none transition-all text-gray-900 placeholder:text-gray-400 font-semibold"
              rows={2}
              maxLength={MAX_LEN}
            />
            
            {/* Character counter with visual indicator */}
            <div className="absolute bottom-3 right-3 flex items-center space-x-2">
              <div className="relative w-20 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className={`absolute left-0 top-0 h-full transition-all duration-300 ${
                    charCount >= 90 ? 'bg-red-500' : 
                    charCount >= 70 ? 'bg-orange-500' : 
                    'bg-green-500'
                  }`}
                  style={{ width: `${(charCount / MAX_LEN) * 100}%` }}
                />
              </div>
              <span className={`text-xs font-medium ${
                charCount >= 90 ? 'text-red-600' : 
                charCount >= 70 ? 'text-orange-600' : 
                'text-gray-500'
              }`}>
                {charCount}/{MAX_LEN}
              </span>
            </div>
          </div>

          {/* Status messages */}
          {charCount >= 90 && charCount < MAX_LEN && (
            <div className="flex items-center mt-3 text-sm text-orange-600">
              <span className="mr-2">⚠️</span>
              Je nadert de karakterlimiet. Nog {MAX_LEN - charCount} karakters beschikbaar.
            </div>
          )}

          {charCount === MAX_LEN && (
            <div className="flex items-center mt-3 text-sm text-red-600">
              <span className="mr-2">🚫</span>
              Maximale karakterlimiet bereikt. Overweeg een kortere naam voor optimale weergave.
            </div>
          )}

          {charCount > 0 && charCount < 90 && (
            <div className="flex items-center mt-3 text-sm text-green-600">
              <span className="mr-2">✓</span>
              Perfect! Je merknaam past uitstekend op de verpakking.
            </div>
          )}
        </div>

        {/* Information box */}
        <div className="mt-8 bg-white p-6 rounded-xl border border-gray-200">
          <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
            <span className="mr-2">ℹ️</span>
            Waarom is een goede merknaam belangrijk?
          </h3>
          <ul className="space-y-2 text-sm text-gray-700">
            <li className="flex items-start">
              <span className="mr-2 mt-0.5">•</span>
              <span>Een sterke merknaam creëert herkenning en loyaliteit bij klanten</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2 mt-0.5">•</span>
              <span>Het onderscheidt jouw producten van de concurrentie</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2 mt-0.5">•</span>
              <span>Het communiceert de kwaliteit en professionaliteit van jouw salon</span>
            </li>
          </ul>
        </div>
      </section>
    </SlideContainer>
  )
}