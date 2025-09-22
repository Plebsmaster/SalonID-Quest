"use client"

import { useState, useEffect } from "react"
import { SlideContainer } from "@/components/ui/slide-container"
import { Quote, Sparkles, Lightbulb } from "lucide-react"
import type { StepProps } from "@/lib/form/steps"

const MAX_LEN = 100

export default function Slide49({ updateFormData, formData, onNext, onBack }: StepProps) {
  const initial = (formData?.quote as string | undefined) ?? ""
  const [quote, setQuote] = useState<string>(initial)
  const [selectedExample, setSelectedExample] = useState<string | null>(null)
  const charCount = quote.length

  useEffect(() => {
    // Keep global state in sync as user types
    updateFormData({ quote })
    try {
      localStorage.setItem("salonid:quote", quote)
      localStorage.setItem("salonid:dateISO", new Date().toISOString())
    } catch {}
  }, [quote, updateFormData])

  const handleQuoteChange = (value: string) => {
    if (value.length <= MAX_LEN) setQuote(value)
  }

  const handleExampleClick = (example: string) => {
    setSelectedExample(example)
    setQuote(example)
  }

  const exampleQuotes = [
    {
      text: "Your dream, your brand - We make it happen",
      icon: <Sparkles className="w-5 h-5" />,
      category: "Inspiratie"
    },
    {
      text: "Beauty begins the moment you decide to be yourself",
      icon: <Quote className="w-5 h-5" />,
      category: "Empowerment"
    },
    {
      text: "Professionele haarverzorging voor elk salon",
      icon: <Lightbulb className="w-5 h-5" />,
      category: "Professionaliteit"
    }
  ]

  return (
    <SlideContainer width="wide">
      <section>
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 text-left mb-6">
            Voeg een inspirerende slogan toe
          </h2>

          <div className="max-w-[760px] space-y-4">
            <p className="text-gray-700 text-left leading-relaxed">
              Een krachtige slogan of quote geeft jouw merk persoonlijkheid en maakt het onvergetelijk. 
              Deze tekst wordt stijlvol op de zijkant van jouw verpakking geplaatst.
            </p>
            <p className="text-gray-700 text-left leading-relaxed">
              <span className="font-semibold">Tip:</span> Houd het kort, krachtig en passend bij jouw merkidentiteit. 
              Maximaal 100 karakters voor optimale leesbaarheid.
            </p>
          </div>
        </div>

        {/* Example quotes for inspiration */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Laat je inspireren door deze voorbeelden:
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {exampleQuotes.map((example, index) => (
              <button
                key={index}
                type="button"
                onClick={() => handleExampleClick(example.text)}
                className={`relative border-2 rounded-xl p-4 transition-all duration-300 ease-out hover:shadow-lg hover:scale-105 text-left ${
                  quote === example.text 
                    ? "border-black shadow-lg scale-105" 
                    : "border-gray-200 hover:border-gray-400"
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className={`p-2 rounded-lg ${
                    quote === example.text ? "bg-black text-white" : "bg-gray-100 text-gray-700"
                  }`}>
                    {example.icon}
                  </div>
                  <span className="text-xs font-medium text-gray-500">{example.category}</span>
                </div>
                <p className="text-sm text-gray-700 italic">"{example.text}"</p>
                <p className="text-xs text-gray-500 mt-2">({example.text.length} karakters)</p>
                {quote === example.text && (
                  <div className="absolute top-2 right-2 z-10 flex items-center justify-center w-6 h-6 bg-white rounded-full shadow-lg pointer-events-none">
                    <div className="w-3 h-3 bg-gray-900 rounded-full"></div>
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Quote input area */}
        <div className="bg-gradient-to-r from-gray-50 to-gray-100 p-8 rounded-xl border border-gray-200">
          <h3 className="text-xl font-bold text-gray-900 mb-4">
            Jouw slogan of quote:
          </h3>
          
          <div className="relative">
            <div className="absolute left-4 top-4 text-gray-400">
              <Quote className="w-5 h-5" />
            </div>
            <textarea
              value={quote}
              onChange={(e) => handleQuoteChange(e.target.value)}
              placeholder="Typ hier jouw inspirerende slogan of quote..."
              className="w-full pl-12 pr-4 py-4 border-2 border-gray-300 rounded-lg focus:border-black focus:outline-none focus:ring-4 focus:ring-black focus:ring-opacity-10 resize-none transition-all text-gray-900 placeholder:text-gray-400"
              rows={3}
              maxLength={MAX_LEN}
              style={{ fontStyle: quote ? 'italic' : 'normal' }}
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
              Maximale karakterlimiet bereikt. Maak je tekst korter voor de beste leesbaarheid.
            </div>
          )}

          {charCount > 0 && charCount < 90 && (
            <div className="flex items-center mt-3 text-sm text-green-600">
              <span className="mr-2">✓</span>
              Perfect! Je slogan past goed op de verpakking.
            </div>
          )}
        </div>

        {/* Preview visualization */}
        {quote && (
          <div className="mt-8 p-6 bg-white rounded-xl border-2 border-gray-200">
            <h4 className="text-sm font-semibold text-gray-500 mb-3">Voorvertoning op verpakking:</h4>
            <div className="flex items-center justify-center p-8 bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg">
              <div className="transform -rotate-90 whitespace-nowrap">
                <p className="text-gray-800 italic text-lg font-light tracking-wide">
                  "{quote}"
                </p>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-3 text-center">
              Zo zal jouw slogan op de zijkant van de fles verschijnen
            </p>
          </div>
        )}
      </section>
    </SlideContainer>
  )
}