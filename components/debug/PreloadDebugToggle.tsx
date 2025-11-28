"use client"

import { useState, useEffect } from "react"
import { Image, ImageOff } from "lucide-react"
import { setDebugPreload, isDebugPreloadEnabled, getPreloadedImageCount } from "@/lib/utils/image-preloader"

export function PreloadDebugToggle() {
  const [isEnabled, setIsEnabled] = useState(false)
  const [imageCount, setImageCount] = useState(0)
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
    setIsEnabled(isDebugPreloadEnabled())
    
    const interval = setInterval(() => {
      setImageCount(getPreloadedImageCount())
    }, 1000)
    
    return () => clearInterval(interval)
  }, [])

  if (!isClient || process.env.NODE_ENV !== 'development') return null

  const handleToggle = () => {
    const newState = !isEnabled
    setDebugPreload(newState)
    setIsEnabled(newState)
  }

  return (
    <button
      onClick={handleToggle}
      className={`fixed bottom-4 left-4 z-[9999] flex items-center gap-2 px-3 py-2 rounded-lg shadow-lg transition-all ${
        isEnabled 
          ? 'bg-green-600 text-white hover:bg-green-700' 
          : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
      }`}
      title={isEnabled ? 'Preload Debug: AAN - Kijk in console' : 'Preload Debug: UIT'}
    >
      {isEnabled ? (
        <Image className="w-4 h-4" />
      ) : (
        <ImageOff className="w-4 h-4" />
      )}
      <span className="text-xs font-medium">
        {isEnabled ? `Debug: ${imageCount} imgs` : 'Preload'}
      </span>
    </button>
  )
}
