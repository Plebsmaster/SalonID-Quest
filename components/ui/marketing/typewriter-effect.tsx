'use client'

import React, { useState, useEffect } from 'react'

interface TypewriterEffectProps {
  phrases: string[]
  holdDuration?: number
  typingSpeed?: number
  deletingSpeed?: number
  showCursor?: boolean
  className?: string
}

export function TypewriterEffect({
  phrases,
  holdDuration = 3000,
  typingSpeed = 80,
  deletingSpeed = 40,
  showCursor = true,
  className = ''
}: TypewriterEffectProps) {
  const [currentPhraseIndex, setCurrentPhraseIndex] = useState(0)
  const [displayText, setDisplayText] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)
  const [isWaiting, setIsWaiting] = useState(false)

  useEffect(() => {
    const currentPhrase = phrases[currentPhraseIndex]
    
    if (isWaiting) {
      const waitTimer = setTimeout(() => {
        setIsWaiting(false)
        setIsDeleting(true)
      }, holdDuration)
      return () => clearTimeout(waitTimer)
    }

    if (isDeleting) {
      if (displayText === '') {
        setIsDeleting(false)
        setCurrentPhraseIndex((prev) => (prev + 1) % phrases.length)
      } else {
        const deleteTimer = setTimeout(() => {
          setDisplayText((prev) => prev.slice(0, -1))
        }, deletingSpeed)
        return () => clearTimeout(deleteTimer)
      }
    } else {
      if (displayText === currentPhrase) {
        setIsWaiting(true)
      } else {
        const typeTimer = setTimeout(() => {
          setDisplayText(currentPhrase.slice(0, displayText.length + 1))
        }, typingSpeed)
        return () => clearTimeout(typeTimer)
      }
    }
  }, [displayText, isDeleting, isWaiting, currentPhraseIndex, phrases, holdDuration, typingSpeed, deletingSpeed])

  return (
    <span className={className}>
      {displayText}
      {showCursor && (
        <span className="animate-pulse">|</span>
      )}
    </span>
  )
}
