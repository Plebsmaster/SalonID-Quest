"use client"

import { useEffect, useCallback } from 'react'
import { preloadImages } from '@/lib/utils/image-preloader'
import { getStepImages } from '@/lib/form/image-registry'

export function useImagePreload(stepIds: string[]) {
  useEffect(() => {
    const allImages: string[] = []
    
    stepIds.forEach(stepId => {
      const images = getStepImages(stepId)
      allImages.push(...images)
    })
    
    if (allImages.length > 0) {
      preloadImages(allImages).catch(console.warn)
    }
  }, [stepIds.join(',')])
}

export function usePreloadOnMount(stepIds: string[]) {
  useEffect(() => {
    const loadImages = async () => {
      for (const stepId of stepIds) {
        const images = getStepImages(stepId)
        if (images.length > 0) {
          await preloadImages(images)
        }
      }
    }
    loadImages()
  }, [])
}

export function usePreloadImagesNow() {
  return useCallback((stepIds: string[]) => {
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
