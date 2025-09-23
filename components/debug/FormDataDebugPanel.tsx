"use client"

import { useState, useEffect, useRef } from 'react'
import { ChevronDown, ChevronUp, FileText, Database, AlertTriangle, CheckCircle, XCircle, Minimize2, Maximize2, Activity, Code, Settings, MapPin, Info } from 'lucide-react'
import { useWizard } from '@/lib/form/wizard-context'
import { FIELD_MAPPINGS } from '@/lib/database/field-mappings'
import { getStep } from '@/lib/form/steps'

// Value display mappings for database values to user-friendly text
const VALUE_DISPLAY_MAPPINGS: Record<string, Record<string, string>> = {
  // Style variants
  'styleVariant': {
    'elegant1-1': 'Elegant 1.1',
    'elegant1-2': 'Elegant 1.2', 
    'elegant2-1': 'Elegant 2.1',
    'elegant2-2': 'Elegant 2.2',
    'elegant3-1': 'Elegant 3.1',
    'elegant3-2': 'Elegant 3.2',
    'elegant4-1': 'Elegant 4.1',
    'elegant4-2': 'Elegant 4.2',
    'elegant5-1': 'Elegant 5.1',
    'elegant5-2': 'Elegant 5.2',
    'modern1-1': 'Modern 1.1',
    'modern1-2': 'Modern 1.2',
    'modern2-1': 'Modern 2.1',
    'modern2-2': 'Modern 2.2',
    'modern3-1': 'Modern 3.1',
    'modern3-2': 'Modern 3.2',
    'modern4-1': 'Modern 4.1',
    'modern4-2': 'Modern 4.2',
    'modern5-1': 'Modern 5.1',
    'modern5-2': 'Modern 5.2'
  },
  'elegantStyle': {
    'elegant1': 'Elegant Template 1',
    'elegant2': 'Elegant Template 2',
    'elegant3': 'Elegant Template 3',
    'elegant4': 'Elegant Template 4',
    'elegant5': 'Elegant Template 5'
  },
  'modernStyle': {
    'modern1': 'Modern Template 1',
    'modern2': 'Modern Template 2',
    'modern3': 'Modern Template 3',
    'modern4': 'Modern Template 4',
    'modern5': 'Modern Template 5'
  },
  'style': {
    'elegant': 'Elegante Stijl',
    'modern': 'Moderne Stijl'
  },
  'colorScheme': {
    'Kleur': 'Met Kleuren',
    'Zwart': 'Zwart',
    'Wit': 'Wit'
  },
  'iconChoice': {
    'with-icon': 'Met Icoon',
    'without-icon': 'Zonder Icoon',
    'yes': 'Met Icoon',
    'no': 'Zonder Icoon'
  },
  'productNamingChoice': {
    'SalonID': 'SalonID Namen',
    'Zelf': 'Eigen Namen'
  },
  'ingredientChoice': {
    'SalonID': 'SalonID Ingrediënten',
    'Zelf': 'Eigen Ingrediënten'  
  },
  'claimChoice': {
    'SalonID': 'SalonID Claims',
    'Zelf': 'Eigen Claims'
  },
  // Product Colors
  'productColors': {
    '#000000': 'Zwart',
    '#FFFFFF': 'Wit',
    '#FF0000': 'Rood',
    '#00FF00': 'Groen',
    '#0000FF': 'Blauw'
  },
  // Countries
  'verkoopland': {
    'Nederland': 'Nederland',
    'België': 'België',
    'Duitsland': 'Duitsland',
    'Frankrijk': 'Frankrijk',
    'Spanje': 'Spanje'
  },
  // Registration fields
  'country': {
    'NL': 'Nederland',
    'BE': 'België',
    'DE': 'Duitsland',
    'FR': 'Frankrijk',
    'ES': 'Spanje'
  },
  // Shopify customer status
  'isExistingShopifyCustomer': {
    'true': 'Bestaande Klant',
    'false': 'Nieuwe Klant'
  }
}

