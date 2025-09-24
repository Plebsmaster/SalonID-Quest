/**
 * Image loader utility for folder-based multi-image carousels
 * Automatically loads multiple images for choice cards from organized folders
 */

export interface ImageInfo {
  src: string
  alt: string
  index: number
}

export interface ChoiceWithImages {
  key: string
  label: string
  images: ImageInfo[]
  hasMultipleImages: boolean
  fallbackImageSrc?: string
}

/**
 * Load images for a specific choice from its folder
 * Convention: /img/{slideFolder}/{choiceKey}/1.jpg, 2.jpg, etc.
 */
export function loadImagesForChoice(
  slideFolder: string, 
  choiceKey: string, 
  maxImages: number = 10
): ImageInfo[] {
  const images: ImageInfo[] = []
  
  // Try to load images 1.jpg through maxImages.jpg
  for (let i = 1; i <= maxImages; i++) {
    const imagePath = `/img/${slideFolder}/${choiceKey}/${i}.jpg`
    images.push({
      src: imagePath,
      alt: `${choiceKey} option ${i}`,
      index: i
    })
  }
  
  return images
}

/**
 * Enhanced choice items with multiple images support
 * Fallback to single image if folder doesn't exist
 */
export function createChoiceWithImages(
  slideFolder: string,
  key: string,
  label: string,
  fallbackImageSrc?: string,
  maxImages: number = 5
): ChoiceWithImages {
  const images = loadImagesForChoice(slideFolder, key, maxImages)
  
  return {
    key,
    label,
    images,
    hasMultipleImages: images.length > 1,
    fallbackImageSrc
  }
}

/**
 * Batch create choices with images for a slide
 */
export function createChoicesWithImages(
  slideFolder: string,
  choices: Array<{ key: string; label: string; fallbackImageSrc?: string }>,
  maxImages: number = 5
): ChoiceWithImages[] {
  return choices.map(choice => 
    createChoiceWithImages(
      slideFolder, 
      choice.key, 
      choice.label, 
      choice.fallbackImageSrc,
      maxImages
    )
  )
}

/**
 * Check if image exists (client-side fallback detection)
 */
export function checkImageExists(src: string): Promise<boolean> {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => resolve(true)
    img.onerror = () => resolve(false)
    img.src = src
  })
}

/**
 * Filter out non-existent images (useful for dynamic loading)
 */
export async function filterExistingImages(images: ImageInfo[]): Promise<ImageInfo[]> {
  const existingImages: ImageInfo[] = []
  
  for (const image of images) {
    const exists = await checkImageExists(image.src)
    if (exists) {
      existingImages.push(image)
    }
  }
  
  return existingImages
}