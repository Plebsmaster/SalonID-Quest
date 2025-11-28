"use client"

import { useEffect, useRef } from 'react'
import { preloadImages } from '@/lib/utils/image-preloader'
import { getStepImages } from '@/lib/form/image-registry'

export function usePreloadNextSteps(stepIds: string[]) {
  const hasPreloaded = useRef(false)
  
  useEffect(() => {
    if (hasPreloaded.current) return
    hasPreloaded.current = true
    
    const allImages: string[] = []
    
    stepIds.forEach(stepId => {
      const images = getStepImages(stepId)
      allImages.push(...images)
    })
    
    if (allImages.length > 0) {
      preloadImages(allImages).catch(console.warn)
    }
  }, [])
}