// Helper function to format values for display
function formatDisplayValue(key: string, value: any): string {
  // Check if this key has specific display mappings
  if (VALUE_DISPLAY_MAPPINGS[key] && VALUE_DISPLAY_MAPPINGS[key][value]) {
    return VALUE_DISPLAY_MAPPINGS[key][value]
  }
  
  // Handle product naming patterns (e.g., "1. No Yellow Shampoo")
  if (typeof value === 'string' && value.match(/^\d+\.\s+/)) {
    const cleanValue = value.replace(/^\d+\.\s+/, '')
    return `Option ${value.match(/^\d+/)?.[0]}: ${cleanValue}`
  }
  
  // Handle ingredient names - show just the name for readability
  if (key.includes('Ingredient') && typeof value === 'string') {
    return value.split(' - ')[0] || value // Show just ingredient name, not description
  }
  
  // Handle claims - truncate long text
  if (key.includes('Claim') && typeof value === 'string') {
    return value.length > 60 ? value.substring(0, 60) + '...' : value
  }
  
  // Handle product colors object
  if (key === 'productColors' && typeof value === 'object' && value !== null) {
    const entries = Object.entries(value)
    if (entries.length === 0) return '<geen kleuren>'
    if (entries.length <= 2) {
      return entries.map(([k, v]) => `${k}: ${v}`).join(', ')
    }
    return `${entries.length} producten met kleuren`
  }
  
  // Handle objects and arrays
  if (typeof value === 'object' && value !== null) {
    if (Array.isArray(value)) {
      return `[${value.length} items]`
    }
    const keys = Object.keys(value)
    if (keys.length > 3) {
      return `{${keys.slice(0, 3).join(', ')}...}`
    }
    return JSON.stringify(value).substring(0, 50) + (JSON.stringify(value).length > 50 ? '...' : '')
  }
  
  // Handle boolean values
  if (typeof value === 'boolean') {
    return value ? 'Ja' : 'Nee'
  }
  
  // Handle null/undefined
  if (value === null || value === undefined) {
    return '<empty>'
  }
  
  // Handle URLs - show filename or truncated URL
  if (typeof value === 'string' && (value.startsWith('http') || value.includes('/'))) {
    const filename = value.split('/').pop()
    return filename && filename.length < 30 ? filename : value.substring(0, 35) + '...'
  }
  
  // Default string conversion with length limit
  const strValue = String(value)
  return strValue.length > 40 ? strValue.substring(0, 40) + '...' : strValue
}

interface VariableLocation {
  variable: string
  value: any
  location: {
    slide?: string
    file?: string
    line?: number
    description?: string
    configFile?: string
    configPath?: string
  }
  dbField?: string
  isMapped?: boolean
  status?: 'present' | 'missing' | 'empty'
  lastUpdated?: string
  isCurrentSlide?: boolean
}

