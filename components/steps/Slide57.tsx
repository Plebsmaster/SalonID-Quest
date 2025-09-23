"use client"

import { useState, useEffect } from "react"
import { SlideContainer } from "@/components/ui/slide-container"
import { getTypographyClasses } from "@/lib/typography"
import { User, Building, MapPin, CreditCard, Mail, AlertCircle, CheckCircle, Shield } from "lucide-react"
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
  const [isFormValid, setIsFormValid] = useState(false)
  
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

  // Check form validity whenever registration data changes
  useEffect(() => {
    checkFormValidity()
  }, [registrationData])

  const checkFormValidity = () => {
    // Required fields
    const hasEmail = !!registrationData.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(registrationData.email)
    const hasPassword = !!registrationData.password && registrationData.password.length >= 5
    const hasFirstName = !!registrationData.firstName.trim()
    const hasLastName = !!registrationData.lastName.trim()
    const hasCompany = !!registrationData.company.trim()
    const hasAddress = !!registrationData.address1.trim()
    const hasZip = !!registrationData.zip.trim()
    const hasCity = !!registrationData.city.trim()
    
    // Tax field validation based on country
    let hasTaxField = false
    if (registrationData.country === 'NL') {
      hasTaxField = !!registrationData.kvknummertekst && /^\d{8}$/.test(registrationData.kvknummertekst)
    } else {
      hasTaxField = !!registrationData.tax_id.trim()
    }
    
    const isValid = hasEmail && hasPassword && hasFirstName && hasLastName && 
                   hasCompany && hasAddress && hasZip && hasCity && hasTaxField
    
    setIsFormValid(isValid)
  }

  const handleFieldChange = (field: keyof RegistrationData, value: string | boolean) => {
    setRegistrationData(prev => {
      const updated = { ...prev, [field]: value }
      
      // Clear the opposite tax field when country changes
      if (field === 'country') {
        if (value === 'NL') {
          updated.tax_id = ''
          updated.tax_exempt = false // Reset tax exemption for NL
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
      case 'password':
        if (!registrationData.password) {
          error = 'Wachtwoord is verplicht'
        } else if (registrationData.password.length < 5) {
          error = 'Wachtwoord moet minimaal 5 tekens bevatten'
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
      case 'company':
        if (!registrationData.company.trim()) {
          error = 'Bedrijfsnaam is verplicht'
        }
        break
      case 'address1':
        if (!registrationData.address1.trim()) {
          error = 'Adres is verplicht'
        }
        break
      case 'zip':
        if (!registrationData.zip.trim()) {
          error = 'Postcode is verplicht'
        }
        break
      case 'city':
        if (!registrationData.city.trim()) {
          error = 'Plaats is verplicht'
        }
        break
      case 'kvknummertekst':
        if (registrationData.country === 'NL') {
          if (!registrationData.kvknummertekst) {
            error = 'KVK-nummer is verplicht voor Nederlandse bedrijven'
          } else if (!/^\d{8}$/.test(registrationData.kvknummertekst)) {
            error = 'KVK-nummer moet exact 8 cijfers bevatten'
          }
        }
        break
      case 'tax_id':
        if (registrationData.country !== 'NL' && !registrationData.tax_id.trim()) {
          error = 'BTW-nummer is verplicht'
        }
        break
    }

    setErrors(prev => ({ ...prev, [field]: error }))
    return !error
  }

  const validateAllFields = (): boolean => {
    const fields: (keyof RegistrationData)[] = [
      'email', 'password', 'firstName', 'lastName',
      'company', 'address1', 'zip', 'city'
    ]
    
    // Add tax field based on country
    if (registrationData.country === 'NL') {
      fields.push('kvknummertekst')
    } else {
      fields.push('tax_id')
    }
    
    let isValid = true
    
    fields.forEach(field => {
      if (!validateField(field)) {
        isValid = false
      }
      setTouched(prev => ({ ...prev, [field]: true }))
    })

    return isValid
  }

  const handleNext = () => {
    if (validateAllFields()) {
      onNext()
    }
  }

  const countries = [
    { code: 'NL', name: 'Nederland' },
    { code: 'BE', name: 'België' },
    { code: 'DE', name: 'Duitsland' },
    { code: 'FR', name: 'Frankrijk' },
    { code: 'GB', name: 'Verenigd Koninkrijk' },
    { code: 'US', name: 'Verenigde Staten' },
  ]

  const FieldError = ({ field }: { field: keyof RegistrationData }) => {
    if (!errors[field] || !touched[field]) return null
    return (
      <div className="flex items-center gap-1.5 mt-1.5 text-red-600">
        <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
        <span className="text-xs sm:text-sm">{errors[field]}</span>
      </div>
    )
  }

  return (
    <SlideContainer width="wide">
      <section className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-0">
        <div className="mb-4 sm:mb-6">
          <h2 className={getTypographyClasses("title", { alignment: "left" })}>
            Maak je account aan
          </h2>
          <p className="text-sm sm:text-base text-gray-600 mt-2">
            Vul alle gegevens in om je account te registreren
          </p>
        </div>

        {/* Account Information Section */}
        <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-6 mb-4">
          <div className="flex items-center gap-2 mb-4">
            <Shield className="w-5 h-5 text-gray-700" />
            <h3 className="text-base sm:text-lg font-semibold text-gray-900">Account gegevens</h3>
          </div>
          
          <div className="grid grid-cols-1 gap-4">
            {/* Email Field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                E-mailadres *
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
            </div>

            {/* Password Field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Wachtwoord *
              </label>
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
              <FieldError field="password" />
            </div>

            {/* Names - Grid on desktop, stack on mobile */}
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
        </div>

        {/* Address Information Section */}
        <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-6 mb-4">
          <div className="flex items-center gap-2 mb-4">
            <MapPin className="w-5 h-5 text-gray-700" />
            <h3 className="text-base sm:text-lg font-semibold text-gray-900">Adresgegevens</h3>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Bedrijfsnaam *
              </label>
              <input
                type="text"
                value={registrationData.company}
                onChange={(e) => handleFieldChange('company', e.target.value)}
                onBlur={() => handleFieldBlur('company')}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 ${
                  errors.company && touched.company ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Uw Bedrijf B.V."
              />
              <FieldError field="company" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Adres *
              </label>
              <input
                type="text"
                value={registrationData.address1}
                onChange={(e) => handleFieldChange('address1', e.target.value)}
                onBlur={() => handleFieldBlur('address1')}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 ${
                  errors.address1 && touched.address1 ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Hoofdstraat 123"
              />
              <FieldError field="address1" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Postcode *
                </label>
                <input
                  type="text"
                  value={registrationData.zip}
                  onChange={(e) => handleFieldChange('zip', e.target.value)}
                  onBlur={() => handleFieldBlur('zip')}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 ${
                    errors.zip && touched.zip ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="1234 AB"
                />
                <FieldError field="zip" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Plaats *
                </label>
                <input
                  type="text"
                  value={registrationData.city}
                  onChange={(e) => handleFieldChange('city', e.target.value)}
                  onBlur={() => handleFieldBlur('city')}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 ${
                    errors.city && touched.city ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Amsterdam"
                />
                <FieldError field="city" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Land *
              </label>
              <select
                value={registrationData.country}
                onChange={(e) => handleFieldChange('country', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
              >
                {countries.map(country => (
                  <option key={country.code} value={country.code}>
                    {country.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Business/Tax Information Section */}
        <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-6 mb-4">
          <div className="flex items-center gap-2 mb-4">
            <Building className="w-5 h-5 text-gray-700" />
            <h3 className="text-base sm:text-lg font-semibold text-gray-900">Bedrijfsgegevens</h3>
          </div>
          
          <div className="space-y-4">
            {/* Conditional Tax Fields */}
            {registrationData.country === 'NL' ? (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  KVK-nummer *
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
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    BTW-nummer *
                  </label>
                  <input
                    type="text"
                    value={registrationData.tax_id}
                    onChange={(e) => handleFieldChange('tax_id', e.target.value)}
                    onBlur={() => handleFieldBlur('tax_id')}
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 ${
                      errors.tax_id && touched.tax_id ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder={registrationData.country === 'BE' ? 'BE0123456789' : 'BTW-nummer'}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    BTW-nummer voor uw land
                  </p>
                  <FieldError field="tax_id" />
                </div>

                {/* Tax Exempt Checkbox - Only for non-NL countries */}
                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      id="tax_exempt"
                      checked={registrationData.tax_exempt}
                      onChange={(e) => handleFieldChange('tax_exempt', e.target.checked)}
                      className="mt-1 w-4 h-4 text-gray-900 border-gray-300 rounded focus:ring-gray-900"
                    />
                    <div className="flex-1">
                      <label htmlFor="tax_exempt" className="text-sm font-medium text-gray-700 cursor-pointer">
                        Belastingvrijstelling inschakelen
                      </label>
                      {registrationData.tax_exempt && (
                        <div className="mt-3 text-xs text-gray-600 space-y-2 bg-white p-3 rounded border border-gray-200">
                          <p className="font-medium text-gray-700">
                            Door deze optie te selecteren, bevestig ik dat:
                          </p>
                          <ul className="space-y-1.5 list-disc list-inside">
                            <li>Ik in het bezit ben van een geldig BTW-nummer dat is uitgegeven door een EU-lidstaat.</li>
                            <li>Ik bewust kies voor vrijstelling van BTW bij mijn bestelling en volledig op de hoogte ben van de daaraan gekoppelde voorwaarden en verplichtingen.</li>
                            <li>Ik begrijp en accepteer dat ik door deze keuze verantwoordelijk word voor het afdragen van BTW in mijn eigen land, in overeenstemming met de lokale wetgeving.</li>
                            <li>Ik verklaar uitdrukkelijk geen gebruik te maken van de kleineondernemersregeling en ben mij bewust van de fiscale gevolgen van deze beslissing.</li>
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </>
            )}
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

        {/* Form validation message */}
        {!isFormValid && (
          <div className="mb-4 p-4 bg-amber-50 border border-amber-200 rounded-lg">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-amber-800">
                Vul alle verplichte velden in om door te gaan
              </p>
            </div>
          </div>
        )}
      </section>
    </SlideContainer>
  )
}