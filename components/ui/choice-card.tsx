"use client"

import { useState, useEffect, useRef } from "react"
import { ChevronLeft, ChevronRight, Check } from "lucide-react"
import { preloadImages } from "@/lib/utils/image-preloader"

interface ChoiceCardProps {
  label: string
  imageSrc: string
  alt: string
  isSelected: boolean
  onClick: () => void
  images?: string[]  // Optional array of images for slider
}

export function ChoiceCard({ label, imageSrc, alt, isSelected, onClick, images }: ChoiceCardProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [imagesReady, setImagesReady] = useState(false)
  const intervalRef = useRef<number | null>(null)
  const hasPreloaded = useRef(false)

  // Use images array if provided, otherwise fall back to single imageSrc
  const imageArray = images && images.length > 0 ? images : [imageSrc]
  const hasMultipleImages = imageArray.length > 1
  
  // Preload images immediately when component mounts (fallback safety net)
  useEffect(() => {
    if (hasPreloaded.current) return
    hasPreloaded.current = true
    
    preloadImages(imageArray).then(() => {
      setImagesReady(true)
    })
  }, [])

  // Auto-slide functionality for multiple images
  useEffect(() => {
    if (hasMultipleImages && !isSelected) {
      // Auto-slide every 3 seconds when not selected
      intervalRef.current = window.setInterval(() => {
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
        onClick={onClick}
        className={`relative rounded-xl overflow-hidden cursor-pointer transition-all transform hover:scale-105 ${
          isSelected ? "md:ring-4 md:ring-gray-900 md:ring-offset-2" : ""
        }`}
      >
        {/* Mobile selection overlay - internal border that won't get clipped */}
        {isSelected && (
          <div className="md:hidden absolute inset-0 z-10 pointer-events-none">
            <div className="absolute inset-0 rounded-xl ring-2 ring-gray-900/90"></div>
          </div>
        )}

        {/* Desktop selection indicator - only show on larger screens */}
        {isSelected && (
          <div className="hidden md:flex absolute top-4 right-4 z-20 items-center justify-center w-8 h-8 bg-white rounded-full shadow-lg">
            <div className="w-4 h-4 bg-gray-900 rounded-full"></div>
          </div>
        )}

        {/* Mobile selection badge - clear and prominent at bottom */}
        {isSelected && (
          <div className="md:hidden absolute bottom-3 left-1/2 -translate-x-1/2 z-30 bg-black/90 text-white text-xs font-medium px-3 py-1.5 rounded-full flex items-center gap-1.5">
            <Check className="w-3.5 h-3.5" />
            <span>GESELECTEERD</span>
          </div>
        )}

        {/* Label */}
        <div className="absolute top-4 left-4 z-20">
          <div className="bg-black text-white text-sm font-bold px-4 py-2 rounded-lg">{label}</div>
        </div>

        {/* Image container with slider - bg-gray-200 provides smooth visual during load */}
        <div className="aspect-[3/4] w-full relative bg-gray-200">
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
                      loading={index === 0 ? "eager" : "lazy"}
                      decoding="async"
                    />
                  ))}
                </div>
              </div>

              {/* Navigation arrows (only visible on hover on desktop) */}
              <div className="hidden md:flex absolute inset-0 items-center justify-between px-2 opacity-0 hover:opacity-100 transition-opacity">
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

              {/* Gradient scrim for better dot contrast */}
              <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-black/40 to-transparent pointer-events-none"></div>

              {/* Dot indicators - smaller and more subtle for image slider */}
              <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-1 z-20">
                {imageArray.map((_, index) => (
                  <button
                    key={index}
                    onClick={(e) => handleDotClick(index, e)}
                    className={`rounded-full transition-all touch-target-sm ${
                      index === currentImageIndex 
                        ? 'w-2 h-2 bg-white shadow-sm' 
                        : 'w-1.5 h-1.5 bg-white/70 hover:bg-white/90'
                    }`}
                    style={{ minWidth: '24px', minHeight: '24px' }}
                    aria-label={`Go to image ${index + 1}`}
                  >
                    <span className={`block mx-auto rounded-full transition-all ${
                      index === currentImageIndex 
                        ? 'w-2 h-2 bg-white' 
                        : 'w-1.5 h-1.5 bg-white/70'
                    }`}></span>
                  </button>
                ))}
              </div>
            </>
          ) : (
            /* Single image (backward compatible) */
            <>
              <img 
                src={imageArray[0] || "/placeholder.svg"} 
                alt={alt} 
                className="w-full h-full object-cover"
                loading="eager"
                decoding="async"
              />
              {/* Add gradient for consistency even on single images when selected on mobile */}
              {isSelected && (
                <div className="md:hidden absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-black/40 to-transparent pointer-events-none"></div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}