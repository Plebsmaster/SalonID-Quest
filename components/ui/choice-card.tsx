"use client"

import { useState, useEffect, useRef } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { preloadImages } from "@/lib/utils/image-preloader"

interface ChoiceCardProps {
  label: string
  imageSrc: string
  alt: string
  isSelected: boolean
  onClick: () => void
  images?: string[]  // NEW: Optional array of images for slider
}

export function ChoiceCard({ label, imageSrc, alt, isSelected, onClick, images }: ChoiceCardProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [isPreloading, setIsPreloading] = useState(false)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  // Use images array if provided, otherwise fall back to single imageSrc
  const imageArray = images && images.length > 0 ? images : [imageSrc]
  const hasMultipleImages = imageArray.length > 1

  // Preload all images when component mounts or images change
  useEffect(() => {
    if (imageArray.length > 0) {
      setIsPreloading(true)
      preloadImages(imageArray).then(() => {
        setIsPreloading(false)
      })
    }
  }, [imageArray.join(',')])

  // Auto-slide functionality for multiple images
  useEffect(() => {
    if (hasMultipleImages && !isSelected) {
      // Auto-slide every 3 seconds when not selected
      intervalRef.current = setInterval(() => {
        setCurrentImageIndex((prev) => (prev + 1) % imageArray.length)
      }, 3000)
    } else {
      // Clear interval when selected or single image
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [hasMultipleImages, isSelected, imageArray.length])

  const goToPrevious = (e: React.MouseEvent) => {
    e.stopPropagation() // Prevent card selection
    setCurrentImageIndex((prev) => (prev - 1 + imageArray.length) % imageArray.length)
  }

  const goToNext = (e: React.MouseEvent) => {
    e.stopPropagation() // Prevent card selection
    setCurrentImageIndex((prev) => (prev + 1) % imageArray.length)
  }

  const handleDotClick = (index: number, e: React.MouseEvent) => {
    e.stopPropagation() // Prevent card selection
    setCurrentImageIndex(index)
  }

  return (
    <div className="relative">
      <div
        ref={containerRef}
        onClick={onClick}
        className={`relative rounded-xl overflow-hidden cursor-pointer transition-all transform hover:scale-105 ${
          isSelected ? "ring-4 ring-gray-900 ring-offset-2" : ""
        }`}
      >
        {/* Selection indicator */}
        {isSelected && (
          <div className="absolute top-4 right-4 z-20 flex items-center justify-center w-8 h-8 bg-white rounded-full shadow-lg">
            <div className="w-4 h-4 bg-gray-900 rounded-full"></div>
          </div>
        )}

        {/* Label */}
        <div className="absolute top-4 left-4 z-20">
          <div className="bg-black text-white text-sm font-bold px-4 py-2 rounded-lg">{label}</div>
        </div>

        {/* Image container with slider */}
        <div className="aspect-[3/4] w-full relative bg-gray-100">
          {hasMultipleImages ? (
            <>
              {/* Image slider */}
              <div className="relative w-full h-full overflow-hidden">
                <div 
                  className="flex transition-transform duration-500 ease-in-out h-full"
                  style={{ transform: `translateX(-${currentImageIndex * 100}%)` }}
                >
                  {imageArray.map((img, index) => (
                    <img
                      key={index}
                      src={img || "/placeholder.svg"}
                      alt={`${alt} - view ${index + 1}`}
                      className="w-full h-full object-cover flex-shrink-0"
                      loading="eager"
                      decoding="async"
                    />
                  ))}
                </div>
              </div>

              {/* Navigation arrows (only visible on hover) */}
              <div className="absolute inset-0 flex items-center justify-between px-2 opacity-0 hover:opacity-100 transition-opacity">
                <button
                  onClick={goToPrevious}
                  className="p-1 rounded-full bg-white/80 shadow-md hover:bg-white transition-colors"
                  aria-label="Previous image"
                >
                  <ChevronLeft className="w-5 h-5 text-gray-800" />
                </button>
                <button
                  onClick={goToNext}
                  className="p-1 rounded-full bg-white/80 shadow-md hover:bg-white transition-colors"
                  aria-label="Next image"
                >
                  <ChevronRight className="w-5 h-5 text-gray-800" />
                </button>
              </div>

              {/* Dot indicators */}
              <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-1 z-10">
                {imageArray.map((_, index) => (
                  <button
                    key={index}
                    onClick={(e) => handleDotClick(index, e)}
                    className={`w-1.5 h-1.5 rounded-full transition-all ${
                      index === currentImageIndex 
                        ? 'w-4 bg-white' 
                        : 'bg-white/60 hover:bg-white/80'
                    }`}
                    aria-label={`Go to image ${index + 1}`}
                  />
                ))}
              </div>
            </>
          ) : (
            /* Single image (backward compatible) */
            <img 
              src={imageArray[0] || "/placeholder.svg"} 
              alt={alt} 
              className="w-full h-full object-cover"
              loading="eager"
              decoding="async"
            />
          )}
        </div>
      </div>
    </div>
  )
}