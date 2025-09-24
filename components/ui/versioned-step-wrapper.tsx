'use client'

import { ReactNode } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { CheckCircle, Lock } from 'lucide-react'
import { cn } from '@/lib/utils'

interface VersionedStepWrapperProps {
  children: ReactNode
  isReadOnly?: boolean
  isFrozen?: boolean
  isComplete?: boolean
  questionKeys?: string[]
  answeredQuestions?: Set<string>
  className?: string
}

export function VersionedStepWrapper({
  children,
  isReadOnly = false,
  isFrozen = false,
  isComplete = false,
  questionKeys = [],
  answeredQuestions = new Set(),
  className
}: VersionedStepWrapperProps) {
  // Calculate completion status for this step
  const stepQuestions = questionKeys.length
  const answeredCount = questionKeys.filter(key => answeredQuestions.has(key)).length
  const isFullyAnswered = stepQuestions > 0 && answeredCount === stepQuestions
  
  return (
    <div className={cn('relative', className)}>
      {/* Status Banner */}
      {(isReadOnly || isFrozen || isFullyAnswered) && (
        <div className={cn(
          'mb-4 p-3 rounded-lg flex items-center gap-2',
          isFrozen ? 'bg-red-50 text-red-700 border border-red-200' :
          isFullyAnswered ? 'bg-green-50 text-green-700 border border-green-200' :
          'bg-gray-50 text-gray-600 border border-gray-200'
        )}>
          {isFrozen ? (
            <>
              <Lock className="w-4 h-4" />
              <span className="text-sm font-medium">
                Deze vraag is vergrendeld en kan niet meer worden gewijzigd
              </span>
            </>
          ) : isFullyAnswered ? (
            <>
              <CheckCircle className="w-4 h-4" />
              <span className="text-sm font-medium">
                Deze vraag is al beantwoord
              </span>
            </>
          ) : (
            <span className="text-sm">
              {answeredCount} van {stepQuestions} vragen beantwoord
            </span>
          )}
        </div>
      )}
      
      {/* Content Wrapper with Read-Only Overlay */}
      <div className={cn(
        'relative',
        (isReadOnly || isFrozen) && 'pointer-events-none'
      )}>
        {/* Semi-transparent overlay for read-only state */}
        {(isReadOnly || isFrozen) && (
          <div className="absolute inset-0 bg-white/50 z-10 rounded-lg" />
        )}
        
        {/* Step Content */}
        {children}
      </div>
      
      {/* Progress Indicator */}
      {stepQuestions > 0 && !isReadOnly && !isFrozen && (
        <div className="mt-4 space-y-2">
          <div className="flex justify-between text-sm text-gray-600">
            <span>Voortgang voor deze stap</span>
            <span>{answeredCount} / {stepQuestions}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(answeredCount / stepQuestions) * 100}%` }}
            />
          </div>
        </div>
      )}
    </div>
  )
}

// Read-only display component for answered questions
interface ReadOnlyFieldProps {
  label: string
  value: any
  type?: 'text' | 'select' | 'multiselect' | 'boolean'
}

export function ReadOnlyField({ label, value, type = 'text' }: ReadOnlyFieldProps) {
  const renderValue = () => {
    if (value === null || value === undefined) {
      return <span className="text-gray-400">Niet ingevuld</span>
    }
    
    switch (type) {
      case 'boolean':
        return value ? 'Ja' : 'Nee'
      case 'multiselect':
        if (Array.isArray(value)) {
          return value.length > 0 ? value.join(', ') : 'Geen selectie'
        }
        return String(value)
      default:
        return String(value)
    }
  }
  
  return (
    <div className="py-3 border-b border-gray-100 last:border-0">
      <div className="text-sm text-gray-500 mb-1">{label}</div>
      <div className="text-base font-medium text-gray-900">
        {renderValue()}
      </div>
    </div>
  )
}

// Component to show read-only state of selections
interface ReadOnlySelectionProps {
  title: string
  selections: Array<{ label: string; value: any; selected: boolean }>
  type?: 'single' | 'multiple'
}

export function ReadOnlySelection({ 
  title, 
  selections, 
  type = 'single' 
}: ReadOnlySelectionProps) {
  const selectedItems = selections.filter(s => s.selected)
  
  return (
    <Card className="bg-gray-50">
      <CardContent className="pt-6">
        <h3 className="font-medium text-gray-900 mb-4">{title}</h3>
        
        <div className="space-y-2">
          {selections.map((item, index) => (
            <div 
              key={index}
              className={cn(
                'flex items-center gap-3 p-3 rounded-lg',
                item.selected ? 'bg-white border border-blue-200' : 'bg-gray-100'
              )}
            >
              <div className={cn(
                'w-5 h-5 rounded-full border-2 flex items-center justify-center',
                item.selected ? 'border-blue-600 bg-blue-600' : 'border-gray-300'
              )}>
                {item.selected && (
                  <CheckCircle className="w-3 h-3 text-white" />
                )}
              </div>
              <span className={cn(
                'flex-1',
                item.selected ? 'font-medium text-gray-900' : 'text-gray-500'
              )}>
                {item.label}
              </span>
            </div>
          ))}
        </div>
        
        {type === 'multiple' && selectedItems.length === 0 && (
          <p className="text-sm text-gray-500 mt-2">Geen selecties gemaakt</p>
        )}
      </CardContent>
    </Card>
  )
}

// Skip message for completed steps
export function CompletedStepMessage({ 
  onContinue,
  nextStep
}: { 
  onContinue: () => void
  nextStep?: string | null
}) {
  return (
    <Card className="border-green-200 bg-green-50">
      <CardContent className="pt-6">
        <div className="flex items-center gap-4">
          <CheckCircle className="w-12 h-12 text-green-600 flex-shrink-0" />
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900 mb-1">
              Deze stap is al voltooid
            </h3>
            <p className="text-sm text-gray-600">
              Alle vragen in deze stap zijn beantwoord. U kunt doorgaan naar de volgende stap.
            </p>
          </div>
        </div>
        
        <button
          onClick={onContinue}
          className="mt-4 w-full bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors"
        >
          {nextStep ? `Ga naar ${nextStep}` : 'Doorgaan'}
        </button>
      </CardContent>
    </Card>
  )
}