"use client"

import { useState, useEffect } from 'react'

interface TypewriterEffectProps {
  phrases: string[]
  holdDuration?: number
  className?: string
  showCursor?: boolean
}

export function TypewriterEffect({
  phrases,
  holdDuration = 4000,
  className = '',
  showCursor = true,
}: TypewriterEffectProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    if (typeof window === 'undefined') return
    
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) return

    const interval = setInterval(() => {
      setIsVisible(false)
      setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % phrases.length)
        setIsVisible(true)
      }, 1000)
    }, holdDuration)

    return () => clearInterval(interval)
  }, [phrases.length, holdDuration])

  return (
    <span className={`inline-flex items-baseline ${className}`}>
      <span 
        className="inline-block typewriter-text"
        style={{
          opacity: isVisible ? 1 : 0,
          transform: isVisible ? 'translateY(0)' : 'translateY(8px)',
          transition: 'opacity 1s ease-in-out, transform 1s ease-in-out',
        }}
      >
        {phrases[currentIndex]}
      </span>
      {showCursor && (
        <span 
          className="inline-block w-[2px] h-[0.85em] bg-gray-300 ml-1 opacity-40"
          style={{ 
            animation: 'cursor-blink 1.6s ease-in-out infinite',
            verticalAlign: 'baseline',
          }}
        />
      )}
    </span>
  )
}
