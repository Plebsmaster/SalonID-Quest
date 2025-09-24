'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { 
  ArrowRight, 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  RefreshCw,
  Lock,
  Sparkles
} from 'lucide-react'
import { useDashboardQuestionnaire } from '@/lib/hooks/use-versioned-questionnaire'
import { cn } from '@/lib/utils'

interface ContinueQuestionnaireProps {
  email: string
  className?: string
}

export function ContinueQuestionnaire({ email, className }: ContinueQuestionnaireProps) {
  const {
    status,
    progress,
    canContinue,
    nextMissingStep,
    version,
    isLoading,
    error,
    loadProgress,
    upgradeToLatest,
    continueQuestionnaire
  } = useDashboardQuestionnaire(email)
  
  const [isUpgrading, setIsUpgrading] = useState(false)
  
  // Load progress on mount
  useEffect(() => {
    loadProgress()
  }, [loadProgress])
  
  const handleUpgrade = async () => {
    setIsUpgrading(true)
    await upgradeToLatest()
    setIsUpgrading(false)
  }
  
  const handleContinue = async () => {
    await continueQuestionnaire()
  }
  
  // Loading state
  if (isLoading && !progress.totalQuestions) {
    return (
      <Card className={cn('border-gray-200', className)}>
        <CardContent className="pt-6">
          <div className="flex items-center justify-center py-8">
            <RefreshCw className="w-6 h-6 animate-spin text-gray-400" />
            <span className="ml-2 text-gray-600">Laden...</span>
          </div>
        </CardContent>
      </Card>
    )
  }
  
  // Error state
  if (error) {
    return (
      <Card className={cn('border-red-200 bg-red-50', className)}>
        <CardContent className="pt-6">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-600" />
            <p className="text-red-700">Fout bij het laden van vragenlijst: {error}</p>
          </div>
          <Button 
            onClick={loadProgress}
            variant="outline" 
            className="mt-4"
          >
            Opnieuw proberen
          </Button>
        </CardContent>
      </Card>
    )
  }
  
  // No questionnaire started
  if (status === 'not_started') {
    return (
      <Card className={cn('border-blue-200 bg-blue-50', className)}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-blue-600" />
            Nieuwe vragenlijst beschikbaar
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-600 mb-4">
            Begin met het invullen van uw productconfiguratie vragenlijst.
          </p>
          <Button 
            onClick={handleContinue}
            className="w-full bg-blue-600 hover:bg-blue-700"
          >
            Vragenlijst starten
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </CardContent>
      </Card>
    )
  }
  
  // Questionnaire frozen/locked
  if (status === 'frozen') {
    return (
      <Card className={cn('border-gray-300 bg-gray-50', className)}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-gray-700">
            <Lock className="w-5 h-5" />
            Vragenlijst vergrendeld
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-600">
            Uw vragenlijst is verwerkt en vergrendeld. De antwoorden kunnen niet meer worden gewijzigd.
          </p>
          <div className="mt-4 p-3 bg-white rounded-lg border border-gray-200">
            <div className="text-sm text-gray-500">Versie {version}</div>
            <div className="text-lg font-semibold text-gray-900">
              {progress.answeredQuestions} vragen beantwoord
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }
  
  // Questionnaire completed
  if (progress.isComplete && status === 'completed') {
    return (
      <Card className={cn('border-green-200 bg-green-50', className)}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-green-700">
            <CheckCircle className="w-5 h-5" />
            Vragenlijst voltooid
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-600 mb-4">
            Gefeliciteerd! U heeft alle vragen beantwoord.
          </p>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 bg-white rounded-lg border border-green-200">
              <div className="text-sm text-gray-500">Totaal vragen</div>
              <div className="text-xl font-semibold text-gray-900">
                {progress.totalQuestions}
              </div>
            </div>
            <div className="p-3 bg-white rounded-lg border border-green-200">
              <div className="text-sm text-gray-500">Versie</div>
              <div className="text-xl font-semibold text-gray-900">
                v{version}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }
  
  // Can continue questionnaire
  if (canContinue && progress.missingQuestions > 0) {
    return (
      <Card className={cn('border-blue-200', className)}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-blue-600" />
            Vragenlijst voortzetten
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Progress bar */}
            <div>
              <div className="flex justify-between text-sm text-gray-600 mb-2">
                <span>Voortgang</span>
                <span>{progress.percentage}% voltooid</span>
              </div>
              <Progress value={progress.percentage} className="h-2" />
            </div>
            
            {/* Stats */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="text-sm text-gray-500">Beantwoord</div>
                <div className="text-lg font-semibold text-gray-900">
                  {progress.answeredQuestions} / {progress.totalQuestions}
                </div>
              </div>
              <div className="p-3 bg-blue-50 rounded-lg">
                <div className="text-sm text-blue-600">Nog te gaan</div>
                <div className="text-lg font-semibold text-blue-700">
                  {progress.missingQuestions} vragen
                </div>
              </div>
            </div>
            
            {/* Continue button */}
            <Button 
              onClick={handleContinue}
              className="w-full bg-blue-600 hover:bg-blue-700"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  Laden...
                </>
              ) : (
                <>
                  Doorgaan met vragenlijst
                  <ArrowRight className="w-4 h-4 ml-2" />
                </>
              )}
            </Button>
            
            {nextMissingStep && (
              <p className="text-sm text-gray-500 text-center">
                Ga verder bij: {getStepDisplayName(nextMissingStep)}
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    )
  }
  
  // New version available
  if (progress.missingQuestions > 0 && !canContinue) {
    return (
      <Card className={cn('border-yellow-200 bg-yellow-50', className)}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-yellow-700">
            <Sparkles className="w-5 h-5" />
            Nieuwe vragen beschikbaar
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-600 mb-4">
            Er zijn nieuwe vragen toegevoegd aan de vragenlijst. Upgrade om deze te beantwoorden.
          </p>
          <div className="p-3 bg-white rounded-lg border border-yellow-200 mb-4">
            <div className="text-sm text-gray-500">Nieuwe vragen</div>
            <div className="text-lg font-semibold text-yellow-700">
              {progress.missingQuestions} vragen
            </div>
          </div>
          <Button 
            onClick={handleUpgrade}
            className="w-full bg-yellow-600 hover:bg-yellow-700 text-white"
            disabled={isUpgrading}
          >
            {isUpgrading ? (
              <>
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                Upgraden...
              </>
            ) : (
              <>
                Upgrade naar nieuwste versie
                <ArrowRight className="w-4 h-4 ml-2" />
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    )
  }
  
  // Default state
  return (
    <Card className={cn('border-gray-200', className)}>
      <CardContent className="pt-6">
        <p className="text-gray-600">
          Geen actie vereist voor uw vragenlijst.
        </p>
      </CardContent>
    </Card>
  )
}

// Helper function to get display name for steps
function getStepDisplayName(stepId: string): string {
  const displayNames: Record<string, string> = {
    'welcome': 'Welkom',
    'style-selection': 'Stijl Selectie',
    'elegant-styles': 'Elegante Stijlen',
    'modern-styles': 'Moderne Stijlen',
    'color-scheme': 'Kleurenschema',
    'ingredients': 'Ingrediënten',
    'slide21': 'Product Namen',
    'slide37': 'Product Claims',
    'slide46': 'Land Selectie',
    'slide51': 'Logo & Merknaam',
    'slide57': 'Registratie',
    'email-final': 'Afronden'
  }
  
  return displayNames[stepId] || stepId
}

// Minimal version for embedding in existing dashboard
export function ContinueQuestionnaireButton({ email }: { email: string }) {
  const { canContinue, progress, continueQuestionnaire, isLoading } = useDashboardQuestionnaire(email)
  
  if (!canContinue || progress.missingQuestions === 0) {
    return null
  }
  
  return (
    <Button 
      onClick={continueQuestionnaire}
      className="bg-blue-600 hover:bg-blue-700"
      disabled={isLoading}
    >
      Vragenlijst voortzetten ({progress.missingQuestions} vragen)
      <ArrowRight className="w-4 h-4 ml-2" />
    </Button>
  )
}