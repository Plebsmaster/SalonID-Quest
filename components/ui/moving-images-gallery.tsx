"use client"

import { useState, useEffect, useRef } from 'react'

interface MovingImagesGalleryProps {
  images: string[]
  className?: string
}

export function MovingImagesGallery({ images, className = '' }: MovingImagesGalleryProps) {
  const [isPaused, setIsPaused] = useState(false)
  
  const duplicatedImages = [...images, ...images, ...images]
  
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <div 
        className="moving-images-container"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={() => setIsPaused(true)}
        onTouchEnd={() => setTimeout(() => setIsPaused(false), 1500)}
      >
        <div className={`moving-images-track ${isPaused ? 'paused' : ''}`}>
          {duplicatedImages.map((image, index) => (
            <div 
              key={`img-${index}`}
              className="moving-images-item"
            >
              <img 
                src={image} 
                alt=""
                className="w-full h-full object-cover rounded-2xl shadow-lg"
                loading="lazy"
              />
            </div>
          ))}
        </div>
      </div>
      <div className="moving-images-fade-left" />
      <div className="moving-images-fade-right" />
    </div>
  )
}

export function MovingImagesColumns({ 
  leftImages, 
  rightImages,
  className = ''
}: { 
  leftImages: string[]
  rightImages: string[] 
  className?: string
}) {
  return (
    <div className={`hidden md:flex gap-4 h-[500px] overflow-hidden ${className}`}>
      <div className="flex-1 overflow-hidden moving-column-fade">
        <div className="moving-column-up">
          {[...leftImages, ...leftImages].map((image, index) => (
            <div key={`left-${index}`} className="mb-4">
              <img 
                src={image} 
                alt=""
                className="w-full aspect-[4/5] object-cover rounded-2xl shadow-lg"
                loading="lazy"
              />
            </div>
          ))}
        </div>
      </div>
      
      <div className="flex-1 overflow-hidden moving-column-fade">
        <div className="moving-column-down">
          {[...rightImages, ...rightImages].map((image, index) => (
            <div key={`right-${index}`} className="mb-4">
              <img 
                src={image} 
                alt=""
                className="w-full aspect-[4/5] object-cover rounded-2xl shadow-lg"
                loading="lazy"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function MobileMovingGallery({ 
  images,
  className = ''
}: { 
  images: string[]
  className?: string
}) {
  const [isPaused, setIsPaused] = useState(false)
  
  const duplicatedImages = [...images, ...images]
  
  return (
    <div className={`md:hidden -mx-4 ${className}`}>
      <div 
        className="mobile-gallery-container px-4"
        onTouchStart={() => setIsPaused(true)}
        onTouchEnd={() => setTimeout(() => setIsPaused(false), 1500)}
        onMouseDown={() => setIsPaused(true)}
        onMouseUp={() => setIsPaused(false)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div className={`mobile-gallery-track ${isPaused ? 'paused' : ''}`}>
          {duplicatedImages.map((image, index) => (
            <div 
              key={`mobile-${index}`} 
              className="mobile-gallery-item shrink-0"
              style={{ width: '55vw' }}
            >
              <img 
                src={image} 
                alt=""
                className="w-full aspect-[4/5] object-cover rounded-2xl shadow-lg"
                loading="lazy"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
