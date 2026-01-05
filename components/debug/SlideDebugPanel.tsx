'use client'

import * as React from 'react'
import { useWizard } from '@/lib/form/wizard-context'
import { getAllSteps } from '@/lib/form/steps'
import { ChevronDown, ChevronUp, X } from 'lucide-react'

export function SlideDebugPanel() {
  const [isOpen, setIsOpen] = React.useState(false)
  const [isMinimized, setIsMinimized] = React.useState(true)
  const { currentStepId, goToStep, formData } = useWizard()
  
  const allSteps = React.useMemo(() => getAllSteps(), [])
  
  if (process.env.NODE_ENV !== 'development') {
    return null
  }
  
  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-24 left-4 z-[9999] bg-purple-600 text-white px-3 py-2 rounded-lg shadow-lg text-sm font-medium hover:bg-purple-700 transition-colors"
      >
        🔧 Debug
      </button>
    )
  }
  
  return (
    <div className="fixed bottom-24 left-4 z-[9999] bg-gray-900 text-white rounded-lg shadow-2xl border border-gray-700 w-80 max-h-[60vh] flex flex-col">
      <div className="flex items-center justify-between p-3 border-b border-gray-700">
        <span className="font-semibold text-sm">Slide Navigator</span>
        <div className="flex gap-2">
          <button
            onClick={() => setIsMinimized(!isMinimized)}
            className="p-1 hover:bg-gray-700 rounded"
          >
            {isMinimized ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
          <button
            onClick={() => setIsOpen(false)}
            className="p-1 hover:bg-gray-700 rounded"
          >
            <X size={16} />
          </button>
        </div>
      </div>
      
      {!isMinimized && (
        <>
          <div className="p-2 bg-gray-800 text-xs border-b border-gray-700">
            <div>Current: <span className="text-green-400 font-mono">{currentStepId}</span></div>
            <div className="mt-1">Total steps: {allSteps.length}</div>
          </div>
          
          <div className="overflow-y-auto flex-1 p-2">
            <div className="space-y-1">
              {allSteps.map((step, index) => {
                const isCurrent = step.id === currentStepId
                return (
                  <button
                    key={step.id}
                    onClick={() => goToStep(step.id)}
                    className={`w-full text-left px-2 py-1.5 rounded text-xs font-mono transition-colors ${
                      isCurrent
                        ? 'bg-green-600 text-white'
                        : 'bg-gray-800 hover:bg-gray-700 text-gray-300'
                    }`}
                  >
                    <span className="text-gray-500 mr-2">{String(index + 1).padStart(2, '0')}</span>
                    {step.id}
                    {step.title && step.title !== step.id && (
                      <span className="text-gray-500 ml-2">({step.title})</span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