// Enhanced mapping with config file locations
const VARIABLE_LOCATIONS: Record<string, any> = {
  // Basic Info
  'email': { 
    slide: 'EmailStep', 
    file: 'components/steps/EmailStep.tsx',
    configFile: 'lib/form/schema.ts',
    configPath: 'emailStepSchema',
    description: 'User email input' 
  },
  'firstName': { 
    slide: 'NamePhoneStep', 
    file: 'components/steps/NamePhoneStep.tsx',
    configFile: 'lib/form/schema.ts',
    configPath: 'namePhoneSchema.firstName',
    description: 'First name' 
  },
  'lastName': { 
    slide: 'NamePhoneStep', 
    file: 'components/steps/NamePhoneStep.tsx',
    configFile: 'lib/form/schema.ts',
    configPath: 'namePhoneSchema.lastName',
    description: 'Last name' 
  },
  'phone': { 
    slide: 'NamePhoneStep', 
    file: 'components/steps/NamePhoneStep.tsx',
    configFile: 'lib/utils/phone-formatter.ts',
    configPath: 'formatPhoneNumber()',
    description: 'Phone with country code' 
  },
  
  // Style Selection
  'style': { 
    slide: 'Slide3', 
    file: 'components/steps/Slide3.tsx',
    configFile: 'lib/form/schema.ts',
    configPath: 'styleSelectionSchema',
    description: 'Main style: elegant/modern' 
  },
  'elegantStyle': { 
    slide: 'Slide4', 
    file: 'components/steps/Slide4.tsx',
    configFile: 'lib/slide-content-config.ts',
    configPath: 'SLIDE_CONFIGS.slide4.options',
    description: 'Elegant variant selection' 
  },
  'modernStyle': { 
    slide: 'Slide5', 
    file: 'components/steps/Slide5.tsx',
    configFile: 'lib/slide-content-config.ts',
    configPath: 'SLIDE_CONFIGS.slide5.options',
    description: 'Modern variant selection' 
  },
  'styleVariant': { 
    slide: 'Slide11-15', 
    file: 'components/steps/Slide11-15.tsx',
    configFile: 'lib/form/style-routing.ts',
    configPath: 'STYLE_ROUTES[style].variants',
    description: 'Style variant number' 
  },
  
  // Colors
  'colorScheme': { 
    slide: 'Slide6', 
    file: 'components/steps/Slide6.tsx',
    configFile: 'lib/form/schema.ts',
    configPath: 'colorSchemeSchema',
    description: 'Kleur/Zwart-Wit choice' 
  },
  'colorPalette': { 
    slide: 'Slide7-8', 
    file: 'components/steps/Slide7-8.tsx',
    configFile: 'lib/slide-content-config.ts',
    configPath: 'SLIDE_CONFIGS.slide7/slide8.palettes',
    description: 'Color palette selection' 
  },
  'productColors': { 
    slide: 'Slide7-8', 
    file: 'components/steps/Slide7.tsx',
    configFile: 'lib/slide-content-config.ts',
    configPath: 'productColorAssignments',
    description: 'Individual product colors' 
  },
  
  // Icon Selection
  'iconChoice': { 
    slide: 'Slide9', 
    file: 'components/steps/Slide9.tsx',
    configFile: 'lib/form/step-config.ts',
    configPath: 'stepConfigurations["icon-choice"]',
    description: 'With/without icon' 
  },
  'icoon': { 
    slide: 'Slide10', 
    file: 'components/steps/Slide10.tsx',
    configFile: 'lib/form/step-config.ts',
    configPath: 'stepConfigurations["icon-selection"].icons',
    description: 'Specific icon selection' 
  },
  
  // Product Names (SalonID preset)
  'productNamingChoice': { 
    slide: 'Slide21', 
    file: 'components/steps/Slide21.tsx',
    configFile: 'lib/slide-content-config.ts',
    configPath: 'SLIDE_CONFIGS.slide21',
    description: 'SalonID/Zelf choice' 
  },
  'naamNoYellowShampoo': { 
    slide: 'Slide22', 
    file: 'components/steps/Slide22.tsx',
    configFile: 'lib/form/product-naming-config.ts',
    configPath: 'PRODUCT_NAMING_CONFIG.slide22.sections[0]',
    description: 'No Yellow Shampoo name' 
  },
  'naamNoYellowConditioner': { 
    slide: 'Slide22', 
    file: 'components/steps/Slide22.tsx',
    configFile: 'lib/form/product-naming-config.ts',
    configPath: 'PRODUCT_NAMING_CONFIG.slide22.sections[1]',
    description: 'No Yellow Conditioner name' 
  },
  'naamRepairShampoo': { 
    slide: 'Slide23', 
    file: 'components/steps/Slide23.tsx',
    configFile: 'lib/form/product-naming-config.ts',
    configPath: 'PRODUCT_NAMING_CONFIG.slide23.sections[0]',
    description: 'Repair Shampoo name' 
  },
  'naamRepairConditioner': { 
    slide: 'Slide23', 
    file: 'components/steps/Slide23.tsx',
    configFile: 'lib/form/product-naming-config.ts',
    configPath: 'PRODUCT_NAMING_CONFIG.slide23.sections[1]',
    description: 'Repair Conditioner name' 
  },
  
  // Ingredients (SalonID preset)
  'ingredientChoice': { 
    slide: 'Slide30', 
    file: 'components/steps/Slide30.tsx',
    configFile: 'lib/slide-content-config.ts',
    configPath: 'SLIDE_CONFIGS.slide30',
    description: 'SalonID/Zelf ingredients' 
  },
  'marketingIngredientenNoYellowShampoo': { 
    slide: 'Slide31', 
    file: 'components/steps/Slide31.tsx',
    configFile: 'lib/form/ingredient-selection-config.ts',
    configPath: 'INGREDIENT_CONFIGS.slide31.products[0]',
    description: 'No Yellow Shampoo ingredient' 
  },
  'marketingIngredientenRepairShampoo': { 
    slide: 'Slide32', 
    file: 'components/steps/Slide32.tsx',
    configFile: 'lib/form/ingredient-selection-config.ts',
    configPath: 'INGREDIENT_CONFIGS.slide32.products[0]',
    description: 'Repair Shampoo ingredient' 
  },
  
  // Claims (SalonID preset)
  'claimChoice': { 
    slide: 'Slide38', 
    file: 'components/steps/Slide38.tsx',
    configFile: 'lib/slide-content-config.ts',
    configPath: 'SLIDE_CONFIGS.slide38',
    description: 'SalonID/Zelf claim choice' 
  },
  'standaardClaimNoYellowShampoo': { 
    slide: 'Slide38', 
    file: 'components/steps/Slide38.tsx',
    configFile: 'lib/claims-config.ts',
    configPath: 'claimsConfig.slide39.sections[0].claims',
    description: 'No Yellow Shampoo claim' 
  },
  'standaardClaimRepairShampoo': { 
    slide: 'Slide38', 
    file: 'components/steps/Slide38.tsx',
    configFile: 'lib/claims-config.ts',
    configPath: 'claimsConfig.slide40.sections[0].claims',
    description: 'Repair Shampoo claim' 
  },
  
  // Additional Info
  'verkoopland': { 
    slide: 'Slide46', 
    file: 'components/steps/Slide46.tsx',
    configFile: 'lib/form/schema.ts',
    configPath: 'verkooplandSchema',
    description: 'Sales country' 
  },
  'quote': { 
    slide: 'Slide49', 
    file: 'components/steps/Slide49.tsx',
    configFile: 'lib/form/schema.ts',
    configPath: 'quoteSchema',
    description: 'Company quote/slogan' 
  },
  'merknaam': { 
    slide: 'Slide52', 
    file: 'components/steps/Slide52.tsx',
    configFile: 'lib/form/schema.ts',
    configPath: 'brandNameSchema',
    description: 'Brand name' 
  },
  'afbeeldingsURL': { 
    slide: 'Slide53', 
    file: 'components/steps/Slide53.tsx',
    configFile: 'lib/form/schema.ts',
    configPath: 'logoUploadSchema',
    description: 'Logo URL' 
  },
}

