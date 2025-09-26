"use client"

import { useEffect, useState, useRef } from "react"
import { SlideContainer } from "@/components/ui/slide-container"
import { Check, TrendingUp, Sparkles, Award } from "lucide-react"
import type { StepProps } from "@/lib/form/steps"
import { Button } from "@/components/ui/button"
import { useWizard } from "@/lib/form/wizard-context"
import { cn } from "@/lib/utils"

// Package data structure with consistent typing
interface PackageInfo {
  name: string
  tagline: string
  purchasePrice: number
  productCount: number
  boxCount: number
  isPopular?: boolean
  highlights: string[]
}

const packageData: Record<string, PackageInfo> = {
  styling: {
    name: "Styling Pakket",
    tagline: "Complete styling voorraad",
    purchasePrice: 429.60,
    productCount: 48,
    boxCount: 4,
    highlights: [
      "48 styling producten",
      "4 volle dozen",
      "Alle styling varianten",
      "Mousse, Hairspray, Dry Shampoo",
      "Texture & Fiber Paste, Control Cream"
    ]
  },
  retail: {
    name: "Retail Pakket",
    tagline: "Perfect voor doorverkoop",
    purchasePrice: 588.00,
    productCount: 60,
    boxCount: 5,
    isPopular: true,
    highlights: [
      "60 retail producten",
      "5 volle dozen",
      "Complete haarverzorging series",
      "Color, Repair, Curly, No Yellow",
      "Inclusief maskers & styling"
    ]
  },
  complete: {
    name: "Compleet Pakket",
    tagline: "Salon & retail combinatie",
    purchasePrice: 1003.00,
    productCount: 80,
    boxCount: 10,
    highlights: [
      "80 producten totaal",
      "10 volle dozen",
      "20 salon liters (1000ml)",
      "60 retail producten",
      "Alles behalve sulfaatvrij"
    ]
  }
}

// Margin calculator configuration
const marginSliderConfig = {
  min: 20,
  max: 60,
  default: 35,
  presets: [
    { label: "Voorzichtig", value: 25, icon: "🛡️" },
    { label: "Aanbevolen", value: 35, icon: "⭐" },
    { label: "Premium", value: 50, icon: "👑" }
  ]
}

interface PackageCardProps {
  packageType: keyof typeof packageData
  profit: number
  margin: number
  onSelect: (packageId: string) => void
}

