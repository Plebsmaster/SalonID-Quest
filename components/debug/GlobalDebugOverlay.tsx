"use client"

import React, { useState, useEffect } from "react"
import { ChevronUp, ChevronDown, Bug, Eye, EyeOff } from "lucide-react"

/**
 * Global debug overlay that shows current form state, database mappings, and images
 * Useful for development and testing to see exactly what data is being stored
 */
export function GlobalDebugOverlay() {
  const [isExpanded, setIsExpanded] = useState(false)
  const [isVisible, setIsVisible] = useState(false)
  const [formData, setFormData] = useState<any>({})
  const [currentStepId, setCurrentStepId] = useState<string>('unknown')
  
  // Only enable in development and on client side
  useEffect(() => {
    if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
      setIsVisible(true)
      
      // Try to get wizard context if available
      try {
        // Get data from localStorage as fallback
        const storedData = {
          styleChoice: localStorage.getItem('salonid:styleChoice'),
          styleVariant: localStorage.getItem('salonid:styleVariant'),
          colorScheme: localStorage.getItem('salonid:colorScheme'),
          // Add more as needed
        }
        setFormData(storedData)
      } catch (error) {
        console.log('Debug: Unable to access localStorage')
      }
      
      // Listen for form data changes via custom events
      const handleFormUpdate = (event: any) => {
        if (event.detail) {
          setFormData((prev: any) => ({ ...prev, ...event.detail }))
        }
      }
      
      const handleStepChange = (event: any) => {
        if (event.detail?.stepId) {
          setCurrentStepId(event.detail.stepId)
        }
      }
      
      window.addEventListener('debugFormUpdate', handleFormUpdate)
      window.addEventListener('debugStepChange', handleStepChange)
      
      return () => {
        window.removeEventListener('debugFormUpdate', handleFormUpdate)
        window.removeEventListener('debugStepChange', handleStepChange)
      }
    }
  }, [])

  if (!isVisible) return null

  // Helper function to get friendly display names
  const getDisplayName = (key: string, value: any) => {
    const displayMappings: Record<string, string> = {
      'style': value === 'elegant' ? 'Elegante Stijl' : value === 'modern' ? 'Moderne Stijl' : value,
      'elegantStyle': `Elegant ${value?.replace('elegant', '')}`,
      'modernStyle': `Modern ${value?.replace('modern', '')}`,
      'styleVariant': `Variant: ${value}`,
      'selectedStyleImage': 'Style Image',
      'colorScheme': value === 'Kleur' ? 'Kleur Selectie' : value === 'Zwart' ? 'Zwart' : value === 'Wit' ? 'Wit' : value,
      'colorPalette': `Kleurpalet: ${value}`,
      'iconChoice': value === 'yes' ? 'Met Icoon' : 'Zonder Icoon',
      'selectedIcon': `Icoon: ${value}`,
      'ingredients': `Ingrediënten: ${Array.isArray(value) ? value.length + ' geselecteerd' : value}`,
      'email': 'E-mailadres',
      'firstName': 'Voornaam',
      'lastName': 'Achternaam',
      'phoneNumber': 'Telefoonnummer',
      'companyName': 'Bedrijfsnaam'
    }
    return displayMappings[key] || key
  }

  // Helper function to get database field names
  const getDatabaseField = (key: string) => {
    const dbMappings: Record<string, string> = {
      'elegantStyle': 'elegant_style',
      'modernStyle': 'modern_style',
      'styleVariant': 'style_variant',
      'selectedStyleImage': 'selected_style_image',
      'colorScheme': 'color_scheme',
      'colorPalette': 'color_palette',
      'iconChoice': 'icon_choice',
      'selectedIcon': 'selected_icon',
      'firstName': 'first_name',
      'lastName': 'last_name',
      'phoneNumber': 'phone_number',
      'companyName': 'company_name'
    }
    return dbMappings[key] || key
  }

  // Get all meaningful form data (exclude empty values)
  const meaningfulData = Object.entries(formData).filter(([key, value]) => 
    value !== null && 
    value !== undefined && 
    value !== '' &&
    !(Array.isArray(value) && value.length === 0)
  )

  return (
    <div className="fixed bottom-4 right-4 z-[9999] max-w-sm">
      {/* Toggle visibility button */}
      <button
        onClick={() => setIsVisible(false)}
        className="absolute -top-2 -left-2 w-6 h-6 rounded-full bg-red-500 text-white text-xs hover:bg-red-600 transition-colors z-10"
        title="Hide Debug Panel"
      >
        <EyeOff className="w-3 h-3 mx-auto" />
      </button>

      <div className="bg-black/90 text-white rounded-lg shadow-2xl border border-gray-600">
        {/* Header */}
        <div 
          className="flex items-center justify-between p-3 cursor-pointer hover:bg-gray-800 transition-colors"
          onClick={() => setIsExpanded(!isExpanded)}
        >
          <div className="flex items-center gap-2">
            <Bug className="w-4 h-4 text-green-400" />
            <span className="text-sm font-semibold">Debug Panel</span>
            <span className="text-xs text-gray-400">({meaningfulData.length})</span>
          </div>
          {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
        </div>

        {/* Content */}
        {isExpanded && (
          <div className="border-t border-gray-700">
            {/* Current Step */}
            <div className="p-3 bg-gray-800 border-b border-gray-700">
              <div className="text-xs text-green-400 font-semibold mb-1">Current Step</div>
              <div className="text-sm">{currentStepId || 'Unknown'}</div>
            </div>

            {/* Form Data */}
            <div className="max-h-96 overflow-y-auto">
              {meaningfulData.length === 0 ? (
                <div className="p-3 text-sm text-gray-400 italic">No form data yet</div>
              ) : (
                meaningfulData.map(([key, value]) => {
                  const displayName = getDisplayName(key, value)
                  const dbField = getDatabaseField(key)
                  const isImage = key.includes('Image') || key.includes('image')
                  
                  return (
                    <div key={key} className="p-3 border-b border-gray-700 hover:bg-gray-800 transition-colors">
                      {/* Display Name */}
                      <div className="text-sm font-medium text-blue-300 mb-1">
                        {displayName}
                      </div>
                      
                      {/* Database Field & Value */}
                      <div className="text-xs text-gray-300 mb-2">
                        <span className="text-yellow-300 font-mono">{dbField}:</span> {String(value)}
                      </div>
                      
                      {/* Image Preview */}
                      {isImage && typeof value === 'string' && value.startsWith('/') && (
                        <div className="mt-2">
                          <img 
                            src={value} 
                            alt="Debug preview" 
                            className="w-16 h-12 object-cover rounded border border-gray-600"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement
                              target.style.display = 'none'
                            }}
                          />
                          <div className="text-xs text-green-300 mt-1 font-mono break-all">
                            {value}
                          </div>
                        </div>
                      )}
                      
                      {/* Array Values */}
                      {Array.isArray(value) && (
                        <div className="text-xs text-purple-300 mt-1">
                          [{value.join(', ')}]
                        </div>
                      )}
                    </div>
                  )
                })
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

/**
 * Debug toggle button for when the overlay is hidden
 */
export function GlobalDebugToggle() {
  const [showOverlay, setShowOverlay] = useState(false)
  const [isClient, setIsClient] = useState(false)
  
  useEffect(() => {
    setIsClient(true)
    setShowOverlay(process.env.NODE_ENV === 'development')
  }, [])
  
  // Only show in development environment
  if (!isClient || process.env.NODE_ENV !== 'development' || showOverlay) return null

  return (
    <button
      onClick={() => setShowOverlay(true)}
      className="fixed bottom-4 right-4 w-12 h-12 rounded-full bg-gray-800 text-white hover:bg-gray-700 transition-colors z-[9999] shadow-lg"
      title="Show Debug Panel"
    >
      <Eye className="w-6 h-6 mx-auto" />
    </button>
  )
}