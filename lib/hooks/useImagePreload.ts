"use client"

import { useEffect, useRef } from 'react'
import { preloadImages, isDebugPreloadEnabled } from '@/lib/utils/image-preloader'
import { getStepImages } from '@/lib/form/image-registry'

export function usePreloadNextSteps(stepIds: string[]) {
  const hasPreloaded = useRef(false)
  
  useEffect(() => {
    if (hasPreloaded.current) return
    hasPreloaded.current = true
    
    const allImages: string[] = []
    const debug = isDebugPreloadEnabled()
    
    stepIds.forEach(stepId => {
      const images = getStepImages(stepId)
      if (debug) {
        console.log(`[usePreloadNextSteps] Step "${stepId}" has ${images.length} images`)
      }
      allImages.push(...images)
    })
    
    if (allImages.length > 0) {
      if (debug) {
        console.log(`[usePreloadNextSteps] Preloading ${allImages.length} images for steps: ${stepIds.join(', ')}`)
      }
      const startTime = debug ? performance.now() : 0
      preloadImages(allImages)
        .then(() => {
          if (debug) {
            console.log(`[usePreloadNextSteps] All ${allImages.length} images preloaded in ${Math.round(performance.now() - startTime)}ms`)
          }
        })
        .catch(console.warn)
    }
  }, [])
}