function PackageCard({ packageType, profit, margin, onSelect }: PackageCardProps) {
  const pkg = packageData[packageType]
  const [isHovered, setIsHovered] = useState(false)
  const [animatedProfit, setAnimatedProfit] = useState(0)

  // Animate profit number with count-up effect - neurologically optimized timing
  useEffect(() => {
    const startTime = Date.now()
    const duration = 600 // Longer duration for better psychological impact
    const startValue = animatedProfit
    const endValue = profit

    const animate = () => {
      const now = Date.now()
      const progress = Math.min((now - startTime) / duration, 1)
      
      // Spring easing for more satisfying animation
      const easeOutElastic = (t: number) => {
        const p = 0.3
        return Math.pow(2, -10 * t) * Math.sin((t - p / 4) * (2 * Math.PI) / p) + 1
      }
      
      const currentValue = startValue + (endValue - startValue) * easeOutElastic(progress)
      
      setAnimatedProfit(currentValue)
      
      if (progress < 1) {
        requestAnimationFrame(animate)
      }
    }
    
    requestAnimationFrame(animate)
  }, [profit])

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('nl-NL', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount)
  }

  // Dynamic green intensity based on margin
  const getGreenIntensity = () => {
    if (margin < 30) return 'bg-gradient-to-br from-green-50 to-green-100 border-green-300 text-green-700'
    if (margin < 45) return 'bg-gradient-to-br from-green-100 to-green-200 border-green-400 text-green-800'
    return 'bg-gradient-to-br from-green-200 to-green-300 border-green-500 text-green-900'
  }

  // Calculate selling price
  const sellingPrice = pkg.purchasePrice + profit

  return (
    <div 
      className={cn(
        "relative bg-white rounded-2xl shadow-lg p-6 transition-all duration-300 flex flex-col h-full",
        "border border-gray-200",
        isHovered && "scale-[1.02] shadow-2xl border-orange-300",
        pkg.isPopular && "ring-2 ring-orange-500 ring-offset-2"
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Popular Badge */}
      {pkg.isPopular && (
        <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 z-10">
          <span className="bg-gradient-to-r from-orange-500 to-orange-600 text-white px-4 py-1 rounded-full text-sm font-bold shadow-lg flex items-center gap-1">
            <Sparkles className="w-4 h-4" />
            POPULAIR
          </span>
        </div>
      )}

      {/* Header */}
      <div className="mb-4 pt-2">
        <h3 className="text-xl font-bold text-gray-900 mb-1">{pkg.name}</h3>
        <p className="text-gray-600 text-sm">{pkg.tagline}</p>
      </div>

      {/* Investment Price */}
      <div className="mb-4">
        <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Uw investering:</p>
        <p className="text-2xl font-semibold text-gray-800">
          {formatCurrency(pkg.purchasePrice)}
        </p>
      </div>

      {/* Highlights */}
      <ul className="mb-6 flex-grow space-y-2">
        {pkg.highlights.map((highlight, index) => (
          <li key={index} className="flex items-start">
            <Check className="w-5 h-5 text-green-500 mr-2 flex-shrink-0 mt-0.5" />
            <span className="text-sm text-gray-700">{highlight}</span>
          </li>
        ))}
      </ul>

      {/* Profit Display - Large and Prominent with neurological optimization */}
      <div className={cn(
        "rounded-xl border-2 p-5 mb-6 text-center transition-all duration-500 relative overflow-hidden",
        getGreenIntensity(),
        isHovered && "transform scale-105 shadow-2xl"
      )}>
        {/* Animated background gradient for psychological impact */}
        <div className="absolute inset-0 bg-gradient-to-br from-transparent via-green-400/10 to-transparent animate-shimmer" />
        
        <div className="relative z-10">
          <div className="flex items-center justify-center gap-2 mb-2">
            <TrendingUp className={cn(
              "w-5 h-5 transition-transform duration-500",
              isHovered && "rotate-12 scale-110"
            )} />
            <p className="text-xs font-bold uppercase tracking-wider">
              UW WINST
            </p>
          </div>
          <p className={cn(
            "text-4xl font-bold mb-1 transition-all duration-500",
            isHovered && "text-5xl",
            margin >= 45 && "animate-pulse-subtle"
          )}>
            {formatCurrency(Math.round(animatedProfit))}
          </p>
          <p className="text-sm opacity-90">bij {margin}% marge</p>
          
          {/* Selling price hint with emphasis */}
          <div className="mt-3 pt-3 border-t border-green-300/50">
            <p className="text-xs opacity-75">Verkoopprijs: <span className="font-semibold">{formatCurrency(sellingPrice)}</span></p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="space-y-3">
        <button 
          className="w-full text-center text-gray-600 hover:text-gray-800 transition-colors text-sm font-medium"
          onClick={() => console.log('Show details for', packageType)}
        >
          Bekijk details →
        </button>
        <Button
          onClick={() => onSelect(packageType)}
          className={cn(
            "w-full font-bold py-4 px-6 rounded-xl transition-all duration-200",
            pkg.isPopular 
              ? "bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white shadow-lg hover:shadow-xl"
              : "bg-orange-500 hover:bg-orange-600 text-white"
          )}
        >
          Bestel pakket
        </Button>
      </div>
    </div>
  )
}

