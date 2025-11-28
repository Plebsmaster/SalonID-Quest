/**
 * Image Preloader Utility
 * Preloads images to ensure instant display without loading states
 */

const preloadedImages = new Set<string>()
const preloadingPromises = new Map<string, Promise<void>>()

// Debug flag that can be toggled from the browser console or UI
let DEBUG_PRELOAD = typeof window !== 'undefined' && (window as any).__DEBUG_PRELOAD === true

export function setDebugPreload(enabled: boolean) {
  DEBUG_PRELOAD = enabled
  if (typeof window !== 'undefined') {
    (window as any).__DEBUG_PRELOAD = enabled
  }
  console.log(`[Preload Debug] ${enabled ? 'ENABLED' : 'DISABLED'}`)
}

export function isDebugPreloadEnabled() {
  return DEBUG_PRELOAD
}

/**
 * Preload a single image using link preload for better browser cache integration
 */
function preloadImage(url: string): Promise<void> {
  if (preloadedImages.has(url)) {
    return Promise.resolve()
  }

  if (preloadingPromises.has(url)) {
    return preloadingPromises.get(url)!
  }

  const promise = new Promise<void>((resolve) => {
    if (typeof window === 'undefined') {
      resolve()
      return
    }

    const existingLink = document.querySelector(`link[href="${url}"]`)
    if (existingLink) {
      preloadedImages.add(url)
      resolve()
      return
    }

    const link = document.createElement('link')
    link.rel = 'preload'
    link.as = 'image'
    link.href = url
    
    const startTime = DEBUG_PRELOAD ? performance.now() : 0

    link.onload = () => {
      preloadedImages.add(url)
      preloadingPromises.delete(url)
      if (DEBUG_PRELOAD) {
        console.log(`[Preload] Loaded: ${url} (${Math.round(performance.now() - startTime)}ms)`)
      }
      resolve()
    }
    
    link.onerror = () => {
      preloadingPromises.delete(url)
      if (DEBUG_PRELOAD) {
        console.warn(`[Preload] Failed: ${url}`)
      }
      resolve()
    }
    
    document.head.appendChild(link)

    const img = new Image()
    img.src = url
    img.onload = () => {
      if (!preloadedImages.has(url)) {
        preloadedImages.add(url)
        preloadingPromises.delete(url)
        if (DEBUG_PRELOAD) {
          console.log(`[Preload] Image fallback loaded: ${url}`)
        }
        resolve()
      }
    }
  })

  preloadingPromises.set(url, promise)
  return promise
}

/**
 * Preload multiple images in parallel
 */
export async function preloadImages(urls: string[]): Promise<void> {
  const uniqueUrls = [...new Set(urls)].filter(url => url && url.length > 0)
  await Promise.all(uniqueUrls.map(url => preloadImage(url)))
}

/**
 * Check if an image is already preloaded
 */
export function isImagePreloaded(url: string): boolean {
  return preloadedImages.has(url)
}

/**
 * Clear all preloaded images from cache (useful for memory management)
 */
export function clearPreloadedImages(): void {
  preloadedImages.clear()
  preloadingPromises.clear()
}

/**
 * Get count of preloaded images (for debugging)
 */
export function getPreloadedImageCount(): number {
  return preloadedImages.size
}