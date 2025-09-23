"use client"

import { useState, useEffect } from "react"
import { SlideContainer } from "@/components/ui/slide-container"
import { getTypographyClasses } from "@/lib/typography"
import { User, Building, MapPin, CreditCard, Mail, AlertCircle, CheckCircle } from "lucide-react"
import type { StepProps } from "@/lib/form/steps"

interface RegistrationData {
  email: string
  password: string
  firstName: string
  lastName: string
  company: string
  address1: string
  zip: string
  city: string
  country: string
  kvknummertekst: string
  tax_id: string
  tax_exempt: boolean
  acceptsMarketing: boolean
}

export default function Slide57({ updateFormData, formData, onNext, onBack }: StepProps) {
  const [errors, setErrors] = useState<Partial<Record<keyof RegistrationData, string>>>({})
  const [touched, setTouched] = useState<Partial<Record<keyof RegistrationData, boolean>>>({})
  
  // Initialize registration data with email from first slide
  const [registrationData, setRegistrationData] = useState<RegistrationData>({
    email: formData?.email || '',
    password: '',
    firstName: '',
    lastName: '',
    company: '',
    address1: '',
    zip: '',
    city: '',
    country: 'NL',
    kvknummertekst: '',
    tax_id: '',
    tax_exempt: false,
    acceptsMarketing: false
  })

  // Sync email from form data if it changes
  useEffect(() => {
    if (formData?.email && formData.email !== registrationData.email) {
      setRegistrationData(prev => ({ ...prev, email: formData.email as string }))
    }
  }, [formData?.email])

  // Update global form data whenever registration data changes
  useEffect(() => {
    updateFormData({ shopifyRegistration: registrationData })
  }, [registrationData, updateFormData])

  const handleFieldChange = (field: keyof RegistrationData, value: string | boolean) => {
    setRegistrationData(prev => {
      const updated = { ...prev, [field]: value }
      
      // Clear the opposite tax field when country changes
      if (field === 'country') {
        if (value === 'NL') {
          updated.tax_id = ''
        } else {
          updated.kvknummertekst = ''
        }
      }
      
      return updated
    })

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }))
    }
  }

  const handleFieldBlur = (field: keyof RegistrationData) => {
    setTouched(prev => ({ ...prev, [field]: true }))
    validateField(field)
  }

  const validateField = (field: keyof RegistrationData): boolean => {
    let error: string | undefined = undefined

    switch (field) {
      case 'email':
        if (!registrationData.email) {
          error = 'E-mailadres is verplicht'
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(registrationData.email)) {
          error = 'Voer een geldig e-mailadres in'
        }
        break
      case 'firstName':
        if (!registrationData.firstName.trim()) {
          error = 'Voornaam is verplicht'
        }
        break
      case 'lastName':
        if (!registrationData.lastName.trim()) {
          error = 'Achternaam is verplicht'
        }
        break
      case 'kvknummertekst':
        if (registrationData.country === 'NL' && registrationData.kvknummertekst) {
          if (!/^\d{8}$/.test(registrationData.kvknummertekst)) {
            error = 'KVK-nummer moet exact 8 cijfers bevatten'
          }
        }
        break
    }

    setErrors(prev => ({ ...prev, [field]: error }))
    return !error
  }

  const validateAllFields = (): boolean => {
    const requiredFields: (keyof RegistrationData)[] = ['email', 'firstName', 'lastName']
    let isValid = true

    requiredFields.forEach(field => {
      if (!validateField(field)) {
        isValid = false
      }
      setTouched(prev => ({ ...prev, [field]: true }))
    })

    // Validate KVK if Netherlands
    if (registrationData.country === 'NL' && registrationData.kvknummertekst) {
      if (!validateField('kvknummertekst')) {
        isValid = false
      }
    }

    return isValid
  }

  const handleNext = () => {
    if (validateAllFields()) {
      onNext()
    }
  }

  const countries = [
    { code: 'NL', name: 'Nederland', flag: '🇳🇱' },
    { code: 'BE', name: 'België', flag: '🇧🇪' },
    { code: 'DE', name: 'Duitsland', flag: '🇩🇪' },
    { code: 'FR', name: 'Frankrijk', flag: '🇫🇷' },
    { code: 'GB', name: 'Verenigd Koninkrijk', flag: '🇬🇧' },
    { code: 'US', name: 'Verenigde Staten', flag: '🇺🇸' },
  ]

  const FieldError = ({ field }: { field: keyof RegistrationData }) => {
    if (!errors[field] || !touched[field]) return null
    return (
      <div className="flex items-center gap-1.5 mt-1.5 text-red-600">
        <AlertCircle className="w-3.5 h-3.5" />
        <span className="text-xs sm:text-sm">{errors[field]}</span>
      </div>
    )
  }

  return (
    <SlideContainer width="wide">
      <section className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-0">
        <div className="mb-6 sm:mb-8">
          <h2 className={getTypographyClasses("title", { alignment: "left" })}>
            Maak je account aan
          </h2>
          <p className="text-sm sm:text-base text-gray-600 mt-2">
            Registreer je account om je productlijn te beheren. Je ontvangt een e-mail om je wachtwoord in te stellen
          </p>
        </div>

        {/* Account Information Section */}
        <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-6 mb-4 sm:mb-6">
          <div className="flex items-center gap-2 mb-4">
            <User className="w-5 h-5 text-gray-700" />
            <h3 className="text-base sm:text-lg font-semibold text-gray-900">Account gegevens</h3>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Email Field - Autofilled */}
            <div className="lg:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                E-mailadres
              </label>
              <div className="relative">
                <input
                  type="email"
                  value={registrationData.email}
                  onChange={(e) => handleFieldChange('email', e.target.value)}
                  onBlur={() => handleFieldBlur('email')}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 ${
                    errors.email && touched.email ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="uw-email@voorbeeld.nl"
                />
                {registrationData.email && !errors.email && (
                  <CheckCircle className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-green-600" />
                )}
              </div>
              <FieldError field="email" />
              {formData?.email && (
                <p className="text-xs text-gray-500 mt-1">
                  Automatisch ingevuld vanaf eerste stap
                </p>
              )}
            </div>

            {/* Password Field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Wachtwoord *
              </label>
              <div className="relative">
                <input
                  type="password"
                  value={registrationData.password}
                  onChange={(e) => handleFieldChange('password', e.target.value)}
                  onBlur={() => handleFieldBlur('password')}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 ${
                    errors.password && touched.password ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Minimaal 5 tekens"
                />
              </div>
              <FieldError field="password" />
              {registrationData.password && registrationData.password.length > 0 && registrationData.password.length < 5 && (
                <p className="text-xs text-red-500 mt-1">
                  Wachtwoord moet minimaal 5 tekens bevatten
                </p>
              )}
              {(!registrationData.password || registrationData.password.length === 0) && (
                <p className="text-xs text-gray-500 mt-1">
                  Kies een sterk wachtwoord van minimaal 5 tekens
                </p>
              )}
              {registrationData.password && registrationData.password.length >= 5 && (
                <p className="text-xs text-green-600 mt-1">
                  ✓ Wachtwoord voldoet aan de vereisten
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Personal Information Section */}
        <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-6 mb-4 sm:mb-6">
          <div className="flex items-center gap-2 mb-4">
            <User className="w-5 h-5 text-gray-700" />
            <h3 className="text-base sm:text-lg font-semibold text-gray-900">Persoonlijke gegevens</h3>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Voornaam *
              </label>
              <input
                type="text"
                value={registrationData.firstName}
                onChange={(e) => handleFieldChange('firstName', e.target.value)}
                onBlur={() => handleFieldBlur('firstName')}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 ${
                  errors.firstName && touched.firstName ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Jan"
              />
              <FieldError field="firstName" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Achternaam *
              </label>
              <input
                type="text"
                value={registrationData.lastName}
                onChange={(e) => handleFieldChange('lastName', e.target.value)}
                onBlur={() => handleFieldBlur('lastName')}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 ${
                  errors.lastName && touched.lastName ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="de Vries"
              />
              <FieldError field="lastName" />
            </div>
          </div>
        </div>

        {/* Address Information Section */}
        <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-6 mb-4 sm:mb-6">
          <div className="flex items-center gap-2 mb-4">
            <MapPin className="w-5 h-5 text-gray-700" />
            <h3 className="text-base sm:text-lg font-semibold text-gray-900">Adresgegevens</h3>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Bedrijfsnaam (optioneel)
              </label>
              <input
                type="text"
                value={registrationData.company}
                onChange={(e) => handleFieldChange('company', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
                placeholder="Uw Bedrijf B.V."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Adres (optioneel)
              </label>
              <input
                type="text"
                value={registrationData.address1}
                onChange={(e) => handleFieldChange('address1', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
                placeholder="Hoofdstraat 123"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Postcode (optioneel)
                </label>
                <input
                  type="text"
                  value={registrationData.zip}
                  onChange={(e) => handleFieldChange('zip', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
                  placeholder="1234 AB"
                />
              </div>

              <div className="col-span-1 sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Plaats (optioneel)
                </label>
                <input
                  type="text"
                  value={registrationData.city}
                  onChange={(e) => handleFieldChange('city', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
                  placeholder="Amsterdam"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Land
              </label>
              <select
                value={registrationData.country}
                onChange={(e) => handleFieldChange('country', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
              >
                {countries.map(country => (
                  <option key={country.code} value={country.code}>
                    {country.flag} {country.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Tax Information Section */}
        <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-6 mb-4 sm:mb-6">
          <div className="flex items-center gap-2 mb-4">
            <CreditCard className="w-5 h-5 text-gray-700" />
            <h3 className="text-base sm:text-lg font-semibold text-gray-900">Belastinggegevens</h3>
          </div>
          
          <div className="space-y-4">
            {/* Conditional Tax Fields */}
            {registrationData.country === 'NL' ? (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  KVK-nummer (optioneel)
                </label>
                <input
                  type="text"
                  value={registrationData.kvknummertekst}
                  onChange={(e) => handleFieldChange('kvknummertekst', e.target.value.replace(/\D/g, ''))}
                  onBlur={() => handleFieldBlur('kvknummertekst')}
                  maxLength={8}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 ${
                    errors.kvknummertekst && touched.kvknummertekst ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="12345678"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Nederlandse Kamer van Koophandel nummer (8 cijfers)
                </p>
                <FieldError field="kvknummertekst" />
              </div>
            ) : (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  BTW/Belasting ID (optioneel)
                </label>
                <input
                  type="text"
                  value={registrationData.tax_id}
                  onChange={(e) => handleFieldChange('tax_id', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
                  placeholder="bijv. BE0123456789"
                />
                <p className="text-xs text-gray-500 mt-1">
                  BTW-nummer of belasting-ID voor uw land
                </p>
              </div>
            )}

            {/* Tax Exempt Checkbox - Always visible */}
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                id="tax_exempt"
                checked={registrationData.tax_exempt}
                onChange={(e) => handleFieldChange('tax_exempt', e.target.checked)}
                className="mt-1 w-4 h-4 text-gray-900 border-gray-300 rounded focus:ring-gray-900"
              />
              <div>
                <label htmlFor="tax_exempt" className="text-sm font-medium text-gray-700 cursor-pointer">
                  Belastingvrijstelling inschakelen
                </label>
                <p className="text-xs text-gray-500">
                  Vink aan als u belastingvrijstelling heeft
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Marketing Preferences */}
        <div className="bg-gray-50 rounded-lg border border-gray-200 p-4 sm:p-6 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Mail className="w-5 h-5 text-gray-700" />
            <h3 className="text-base sm:text-lg font-semibold text-gray-900">Marketingvoorkeuren</h3>
          </div>
          
          <div className="flex items-start gap-3">
            <input
              type="checkbox"
              id="acceptsMarketing"
              checked={registrationData.acceptsMarketing}
              onChange={(e) => handleFieldChange('acceptsMarketing', e.target.checked)}
              className="mt-1 w-4 h-4 text-gray-900 border-gray-300 rounded focus:ring-gray-900"
            />
            <div>
              <label htmlFor="acceptsMarketing" className="text-sm font-medium text-gray-700 cursor-pointer">
                Ja, ik wil nieuws en aanbiedingen ontvangen
              </label>
              <p className="text-xs text-gray-500">
                U kunt zich op elk moment uitschrijven
              </p>
            </div>
          </div>
        </div>

        {/* Navigation Buttons */}
        <div className="flex justify-between gap-4 mt-8">
          <button
            onClick={onBack}
            className="px-4 sm:px-6 py-2.5 sm:py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium text-sm sm:text-base"
          >
            Vorige
          </button>
          <button
            onClick={handleNext}
            className="px-4 sm:px-6 py-2.5 sm:py-3 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors font-medium text-sm sm:text-base"
          >
            Doorgaan
          </button>
        </div>
      </section>
    </SlideContainer>
  )
}