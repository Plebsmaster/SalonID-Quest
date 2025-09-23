"use client"

import { useState, useEffect, useRef } from "react"
import { SlideContainer } from "@/components/ui/slide-container"
import { getTypographyClasses } from "@/lib/typography"
import { CheckCircle, AlertCircle, Loader2, ArrowRight, User, Shield } from "lucide-react"
import type { StepProps } from "@/lib/form/steps"

export default function Slide58({ updateFormData, formData, onNext, onBack }: StepProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [customerId, setCustomerId] = useState<string | null>(null)
  const hasInitiatedSubmission = useRef(false)

  // Auto-submit on component mount - only once
  useEffect(() => {
    // Early return if we've already initiated submission
    if (hasInitiatedSubmission.current) {
      return
    }

    // Check if we have the data we need and aren't already in a final state
    if (!success && !error && formData?.shopifyRegistration) {
      // Immediately set the ref to prevent any other calls
      hasInitiatedSubmission.current = true
      // Start the submission
      submitRegistration()
    }
  }, []) // Empty dependency array - only run once on mount

  const submitRegistration = async () => {
    // Additional safety check
    if (isSubmitting) {
      console.log('[v0] Submission already in progress, skipping')
      return
    }

    setIsSubmitting(true)
    setError(null)

    try {
      const registrationData = formData?.shopifyRegistration

      if (!registrationData) {
        throw new Error('Geen registratie gegevens gevonden')
      }

      console.log('[v0] Submitting registration for:', registrationData.email)

      const response = await fetch('/api/customers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(registrationData)
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Er is een fout opgetreden bij het aanmaken van je account')
      }

      console.log('[v0] Registration successful, customer ID:', data.customerId)

      setCustomerId(data.customerId)
      setSuccess(true)

      // Update form data with success status and remove password for security
      const registrationDataWithoutPassword = {
        ...registrationData,
        password: '' // Clear password from memory
      }

      updateFormData({
        shopifyRegistration: registrationDataWithoutPassword,
        shopifyCustomerId: data.customerId,
        shopifyRegistrationComplete: true
      })

      // Auto-advance after 3 seconds
      setTimeout(() => {
        onNext()
      }, 3000)

    } catch (err) {
      console.error('[v0] Registration error:', err)
      setError(err instanceof Error ? err.message : 'Er is een onverwachte fout opgetreden')
      // Reset the ref so user can retry
      hasInitiatedSubmission.current = false
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleRetry = () => {
    setError(null)
    hasInitiatedSubmission.current = true
    submitRegistration()
  }

  return (
    <SlideContainer width="wide">
      <section className="w-full max-w-2xl mx-auto px-4 sm:px-6 lg:px-0">
        {/* Processing State */}
        {isSubmitting && !success && !error && (
          <div className="text-center py-12">
            <div className="flex justify-center mb-6">
              <Loader2 className="w-12 h-12 text-gray-900 animate-spin" />
            </div>
            <h2 className={getTypographyClasses("title", { alignment: "center" })}>
              Account wordt aangemaakt...
            </h2>
            <p className="text-gray-600 mt-3">
              We zijn je Shopify account aan het registreren
            </p>
            <div className="mt-8 space-y-3 max-w-md mx-auto">
              <div className="flex items-center gap-3 text-sm text-gray-600">
                <div className="w-5 h-5 rounded-full bg-gray-900 animate-pulse" />
                <span>Account gegevens verwerken...</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-gray-600">
                <div className="w-5 h-5 rounded-full bg-gray-400" />
                <span>Shopify account aanmaken...</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-gray-600">
                <div className="w-5 h-5 rounded-full bg-gray-400" />
                <span>Belastinggegevens bijwerken...</span>
              </div>
            </div>
          </div>
        )}

        {/* Success State */}
        {success && (
          <div className="text-center py-12">
            <div className="flex justify-center mb-6">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle className="w-10 h-10 text-green-600" />
              </div>
            </div>
            <h2 className={getTypographyClasses("title", { alignment: "center" })}>
              Account succesvol aangemaakt!
            </h2>
            <p className="text-gray-600 mt-3">
              Je Shopify account is klaar voor gebruik
            </p>

            {customerId && (
              <div className="mt-6 inline-block bg-gray-50 rounded-lg px-4 py-2">
                <p className="text-sm text-gray-500">Klant ID</p>
                <p className="font-mono text-lg font-semibold text-gray-900">#{customerId}</p>
              </div>
            )}

            <div className="mt-8 space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 max-w-md mx-auto">
                <div className="flex items-start gap-3">
                  <Shield className="w-5 h-5 text-blue-600 mt-0.5" />
                  <div className="text-left">
                    <p className="text-sm font-medium text-blue-900">Welkomstmail verzonden</p>
                    <p className="text-xs text-blue-700 mt-1">
                      Je ontvangt een bevestigingsmail met inloggegevens
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-green-50 border border-green-200 rounded-lg p-4 max-w-md mx-auto">
                <div className="flex items-start gap-3">
                  <User className="w-5 h-5 text-green-600 mt-0.5" />
                  <div className="text-left">
                    <p className="text-sm font-medium text-green-900">Account actief</p>
                    <p className="text-xs text-green-700 mt-1">
                      Je kunt direct inloggen op je Shopify account
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <p className="text-sm text-gray-500 mt-6">
              Je wordt automatisch doorgestuurd...
            </p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="text-center py-12">
            <div className="flex justify-center mb-6">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
                <AlertCircle className="w-10 h-10 text-red-600" />
              </div>
            </div>
            <h2 className={getTypographyClasses("title", { alignment: "center" })}>
              Er ging iets mis
            </h2>
            <p className="text-red-600 mt-3 max-w-md mx-auto">
              {error}
            </p>

            <div className="mt-8 space-y-3">
              <button
                onClick={handleRetry}
                className="px-6 py-3 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors font-medium"
              >
                Opnieuw proberen
              </button>

              <button
                onClick={onBack}
                className="block w-full max-w-xs mx-auto px-6 py-2 text-gray-600 hover:text-gray-900 transition-colors"
              >
                Terug naar registratie
              </button>
            </div>

            {/* Common error help */}
            {error.includes('al geregistreerd') && (
              <div className="mt-8 bg-amber-50 border border-amber-200 rounded-lg p-4 max-w-md mx-auto">
                <p className="text-sm text-amber-800">
                  <strong>Tip:</strong> Dit e-mailadres heeft al een Shopify account. 
                  Probeer in te loggen of gebruik een ander e-mailadres.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Navigation (only show if not auto-advancing) */}
        {!isSubmitting && !success && (
          <div className="flex justify-between gap-4 mt-8">
            <button
              onClick={onBack}
              disabled={isSubmitting}
              className="px-4 sm:px-6 py-2.5 sm:py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium text-sm sm:text-base disabled:opacity-50"
            >
              Terug
            </button>

            {error && (
              <button
                onClick={onNext}
                className="px-4 sm:px-6 py-2.5 sm:py-3 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors font-medium text-sm sm:text-base flex items-center gap-2"
              >
                Overslaan
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </section>
    </SlideContainer>
  )
}