"use client"

import { useState, useEffect } from 'react'
import { ChevronDown, ChevronUp, FileText, Database, AlertTriangle, CheckCircle, XCircle, Minimize2, Maximize2, Eye, EyeOff } from 'lucide-react'
import { useWizard } from '@/lib/form/wizard-context'
import { FIELD_MAPPINGS } from '@/lib/database/field-mappings'

interface VariableLocation {
  variable: string
  value: any
  location: {
    slide?: string
    file?: string
    line?: number
    description?: string
  }
  dbField?: string
  isMapped?: boolean
  status?: 'present' | 'missing' | 'empty'
  source?: 'config' | 'user' | 'preset'
}

// Map of where each variable gets set in the application
const VARIABLE_LOCATIONS: Record<string, any> = {
  // Basic Info
  'email': { slide: 'EmailStep', file: 'components/steps/EmailStep.tsx', description: 'User email input' },
  'firstName': { slide: 'NamePhoneStep', file: 'components/steps/NamePhoneStep.tsx', description: 'First name' },
  'lastName': { slide: 'NamePhoneStep', file: 'components/steps/NamePhoneStep.tsx', description: 'Last name' },
  'phone': { slide: 'NamePhoneStep', file: 'components/steps/NamePhoneStep.tsx', description: 'Phone with country code' },
  
  // Style Selection
  'style': { slide: 'Slide3', file: 'components/steps/Slide3.tsx', description: 'Main style: elegant/modern' },
  'elegantStyle': { slide: 'Slide4', file: 'components/steps/Slide4.tsx', description: 'Elegant variant selection' },
  'modernStyle': { slide: 'Slide5', file: 'components/steps/Slide5.tsx', description: 'Modern variant selection' },
  'styleVariant': { slide: 'Slide11-15', file: 'components/steps/Slide11-15.tsx', description: 'Style variant number' },
  
  // Colors
  'colorScheme': { slide: 'Slide6', file: 'components/steps/Slide6.tsx', description: 'Kleur/Zwart-Wit choice' },
  'colorPalette': { slide: 'Slide7-8', file: 'components/steps/Slide7-8.tsx', description: 'Color palette selection' },
  'productColors': { slide: 'Slide7-8', file: 'components/steps/Slide7.tsx', description: 'Individual product colors' },
  
  // Icon Selection
  'iconChoice': { slide: 'Slide9', file: 'components/steps/Slide9.tsx', description: 'With/without icon' },
  'icoon': { slide: 'Slide10', file: 'components/steps/Slide10.tsx', description: 'Specific icon selection' },
  
  // Product Names (configured in lib/form/product-naming-config.ts)
  'productNamingChoice': { slide: 'Slide21', file: 'lib/form/product-naming-config.ts', description: 'SalonID/Zelf choice', source: 'config' },
  'naamNoYellowShampoo': { slide: 'Slide22', file: 'lib/form/product-naming-config.ts', description: 'No Yellow Shampoo name', source: 'config' },
  'naamNoYellowConditioner': { slide: 'Slide22', file: 'lib/form/product-naming-config.ts', description: 'No Yellow Conditioner name', source: 'config' },
  'naamRepairShampoo': { slide: 'Slide23', file: 'lib/form/product-naming-config.ts', description: 'Repair Shampoo name', source: 'config' },
  'naamRepairConditioner': { slide: 'Slide23', file: 'lib/form/product-naming-config.ts', description: 'Repair Conditioner name', source: 'config' },
  'naamColorShampoo': { slide: 'Slide24', file: 'lib/form/product-naming-config.ts', description: 'Color Shampoo name', source: 'config' },
  'naamColorConditioner': { slide: 'Slide24', file: 'lib/form/product-naming-config.ts', description: 'Color Conditioner name', source: 'config' },
  
  // Ingredients (configured in lib/form/ingredient-selection-config.ts)
  'ingredientChoice': { slide: 'Slide30', file: 'lib/form/ingredient-selection-config.ts', description: 'SalonID/Zelf ingredients', source: 'config' },
  'marketingIngredientenNoYellowShampoo': { slide: 'Slide30', file: 'lib/form/ingredient-selection-config.ts', description: 'No Yellow Shampoo ingredient', source: 'config' },
  'marketingIngredientenNoYellowConditioner': { slide: 'Slide30', file: 'lib/form/ingredient-selection-config.ts', description: 'No Yellow Conditioner ingredient', source: 'config' },
  'marketingIngredientenRepairShampoo': { slide: 'Slide31', file: 'lib/form/ingredient-selection-config.ts', description: 'Repair Shampoo ingredient', source: 'config' },
  'marketingIngredientenRepairConditioner': { slide: 'Slide31', file: 'lib/form/ingredient-selection-config.ts', description: 'Repair Conditioner ingredient', source: 'config' },
  'marketingIngredientenRepairMask': { slide: 'Slide31', file: 'lib/form/ingredient-selection-config.ts', description: 'Repair Mask ingredient', source: 'config' },
  'marketingIngredientenColorShampoo': { slide: 'Slide32', file: 'lib/form/ingredient-selection-config.ts', description: 'Color Shampoo ingredient', source: 'config' },
  'marketingIngredientenColorConditioner': { slide: 'Slide32', file: 'lib/form/ingredient-selection-config.ts', description: 'Color Conditioner ingredient', source: 'config' },
  'marketingIngredientenColorMask': { slide: 'Slide32', file: 'lib/form/ingredient-selection-config.ts', description: 'Color Mask ingredient', source: 'config' },
  
  // Claims (configured in lib/claims-config.ts)
  'claimChoice': { slide: 'Slide38', file: 'lib/claims-config.ts', description: 'SalonID/Zelf claim choice', source: 'config' },
  'metZonderClaim': { slide: 'Slide19', file: 'lib/claims-config.ts', description: 'With/without claim', source: 'config' },
  'standaardClaimNoYellowShampoo': { slide: 'Slide39', file: 'lib/claims-config.ts', description: 'No Yellow Shampoo claim', source: 'config' },
  'standaardClaimNoYellowConditioner': { slide: 'Slide39', file: 'lib/claims-config.ts', description: 'No Yellow Conditioner claim', source: 'config' },
  'standaardClaimRepairShampoo': { slide: 'Slide40', file: 'lib/claims-config.ts', description: 'Repair Shampoo claim', source: 'config' },
  'standaardClaimRepairConditioner': { slide: 'Slide40', file: 'lib/claims-config.ts', description: 'Repair Conditioner claim', source: 'config' },
  'standaardClaimRepairMask': { slide: 'Slide40', file: 'lib/claims-config.ts', description: 'Repair Mask claim', source: 'config' },
  'standaardClaimColorShampoo': { slide: 'Slide41', file: 'lib/claims-config.ts', description: 'Color Shampoo claim', source: 'config' },
  'standaardClaimColorConditioner': { slide: 'Slide41', file: 'lib/claims-config.ts', description: 'Color Conditioner claim', source: 'config' },
  'standaardClaimColorMask': { slide: 'Slide41', file: 'lib/claims-config.ts', description: 'Color Mask claim', source: 'config' },
  
  // Additional Info
  'verkoopland': { slide: 'Slide46', file: 'components/steps/Slide46.tsx', description: 'Sales country' },
  'quote': { slide: 'Slide49', file: 'components/steps/Slide49.tsx', description: 'Company quote/slogan' },
  'logoOfMerknaam': { slide: 'Slide51', file: 'components/steps/Slide51.tsx', description: 'Logo/brand choice' },
  'merknaam': { slide: 'Slide52', file: 'components/steps/Slide52.tsx', description: 'Brand name' },
  'afbeeldingsURL': { slide: 'Slide53', file: 'components/steps/Slide53.tsx', description: 'Logo URL' },
  'qrCode': { slide: 'Slide55', file: 'components/steps/Slide55.tsx', description: 'QR code URL' },
}

