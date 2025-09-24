"use client"

import { useState, useEffect, useRef } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { ChoiceCardWithCarousel } from "./choice-card-with-carousel"
import { ChoiceWithImages } from "@/lib/utils/image-loader"

interface ResponsiveCarouselWithImagesProps {
  choices: ChoiceWithImages[]
  selectedItem: string | null
  onItemClick: (key: string) => void
  columns?: 1 | 2 | 3 | 4
  autoSlideImages?: boolean
  slideInterval?: number
}

export function ResponsiveCarouselWithImages({ 
  choices, 
  selectedItem, 
  onItemClick,
  columns = 2,
  autoSlideImages = true,
  slideInterval = 3000
}: ResponsiveCarouselWithImagesProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [touchStart, setTouchStart] = useState(0)
  const [touchEnd, setTouchEnd] = useState(0)
  const carouselRef = useRef<HTMLDivElement>(null)

  // Auto-scroll to selected item
  useEffect(() => {
    if (selectedItem) {
      const selectedIndex = choices.findIndex(choice => choice.key === selectedItem)
      if (selectedIndex !== -1) {
        setCurrentIndex(selectedIndex)
      }
    }
  }, [selectedItem, choices])

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientX)
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX)
  }

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return
    
    const distance = touchStart - touchEnd
    const isLeftSwipe = distance > 50
    const isRightSwipe = distance < -50

    if (isLeftSwipe && currentIndex < choices.length - 1) {
      setCurrentIndex(currentIndex + 1)
    }
    if (isRightSwipe && currentIndex > 0) {
      setCurrentIndex(currentIndex - 1)
    }
  }

  const goToPrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1)
    }
  }

  const goToNext = () => {
    if (currentIndex < choices.length - 1) {
      setCurrentIndex(currentIndex + 1)
    }
  }

  const gridClass = columns === 2 
    ? "hidden md:grid md:grid-cols-2 gap-8 max-w-5xl mx-auto"
    : columns === 3
    ? "hidden md:grid md:grid-cols-3 gap-8 max-w-6xl mx-auto"
    : columns === 4
    ? "hidden md:grid md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-7xl mx-auto"
    : "hidden md:grid md:grid-cols-1 gap-8 max-w-5xl mx-auto"

  return (
    <>
      {/* Desktop grid layout */}
      <div className={gridClass}>
        {choices.map((choice) => (
          <ChoiceCardWithCarousel
            key={choice.key}
            choice={choice}
            isSelected={selectedItem === choice.key}
            onClick={() => onItemClick(choice.key)}
            autoSlide={autoSlideImages}
            slideInterval={slideInterval}
          />
        ))}
      </div>

      {/* Mobile carousel layout */}
      <div className="md:hidden">
        <div 
          ref={carouselRef}
          className="overflow-hidden"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <div 
            className="flex transition-transform duration-300 ease-in-out"
            style={{ transform: `translateX(-${currentIndex * 100}%)` }}
          >
            {choices.map((choice) => (
              <div key={choice.key} className="w-full flex-shrink-0 px-4">
                <ChoiceCardWithCarousel
                  choice={choice}
                  isSelected={selectedItem === choice.key}
                  onClick={() => onItemClick(choice.key)}
                  autoSlide={autoSlideImages}
                  slideInterval={slideInterval}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Mobile navigation */}
        <div className="flex items-center justify-center mt-6 space-x-4">
          <button
            onClick={goToPrevious}
            disabled={currentIndex === 0}
            className="p-2 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          
          <div className="flex space-x-2">
            {choices.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={`w-3 h-3 rounded-full transition-colors ${
                  index === currentIndex ? "bg-gray-900" : "bg-gray-300"
                }`}
              />
            ))}
          </div>
          
          <button
            onClick={goToNext}
            disabled={currentIndex === choices.length - 1}
            className="p-2 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>

        {/* Mobile position indicator */}
        <div className="text-center mt-4 text-sm text-gray-500">
          {currentIndex + 1} van {choices.length}
        </div>
      </div>
    </>
  )
}