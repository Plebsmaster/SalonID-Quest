/**
 * Image Preloader Utility
 * Preloads images to ensure instant display without loading states
 */

const preloadedImages = new Set<string>()
const preloadingPromises = new Map<string, Promise<void>>()

/**
 * Preload a single image
 */
function preloadImage(url: string): Promise<void> {
  // If already preloaded, return immediately
  if (preloadedImages.has(url)) {
    return Promise.resolve()
  }

  // If currently preloading, return existing promise
  if (preloadingPromises.has(url)) {
    return preloadingPromises.get(url)!
  }

  // Create new preload promise
  const promise = new Promise<void>((resolve, reject) => {
    const img = new Image()
    
    img.onload = () => {
      preloadedImages.add(url)
      preloadingPromises.delete(url)
      resolve()
    }
    
    img.onerror = () => {
      preloadingPromises.delete(url)
      console.warn(`Failed to preload image: ${url}`)
      // Resolve anyway to not block other images
      resolve()
    }
    
    // Set crossorigin for external images if needed
    img.crossOrigin = 'anonymous'
    img.src = url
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