export function FormDataDebugPanel() {
  const { formData, currentStepId } = useWizard()
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({})
  const [activeTab, setActiveTab] = useState<'current' | 'database' | 'missing'>('current')
  const [isMinimized, setIsMinimized] = useState(false)
  const [showRealtime, setShowRealtime] = useState(true)
  const [lastUpdate, setLastUpdate] = useState<string>('')

  // Track real-time changes
  useEffect(() => {
    setLastUpdate(new Date().toLocaleTimeString())
  }, [formData])

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }))
  }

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
      
      locations.push({
        variable: key,
        value: value,
        location,
        dbField: dbMapping?.dbField,
        isMapped,
        status: isMapped ? status : 'missing',
        source: location.source
      })
    })
    
    return locations
  }

  const variables = analyzeFormData()
  const mappedVars = variables.filter(v => v.isMapped)
  const unmappedVars = variables.filter(v => !v.isMapped)
  const emptyVars = variables.filter(v => v.status === 'empty')
  const currentStepVars = variables.filter(v => 
    v.location.slide === currentStepId || 
    v.location.slide?.includes(currentStepId.replace('slide', ''))
  )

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

  const renderVariableRow = (v: VariableLocation) => (
    <div key={v.variable} className="border-b border-gray-100 py-2 text-xs">
      <div className="grid grid-cols-12 gap-2 items-start">
        <div className="col-span-3 font-mono">
          <div className="flex items-center gap-1">
            {v.status === 'present' && <CheckCircle className="w-3 h-3 text-green-500" />}
            {v.status === 'empty' && <AlertTriangle className="w-3 h-3 text-yellow-500" />}
            {v.status === 'missing' && <XCircle className="w-3 h-3 text-red-500" />}
            <span className="break-all">{v.variable}</span>
          </div>
        </div>
        <div className="col-span-2 text-gray-600">
          {v.location.slide}
        </div>
        <div className="col-span-3 text-gray-600 font-mono text-xs truncate" title={v.location.file}>
          <div className="flex items-center gap-1">
            {v.source === 'config' && <FileText className="w-3 h-3 text-blue-500" />}
            <span>{v.location.file?.split('/').pop()}</span>
          </div>
        </div>
        <div className="col-span-2">
          {v.isMapped ? (
            <span className="text-green-600 font-mono text-xs">{v.dbField}</span>
          ) : (
            <span className="text-red-500 text-xs">Not mapped</span>
          )}
        </div>
        <div className="col-span-2 text-gray-500 truncate" title={JSON.stringify(v.value)}>
          {typeof v.value === 'object' ? JSON.stringify(v.value)?.substring(0, 30) + '...' : String(v.value)?.substring(0, 30)}
        </div>
      </div>
    </div>
  )

  // Minimized view
  if (isMinimized) {
    return (
      <div className="fixed bottom-4 right-4 bg-gray-900 text-white p-3 rounded-lg shadow-xl z-[9999] cursor-pointer"
           onClick={() => setIsMinimized(false)}>
        <div className="flex items-center gap-2">
          <Database className="w-4 h-4" />
          <span className="text-sm font-medium">Debug Panel</span>
          <Maximize2 className="w-4 h-4" />
        </div>
      </div>
    )
  }

  return (
    <div className="fixed bottom-4 right-4 w-[800px] max-h-[600px] bg-white border border-gray-200 rounded-lg shadow-xl z-[9999] overflow-hidden">
      {/* Header */}
      <div className="bg-gray-900 text-white p-3">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold flex items-center gap-2">
            <Database className="w-4 h-4" />
            Form Data Debug Panel
            {showRealtime && (
              <span className="text-xs text-gray-400">
                (Live: {lastUpdate})
              </span>
            )}
          </h3>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-xs">
              <span className="text-green-400">Mapped: {mappedVars.length}</span>
              <span className="text-red-400">Unmapped: {unmappedVars.length}</span>
              <span className="text-yellow-400">Empty: {emptyVars.length}</span>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setShowRealtime(!showRealtime)}
                className="p-1 hover:bg-gray-800 rounded"
                title={showRealtime ? "Disable real-time" : "Enable real-time"}
              >
                {showRealtime ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              </button>
              <button
                onClick={() => setIsMinimized(true)}
                className="p-1 hover:bg-gray-800 rounded"
                title="Minimize"
              >
                <Minimize2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
        {/* Current Step Indicator */}
        <div className="mt-2 text-xs text-gray-400">
          Current Step: <span className="text-white font-medium">{currentStepId}</span>
          {currentStepVars.length > 0 && (
            <span className="ml-2">
              ({currentStepVars.length} variables on this step)
            </span>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 bg-gray-50">
        <div className="flex">
          <button
            onClick={() => setActiveTab('current')}
            className={`px-4 py-2 text-sm font-medium ${
              activeTab === 'current' 
                ? 'bg-white border-b-2 border-blue-500 text-blue-600' 
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Current Data ({variables.length})
          </button>
          <button
            onClick={() => setActiveTab('database')}
            className={`px-4 py-2 text-sm font-medium ${
              activeTab === 'database' 
                ? 'bg-white border-b-2 border-blue-500 text-blue-600' 
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Database Mapped ({mappedVars.length})
          </button>
          <button
            onClick={() => setActiveTab('missing')}
            className={`px-4 py-2 text-sm font-medium ${
              activeTab === 'missing' 
                ? 'bg-white border-b-2 border-blue-500 text-blue-600' 
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Missing Mappings ({unmappedVars.length})
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="overflow-y-auto max-h-[480px] p-4">
        {/* Real-time Current Step Data */}
        {showRealtime && currentStepVars.length > 0 && activeTab === 'current' && (
          <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded">
            <h4 className="font-semibold text-sm text-blue-900 mb-2">
              Real-time data for {currentStepId}:
            </h4>
            <div className="space-y-1">
              {currentStepVars.map(v => (
                <div key={v.variable} className="flex items-center gap-2 text-xs">
                  <span className="font-mono text-blue-700">{v.variable}:</span>
                  <span className="text-gray-700">
                    {typeof v.value === 'object' ? JSON.stringify(v.value) : String(v.value)}
                  </span>
                  {v.source === 'config' && (
                    <span className="text-xs text-blue-500 italic">
                      (from {v.location.file?.split('/').pop()})
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Column Headers */}
        <div className="grid grid-cols-12 gap-2 text-xs font-semibold text-gray-700 border-b-2 border-gray-200 pb-2 mb-2">
          <div className="col-span-3">Variable Name</div>
          <div className="col-span-2">Slide</div>
          <div className="col-span-3">File</div>
          <div className="col-span-2">DB Field</div>
          <div className="col-span-2">Value</div>
        </div>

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
                    {vars.map(renderVariableRow)}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {activeTab === 'database' && (
          <div>
            {mappedVars.map(renderVariableRow)}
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
            {unmappedVars.map(renderVariableRow)}
          </div>
        )}
      </div>
    </div>
  )
}