export default function Slide56({ formData, updateFormData, onNext }: StepProps) {
  const [margin, setMargin] = useState(marginSliderConfig.default)
  const [sliderValue, setSliderValue] = useState(marginSliderConfig.default)
  const [hasSubmittedData, setHasSubmittedData] = useState(false)
  const [isSubmittingData, setIsSubmittingData] = useState(false)
  const [submissionError, setSubmissionError] = useState<string | null>(null)
  const { submitForm } = useWizard()

  // Calculate profit for each package
  const calculateProfit = (purchasePrice: number) => {
    return (purchasePrice * margin / 100)
  }

  // Submit questionnaire data automatically on mount
  useEffect(() => {
    const submitQuestionnaireData = async () => {
      if (hasSubmittedData) return
      
      setIsSubmittingData(true)
      setSubmissionError(null)
      
      try {
        console.log('[v0] Slide56: Auto-submitting questionnaire data to database...')
        await submitForm()
        setHasSubmittedData(true)
        console.log('[v0] Slide56: Questionnaire data submitted successfully!')
        
        // Persist completion in form data
        const ts = new Date().toISOString()
        updateFormData({
          processCompleted: true,
          processCompletedAt: ts,
        })
        
        // Keep localStorage behavior for backwards compatibility
        try {
          localStorage.setItem("salonid:processCompleted", "true")
          localStorage.setItem("salonid:dateISO", ts)
        } catch {}
        
      } catch (error) {
        console.error('[v0] Slide56: Failed to submit questionnaire data:', error)
        setSubmissionError(error instanceof Error ? error.message : 'Failed to save questionnaire data')
      } finally {
        setIsSubmittingData(false)
      }
    }
    
    submitQuestionnaireData()
  }, [submitForm, hasSubmittedData, updateFormData])

  // Handle slider change with smooth transition
  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value)
    setSliderValue(value)
    // Debounce the actual margin update for smoother performance
    setTimeout(() => setMargin(value), 50)
  }

  // Handle preset button clicks
  const handlePresetClick = (value: number) => {
    setSliderValue(value)
    setMargin(value)
  }

  // Handle package selection
  const handleSelectPackage = (packageId: string) => {
    // Navigate to Shopify with selected package and margin
    const pkg = packageData[packageId as keyof typeof packageData]
    const profit = calculateProfit(pkg.purchasePrice)
    const sellingPrice = pkg.purchasePrice + profit
    
    // Store selection in localStorage for Shopify
    try {
      localStorage.setItem('salonid:selectedPackage', JSON.stringify({
        packageId,
        margin,
        profit,
        sellingPrice,
        purchasePrice: pkg.purchasePrice
      }))
    } catch {}
    
    // Navigate to Shopify
    window.location.href = `https://salonid.com/shop?package=${packageId.toUpperCase()}&margin=${margin}`
  }

  // Get gradient position for slider thumb
  const getSliderBackground = () => {
    const percentage = ((sliderValue - marginSliderConfig.min) / (marginSliderConfig.max - marginSliderConfig.min)) * 100
    return `linear-gradient(to right, #f97316 0%, #10b981 ${percentage}%, #e5e7eb ${percentage}%)`
  }

  return (
    <SlideContainer width="wide">
      <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-3">
            Kies uw pakket & bereken uw winst
          </h1>
          <p className="text-lg text-gray-600">
            Ontdek direct wat u kunt verdienen met uw eigen productlijn
          </p>
        </div>

        {/* Margin Calculator Section */}
        <div className="mb-12 bg-white rounded-2xl shadow-xl p-6 sm:p-8 border border-gray-100">
          <div className="max-w-3xl mx-auto">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-2xl font-bold text-gray-900">Bereken uw winst</h2>
              <Award className="w-8 h-8 text-orange-500" />
            </div>
            
            <p className="text-gray-600 mb-8">
              Sleep de schuif en zie direct wat u kunt verdienen
            </p>
            
            {/* Slider Container */}
            <div className="relative mb-8">
              {/* Value Label Above Slider */}
              <div 
                className="absolute -top-10 transform -translate-x-1/2 bg-gray-900 text-white px-3 py-1 rounded-full text-sm font-bold transition-all duration-200"
                style={{ 
                  left: `${((sliderValue - marginSliderConfig.min) / (marginSliderConfig.max - marginSliderConfig.min)) * 100}%` 
                }}
              >
                {sliderValue}%
              </div>
              
              {/* Custom Styled Slider */}
              <input
                type="range"
                min={marginSliderConfig.min}
                max={marginSliderConfig.max}
                value={sliderValue}
                onChange={handleSliderChange}
                className="w-full h-3 rounded-lg appearance-none cursor-pointer slider-thumb"
                style={{
                  background: getSliderBackground()
                }}
              />
              
              {/* Min/Max Labels */}
              <div className="flex justify-between mt-2 text-xs text-gray-500">
                <span>{marginSliderConfig.min}%</span>
                <span>{marginSliderConfig.max}%</span>
              </div>
            </div>

            {/* Central Display */}
            <div className="text-center mb-8">
              <p className="text-4xl font-bold bg-gradient-to-r from-orange-500 to-green-500 bg-clip-text text-transparent">
                {margin}% winstmarge
              </p>
            </div>

            {/* Preset Buttons */}
            <div className="grid grid-cols-3 gap-4">
              {marginSliderConfig.presets.map((preset) => (
                <button
                  key={preset.value}
                  onClick={() => handlePresetClick(preset.value)}
                  className={cn(
                    "px-4 py-3 rounded-xl border-2 transition-all duration-200 font-medium",
                    margin === preset.value 
                      ? "bg-orange-500 border-orange-500 text-white shadow-lg scale-105"
                      : "bg-white border-gray-300 hover:border-orange-300 hover:bg-orange-50"
                  )}
                >
                  <span className="text-xl mb-1">{preset.icon}</span>
                  <p className="text-sm">{preset.label}</p>
                  <p className="text-xs opacity-75">{preset.value}%</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Package Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {Object.entries(packageData).map(([key]) => (
            <PackageCard
              key={key}
              packageType={key as keyof typeof packageData}
              profit={calculateProfit(packageData[key as keyof typeof packageData].purchasePrice)}
              margin={margin}
              onSelect={handleSelectPackage}
            />
          ))}
        </div>

        {/* Submission Error */}
        {submissionError && (
          <div className="bg-red-50 border-2 border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-600 text-sm">{submissionError}</p>
            <button 
              onClick={() => window.location.reload()} 
              className="mt-2 text-red-600 underline text-sm"
            >
              Probeer opnieuw
            </button>
          </div>
        )}

        {/* Bottom CTA Section */}
        <div className="text-center py-8 border-t border-gray-200">
          <p className="text-sm text-gray-500 mb-4">
            {isSubmittingData ? "Uw keuzes worden opgeslagen..." : "Uw ontwerpkeuzes zijn veilig opgeslagen"}
          </p>
          <button
            onClick={() => handleSelectPackage('complete')}
            className="text-orange-500 hover:text-orange-600 font-medium transition-colors"
          >
            Of stel zelf uw pakket samen →
          </button>
        </div>
      </section>

      {/* Custom CSS for slider and animations */}
      <style jsx>{`
        .slider-thumb::-webkit-slider-thumb {
          appearance: none;
          width: 28px;
          height: 28px;
          background: linear-gradient(135deg, #fff 0%, #fef3c7 100%);
          border: 4px solid #f97316;
          border-radius: 50%;
          cursor: pointer;
          box-shadow: 0 4px 12px rgba(249,115,22,0.3);
          transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }
        
        .slider-thumb::-webkit-slider-thumb:hover {
          transform: scale(1.3) translateY(-2px);
          box-shadow: 0 6px 20px rgba(249,115,22,0.5);
          border-color: #ea580c;
        }
        
        .slider-thumb::-webkit-slider-thumb:active {
          transform: scale(1.15);
        }
        
        .slider-thumb::-moz-range-thumb {
          width: 28px;
          height: 28px;
          background: linear-gradient(135deg, #fff 0%, #fef3c7 100%);
          border: 4px solid #f97316;
          border-radius: 50%;
          cursor: pointer;
          box-shadow: 0 4px 12px rgba(249,115,22,0.3);
          transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }
        
        .slider-thumb::-moz-range-thumb:hover {
          transform: scale(1.3) translateY(-2px);
          box-shadow: 0 6px 20px rgba(249,115,22,0.5);
          border-color: #ea580c;
        }
        
        .slider-thumb::-moz-range-thumb:active {
          transform: scale(1.15);
        }
        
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
        
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(200%); }
        }
        
        @keyframes pulse-subtle {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.02); opacity: 0.95; }
        }
        
        .animate-fadeIn {
          animation: fadeIn 0.5s ease-out;
        }
        
        .animate-shimmer {
          animation: shimmer 3s ease-in-out infinite;
        }
        
        .animate-pulse-subtle {
          animation: pulse-subtle 2s ease-in-out infinite;
        }
        
        /* Neurological color transitions for high margins */
        .high-margin-glow {
          box-shadow: 
            0 0 20px rgba(34, 197, 94, 0.3),
            0 0 40px rgba(34, 197, 94, 0.2),
            0 0 60px rgba(34, 197, 94, 0.1);
        }
      `}</style>
    </SlideContainer>
  )
}