export function FormDataDebugPanel() {
  const { formData, currentStepId } = useWizard()
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({})
  const [activeTab, setActiveTab] = useState<'live' | 'current' | 'database' | 'missing'>('live')
  const [isMinimized, setIsMinimized] = useState(false)
  const [recentChanges, setRecentChanges] = useState<string[]>([])
  const prevFormDataRef = useRef<any>({})
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date())
  const [isClient, setIsClient] = useState(false)

  // Fix hydration mismatch - only show time on client side
  useEffect(() => {
    setIsClient(true)
  }, [])

  // Track changes to formData
  useEffect(() => {
    const changes: string[] = []
    Object.keys(formData).forEach(key => {
      if (prevFormDataRef.current[key] !== (formData as any)[key]) {
        changes.push(key)
      }
    })
    
    if (changes.length > 0) {
      // Replace previous recent changes with new ones
      // This keeps recent changes visible until next change occurs
      setRecentChanges(changes)
      setLastUpdate(new Date())
    }
    
    prevFormDataRef.current = { ...formData }
  }, [formData])

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }))
  }

  // Get current step information
  const currentStep = getStep(currentStepId)
  const currentSlideVariables = Object.entries(VARIABLE_LOCATIONS)
    .filter(([_, location]) => location.slide === currentStepId)
    .map(([key]) => key)

  // Analyze form data and create variable locations
  const analyzeFormData = (): VariableLocation[] => {
    const locations: VariableLocation[] = []
    
    Object.entries(formData).forEach(([key, value]) => {
      const location = VARIABLE_LOCATIONS[key] || { 
        slide: 'Unknown', 
        file: 'Unknown', 
        description: 'Variable location not mapped' 
      }
      
      const dbMapping = FIELD_MAPPINGS[key]
      const isMapped = !!dbMapping
      const status = value === null || value === undefined || value === '' 
        ? 'empty' 
        : 'present'
      
      const isCurrentSlide = location.slide === currentStepId || 
        (location.slide && location.slide.includes(currentStepId))
      
      locations.push({
        variable: key,
        value: value,
        location,
        dbField: dbMapping?.dbField,
        isMapped,
        status: isMapped ? status : 'missing',
        lastUpdated: recentChanges.includes(key) ? 'Just now' : '',
        isCurrentSlide
      })
    })
    
    return locations
  }

  const variables = analyzeFormData()
  const mappedVars = variables.filter(v => v.isMapped)
  const unmappedVars = variables.filter(v => !v.isMapped)
  const emptyVars = variables.filter(v => v.status === 'empty')
  const currentSlideVars = variables.filter(v => v.isCurrentSlide)

  // Group variables by category
  const groupByCategory = (vars: VariableLocation[]) => {
    const groups: Record<string, VariableLocation[]> = {
      'Basic Info': [],
      'Style & Colors': [],
      'Product Names': [],
      'Ingredients': [],
      'Claims': [],
      'Additional': [],
      'Registration': [],
      'Unknown': []
    }

    vars.forEach(v => {
      if (['email', 'firstName', 'lastName', 'phone'].includes(v.variable)) {
        groups['Basic Info'].push(v)
      } else if (v.variable.includes('style') || v.variable.includes('color') || v.variable.includes('icon')) {
        groups['Style & Colors'].push(v)
      } else if (v.variable.includes('naam')) {
        groups['Product Names'].push(v)
      } else if (v.variable.includes('ingredient') || v.variable.includes('Ingredienten')) {
        groups['Ingredients'].push(v)
      } else if (v.variable.includes('claim') || v.variable.includes('Claim')) {
        groups['Claims'].push(v)
      } else if (v.variable.includes('shopify') || v.variable.includes('registration')) {
        groups['Registration'].push(v)
      } else if (['verkoopland', 'quote', 'merknaam', 'logoOfMerknaam', 'qrCode'].includes(v.variable)) {
        groups['Additional'].push(v)
      } else {
        groups['Unknown'].push(v)
      }
    })

    // Remove empty groups
    Object.keys(groups).forEach(key => {
      if (groups[key].length === 0) delete groups[key]
    })

    return groups
  }

  const renderVariableRow = (v: VariableLocation, showConfig = false) => (
    <div 
      key={v.variable} 
      className={`border-b border-gray-100 py-2 text-xs transition-all duration-300 ${
        recentChanges.includes(v.variable) ? 'bg-yellow-50 animate-pulse' : ''
      } ${v.isCurrentSlide ? 'bg-blue-50' : ''}`}
    >
      <div className="grid grid-cols-12 gap-2 items-start">
        <div className="col-span-3 font-mono">
          <div className="flex items-center gap-1">
            {v.status === 'present' && <CheckCircle className="w-3 h-3 text-green-500" />}
            {v.status === 'empty' && <AlertTriangle className="w-3 h-3 text-yellow-500" />}
            {v.status === 'missing' && <XCircle className="w-3 h-3 text-red-500" />}
            <span className="break-all">{v.variable}</span>
            {v.lastUpdated && (
              <span className="text-xs text-yellow-600 ml-1">●</span>
            )}
          </div>
        </div>
        <div className="col-span-2 text-gray-600">
          <div className="flex items-center gap-1">
            {v.isCurrentSlide && <Activity className="w-3 h-3 text-blue-500" />}
            {v.location.slide}
          </div>
        </div>
        {showConfig ? (
          <>
            <div className="col-span-3 text-gray-600 font-mono text-xs truncate" title={v.location.configFile}>
              <div className="flex items-center gap-1">
                <Settings className="w-3 h-3 text-gray-400" />
                {v.location.configFile?.split('/').pop()}
              </div>
            </div>
            <div className="col-span-2 text-gray-500 font-mono text-xs truncate" title={v.location.configPath}>
              {v.location.configPath}
            </div>
          </>
        ) : (
          <>
            <div className="col-span-3 text-gray-600 font-mono text-xs truncate" title={v.location.file}>
              <div className="flex items-center gap-1">
                <Code className="w-3 h-3 text-gray-400" />
                {v.location.file?.split('/').pop()}
              </div>
            </div>
            <div className="col-span-2">
              {v.isMapped ? (
                <span className="text-green-600 font-mono text-xs">{v.dbField}</span>
              ) : (
                <span className="text-red-500 text-xs">Not mapped</span>
              )}
            </div>
          </>
        )}
        <div className="col-span-2 text-gray-500 truncate" title={JSON.stringify(v.value)}>
          {formatDisplayValue(v.variable, v.value)}
        </div>
      </div>
    </div>
  )

  if (isMinimized) {
    return (
      <div 
        className="fixed bottom-4 right-4 bg-gray-900 text-white rounded-lg shadow-xl z-[9999] cursor-pointer hover:bg-gray-800 transition-colors"
        onClick={() => setIsMinimized(false)}
      >
        <div className="p-3 flex items-center gap-2">
          <Database className="w-4 h-4" />
          <span className="text-sm font-medium">Debug Panel</span>
          <Maximize2 className="w-4 h-4" />
          <div className="flex items-center gap-2 ml-4 text-xs">
            <span className="text-green-400">{mappedVars.length}</span>
            <span className="text-gray-400">/</span>
            <span className="text-red-400">{unmappedVars.length}</span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed bottom-4 right-4 w-[900px] max-h-[700px] bg-white border border-gray-200 rounded-lg shadow-xl z-[9999] overflow-hidden">
      {/* Header */}
      <div className="bg-gray-900 text-white p-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Database className="w-4 h-4" />
            <h3 className="font-semibold">Form Data Debug Panel</h3>
            <div className="flex items-center gap-2 text-xs bg-gray-800 px-2 py-1 rounded">
              <MapPin className="w-3 h-3 text-blue-400" />
              <span className="text-blue-400">Current: {currentStepId}</span>
            </div>
            <div className="text-xs text-gray-400">
              Last update: {isClient ? lastUpdate.toLocaleTimeString() : '...'}
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-4 text-xs">
              <span className="text-green-400">Mapped: {mappedVars.length}</span>
              <span className="text-red-400">Unmapped: {unmappedVars.length}</span>
              <span className="text-yellow-400">Empty: {emptyVars.length}</span>
            </div>
            <button
              onClick={() => setIsMinimized(true)}
              className="p-1 hover:bg-gray-800 rounded transition-colors"
              title="Minimize"
            >
              <Minimize2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 bg-gray-50">
        <div className="flex">
          <button
            onClick={() => setActiveTab('live')}
            className={`px-4 py-2 text-sm font-medium ${
              activeTab === 'live' 
                ? 'bg-white border-b-2 border-blue-500 text-blue-600' 
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4" />
              Live View ({currentSlideVars.length})
            </div>
          </button>
          <button
            onClick={() => setActiveTab('current')}
            className={`px-4 py-2 text-sm font-medium ${
              activeTab === 'current' 
                ? 'bg-white border-b-2 border-blue-500 text-blue-600' 
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            All Data ({variables.length})
          </button>
          <button
            onClick={() => setActiveTab('database')}
            className={`px-4 py-2 text-sm font-medium ${
              activeTab === 'database' 
                ? 'bg-white border-b-2 border-blue-500 text-blue-600' 
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            DB Mapped ({mappedVars.length})
          </button>
          <button
            onClick={() => setActiveTab('missing')}
            className={`px-4 py-2 text-sm font-medium ${
              activeTab === 'missing' 
                ? 'bg-white border-b-2 border-blue-500 text-blue-600' 
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Missing ({unmappedVars.length})
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="overflow-y-auto max-h-[550px] p-4">
        {/* Column Headers */}
        <div className="grid grid-cols-12 gap-2 text-xs font-semibold text-gray-700 border-b-2 border-gray-200 pb-2 mb-2 sticky top-0 bg-white">
          <div className="col-span-3">Variable Name</div>
          <div className="col-span-2">Slide</div>
          <div className="col-span-3">
            {activeTab === 'live' ? 'Config File' : 'Component File'}
          </div>
          <div className="col-span-2">
            {activeTab === 'live' ? 'Config Path' : 'DB Field'}
          </div>
          <div className="col-span-2">Value</div>
        </div>

        {activeTab === 'live' && (
          <div>
            {/* Current Step Info */}
            <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-semibold text-sm flex items-center gap-2">
                    <Info className="w-4 h-4 text-blue-600" />
                    Current Step: {currentStep?.title || currentStepId}
                  </h4>
                  <p className="text-xs text-gray-600 mt-1">
                    File: {currentStep?.componentFile || 'Unknown'} | 
                    Variables on this slide: {currentSlideVars.length}
                  </p>
                </div>
                {recentChanges.length > 0 && (
                  <div className="text-xs text-yellow-600">
                    <span className="animate-pulse">● {recentChanges.length} changes detected</span>
                  </div>
                )}
              </div>
            </div>

            {/* Variables for current slide */}
            <div className="mb-4">
              <h5 className="text-xs font-semibold text-gray-700 mb-2">Variables Set/Modified on Current Slide:</h5>
              {currentSlideVars.length > 0 ? (
                currentSlideVars.map(v => renderVariableRow(v, true))
              ) : (
                <div className="text-sm text-gray-500 py-4 text-center">
                  No variables are set or modified on this slide
                </div>
              )}
            </div>

            {/* Recently changed variables */}
            {recentChanges.length > 0 && (
              <div className="mb-4">
                <h5 className="text-xs font-semibold text-yellow-600 mb-2">Recently Changed:</h5>
                {variables
                  .filter(v => recentChanges.includes(v.variable))
                  .map(v => renderVariableRow(v, true))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'current' && (
          <div>
            {Object.entries(groupByCategory(variables)).map(([category, vars]) => (
              <div key={category} className="mb-4">
                <button
                  onClick={() => toggleSection(category)}
                  className="w-full text-left px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded flex items-center justify-between text-sm font-medium"
                >
                  <span>{category} ({vars.length})</span>
                  {expandedSections[category] ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
                {(expandedSections[category] !== false) && (
                  <div className="mt-2">
                    {vars.map(v => renderVariableRow(v))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {activeTab === 'database' && (
          <div>
            {mappedVars.map(v => renderVariableRow(v))}
          </div>
        )}

        {activeTab === 'missing' && (
          <div>
            <div className="bg-red-50 border border-red-200 rounded p-3 mb-4">
              <p className="text-sm text-red-700">
                These variables are collected but NOT mapped to database fields. 
                They need to be added to <code className="font-mono bg-red-100 px-1">lib/database/field-mappings.ts</code>
              </p>
            </div>
            {unmappedVars.map(v => renderVariableRow(v))}
          </div>
        )}
      </div>
    </div>
  )
}