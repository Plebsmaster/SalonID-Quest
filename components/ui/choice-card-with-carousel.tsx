"use client"

import { useState, useEffect } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { ChoiceWithImages, ImageInfo } from "@/lib/utils/image-loader"

interface ChoiceCardWithCarouselProps {
  choice: ChoiceWithImages
  isSelected: boolean
  onClick: () => void
  autoSlide?: boolean
  slideInterval?: number
}

export function ChoiceCardWithCarousel({ 
  choice, 
  isSelected, 
  onClick,
  autoSlide = true,
  slideInterval = 3000
}: ChoiceCardWithCarouselProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [imageErrors, setImageErrors] = useState<Set<number>>(new Set())
  const [validImages, setValidImages] = useState<ImageInfo[]>([])

  // Filter out images that fail to load, use fallback if no images exist
  useEffect(() => {
    const loadImages = async () => {
      const loadedImages: ImageInfo[] = []
      const errorSet = new Set<number>()

      for (const image of choice.images) {
        try {
          await new Promise((resolve, reject) => {
            const img = new Image()
            img.onload = resolve
            img.onerror = reject
            img.src = image.src
          })
          loadedImages.push(image)
        } catch {
          errorSet.add(image.index)
        }
      }

      // If no images loaded and we have a fallback, use it
      if (loadedImages.length === 0 && choice.fallbackImageSrc) {
        loadedImages.push({
          src: choice.fallbackImageSrc,
          alt: `${choice.label} fallback`,
          index: 0
        })
      }

      setValidImages(loadedImages)
      setImageErrors(errorSet)
    }

    loadImages()
  }, [choice.images, choice.fallbackImageSrc])

  // Auto-slide functionality
  useEffect(() => {
    if (!autoSlide || validImages.length <= 1) return

    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => 
        prev >= validImages.length - 1 ? 0 : prev + 1
      )
    }, slideInterval)

    return () => clearInterval(interval)
  }, [autoSlide, slideInterval, validImages.length])

  const goToPreviousImage = (e: React.MouseEvent) => {
    e.stopPropagation()
    setCurrentImageIndex((prev) => 
      prev <= 0 ? validImages.length - 1 : prev - 1
    )
  }

  const goToNextImage = (e: React.MouseEvent) => {
    e.stopPropagation()
    setCurrentImageIndex((prev) => 
      prev >= validImages.length - 1 ? 0 : prev + 1
    )
  }

  const currentImage = validImages[currentImageIndex]

  return (
    <div className="relative">
      <div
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
          <div className="bg-black text-white text-sm font-bold px-4 py-2 rounded-lg">
            {choice.label}
          </div>
        </div>

        {/* Image carousel */}
        <div className="aspect-[3/4] w-full relative">
          {currentImage ? (
            <img 
              src={currentImage.src} 
              alt={currentImage.alt} 
              className="w-full h-full object-cover" 
            />
          ) : (
            <div className="w-full h-full bg-gray-200 flex items-center justify-center">
              <span className="text-gray-500">Loading...</span>
            </div>
          )}

          {/* Navigation arrows - only show if multiple valid images */}
          {validImages.length > 1 && (
            <>
              <button
                onClick={goToPreviousImage}
                className="absolute left-2 top-1/2 transform -translate-y-1/2 z-10 bg-black/50 hover:bg-black/70 text-white rounded-full p-2 transition-all"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={goToNextImage}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 z-10 bg-black/50 hover:bg-black/70 text-white rounded-full p-2 transition-all"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </>
          )}

          {/* Dots indicator - only show if multiple valid images */}
          {validImages.length > 1 && (
            <div className="absolute bottom-3 left-1/2 transform -translate-x-1/2 z-10 flex space-x-2">
              {validImages.map((_, index) => (
                <button
                  key={index}
                  onClick={(e) => {
                    e.stopPropagation()
                    setCurrentImageIndex(index)
                  }}
                  className={`w-2 h-2 rounded-full transition-all ${
                    index === currentImageIndex 
                      ? "bg-white" 
                      : "bg-white/50 hover:bg-white/70"
                  }`}
                />
              ))}
            </div>
          )}

          {/* Image counter */}
          {validImages.length > 1 && (
            <div className="absolute bottom-4 right-4 z-10 bg-black/50 text-white text-xs px-2 py-1 rounded">
              {currentImageIndex + 1} / {validImages.length}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}