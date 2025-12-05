"use client"

import { useState, useEffect } from "react"
import { SlideContainer } from "@/components/ui/slide-container"
import { getTypographyClasses } from "@/lib/typography"
import { User, Building, MapPin, CreditCard, Mail, AlertCircle, CheckCircle, Shield, Search, X, Loader2, Check } from "lucide-react"
import type { StepProps } from "@/lib/form/steps"
import { formatPhoneWithPrefix, getPhonePrefixForCountry } from "@/lib/utils/phone-formatter"

interface RegistrationData {
  email: string
  password: string
  passwordConfirm: string
  firstName: string
  lastName: string
  phone: string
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

interface CompanyData {
  kvkNumber?: string
  vatNumber?: string
  name: string
  address: string
  postalCode: string
  city: string
  country: string
}

export default function Slide57({ updateFormData, formData, onNext, onBack }: StepProps) {
  const [errors, setErrors] = useState<Partial<Record<keyof RegistrationData, string>>>({})
  const [touched, setTouched] = useState<Partial<Record<keyof RegistrationData, boolean>>>({})
  const [isFormValid, setIsFormValid] = useState(false)
  
  // KVK Lookup states
  const [foundCompany, setFoundCompany] = useState<CompanyData | null>(null)
  const [showCompanyCard, setShowCompanyCard] = useState(false)
  const [isLookingUpKvk, setIsLookingUpKvk] = useState(false)
  const [kvkLookupError, setKvkLookupError] = useState<string | null>(null)
  const [kvkVerified, setKvkVerified] = useState(false)
  
  // VIES Lookup states
  const [isLookingUpVies, setIsLookingUpVies] = useState(false)
  const [viesLookupError, setViesLookupError] = useState<string | null>(null)
  const [viesVerified, setViesVerified] = useState(false)
  
  // Initialize registration data with data from previous steps
  const [registrationData, setRegistrationData] = useState<RegistrationData>({
    email: formData?.email || '',
    password: '',
    passwordConfirm: '',
    firstName: formData?.firstName || '',
    lastName: formData?.lastName || '',
    phone: formData?.phone || '', // Keep as is initially, will format based on country
    company: '',
    address1: '',
    zip: '',
    city: '',
    country: 'NL',
    kvknummertekst: '',
    tax_id: '',
    tax_exempt: false,
    acceptsMarketing: true // Default to opted-in
  })

  // Sync data from form data if it changes
  useEffect(() => {
    const updates: Partial<RegistrationData> = {}
    
    if (formData?.email && formData.email !== registrationData.email) {
      updates.email = formData.email as string
    }
    if (formData?.firstName && formData.firstName !== registrationData.firstName) {
      updates.firstName = formData.firstName as string
    }
    if (formData?.lastName && formData.lastName !== registrationData.lastName) {
      updates.lastName = formData.lastName as string
    }
    if (formData?.phone && formData.phone !== registrationData.phone) {
      // Format phone with country prefix immediately
      const prefix = getPhonePrefixForCountry(registrationData.country)
      if (prefix) {
        updates.phone = formatPhoneWithPrefix(formData.phone as string, prefix)
      } else {
        updates.phone = formData.phone as string
      }
    }
    
    if (Object.keys(updates).length > 0) {
      setRegistrationData(prev => ({ ...prev, ...updates }))
    }
  }, [formData?.email, formData?.firstName, formData?.lastName, formData?.phone])

  // Format phone number with prefix on initial mount
  useEffect(() => {
    if (registrationData.phone && !registrationData.phone.startsWith('+')) {
      const prefix = getPhonePrefixForCountry(registrationData.country)
      if (prefix) {
        const formattedPhone = formatPhoneWithPrefix(registrationData.phone, prefix)
        if (formattedPhone !== registrationData.phone) {
          setRegistrationData(prev => ({ ...prev, phone: formattedPhone }))
        }
      }
    }
  }, [])

  // Update global form data whenever registration data changes (exclude passwordConfirm)
  useEffect(() => {
    const dataToSave = { ...registrationData }
    delete (dataToSave as any).passwordConfirm
    
    // CRITICAL FIX: Update both shopifyRegistration AND main form fields
    // This ensures the main form context has the user data for submission
    updateFormData({ 
      shopifyRegistration: dataToSave,
      // Update main form fields so they're available during submission
      email: registrationData.email,
      firstName: registrationData.firstName, 
      lastName: registrationData.lastName,
      phone: registrationData.phone
      // Note: isShopifyCustomer will be set after successful Shopify creation in submit-form API
    })
  }, [registrationData, updateFormData])

  // Check form validity whenever registration data changes
  useEffect(() => {
    checkFormValidity()
  }, [registrationData, kvkVerified, viesVerified])

  const checkFormValidity = () => {
    // Required fields
    const hasEmail = !!registrationData.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(registrationData.email)
    const hasPassword = !!registrationData.password && registrationData.password.length >= 5
    const hasPasswordMatch = registrationData.password === registrationData.passwordConfirm
    const hasFirstName = !!registrationData.firstName.trim()
    const hasLastName = !!registrationData.lastName.trim()
    const hasPhone = !!registrationData.phone.trim()
    const hasCompany = !!registrationData.company.trim()
    const hasAddress = !!registrationData.address1.trim()
    const hasZip = !!registrationData.zip.trim()
    const hasCity = !!registrationData.city.trim()
    
    // Tax field validation based on country
    let hasTaxField = false
    if (registrationData.country === 'NL') {
      hasTaxField = !!registrationData.kvknummertekst && /^\d{8}$/.test(registrationData.kvknummertekst) && kvkVerified
    } else if (isEUCountry(registrationData.country)) {
      // For EU countries (excluding NL), require VIES verification unless tax exempt
      if (!registrationData.tax_exempt) {
        hasTaxField = !!registrationData.tax_id.trim() && viesVerified
      } else {
        hasTaxField = true
      }
    } else {
      // For non-EU countries, just require VAT number or tax exemption
      hasTaxField = !!registrationData.tax_id.trim() || registrationData.tax_exempt
    }
    
    const isValid = hasEmail && hasPassword && hasPasswordMatch && hasFirstName && hasLastName && hasPhone &&
                   hasCompany && hasAddress && hasZip && hasCity && hasTaxField
    
    setIsFormValid(isValid)
  }

  const handleFieldChange = (field: keyof RegistrationData, value: string | boolean) => {
    setRegistrationData(prev => {
      let updated = { ...prev, [field]: value }
      
      // Handle smart phone number formatting for all countries
      if (field === 'phone' && typeof value === 'string') {
        const prefix = getPhonePrefixForCountry(prev.country)
        if (prefix) {
          // Use smart formatter that handles leading zero removal
          const formattedPhone = formatPhoneWithPrefix(value, prefix)
          updated = { ...updated, phone: formattedPhone }
        } else {
          updated = { ...updated, phone: value }
        }
      }
      
      // Clear the opposite tax field when country changes
      if (field === 'country') {
        if (value === 'NL') {
          updated.tax_id = ''
          updated.tax_exempt = false // Reset tax exemption for NL
          setShowCompanyCard(false)
          setFoundCompany(null)
          setKvkVerified(false)
          setViesVerified(false)
          setViesLookupError(null)
          
          // Update phone prefix when switching to Netherlands
          const nlPrefix = getPhonePrefixForCountry('NL')
          if (nlPrefix && updated.phone) {
            updated.phone = formatPhoneWithPrefix(updated.phone, nlPrefix)
          }
        } else {
          updated.kvknummertekst = ''
          setKvkVerified(false)
          setShowCompanyCard(false)
          setFoundCompany(null)
          setViesVerified(false)
          setKvkLookupError(null)
          
          // Update phone prefix for other countries
          const countryPrefix = getPhonePrefixForCountry(value as string)
          if (countryPrefix && updated.phone) {
            updated.phone = formatPhoneWithPrefix(updated.phone, countryPrefix)
          }
        }
      }
      
      // Reset verification when KVK number changes
      if (field === 'kvknummertekst') {
        setShowCompanyCard(false)
        setKvkLookupError(null)
        setKvkVerified(false)
      }
      
      // Reset VIES verification when VAT number changes
      if (field === 'tax_id') {
        setShowCompanyCard(false)
        setViesLookupError(null)
        setViesVerified(false)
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
      case 'passwordConfirm':
        if (!registrationData.passwordConfirm) {
          error = 'Bevestig je wachtwoord'
        } else if (registrationData.password !== registrationData.passwordConfirm) {
          error = 'Wachtwoorden komen niet overeen'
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
      case 'phone':
        if (!registrationData.phone.trim()) {
          error = 'Telefoonnummer is verplicht'
        } else if (!/^[\+\d\s\-\(\)]{10,}$/.test(registrationData.phone.trim())) {
          error = 'Voer een geldig telefoonnummer in'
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
          } else if (!kvkVerified) {
            error = 'KVK-nummer moet gecontroleerd worden'
          }
        }
        break
      case 'tax_id':
        if (registrationData.country !== 'NL' && !registrationData.tax_exempt) {
          if (!registrationData.tax_id.trim()) {
            error = 'BTW-nummer is verplicht'
          } else if (isEUCountry(registrationData.country) && !viesVerified) {
            error = 'BTW-nummer moet gecontroleerd worden'
          }
        }
        break
    }

    setErrors(prev => ({ ...prev, [field]: error }))
    return !error
  }

  const validateAllFields = (): boolean => {
    const fields: (keyof RegistrationData)[] = [
      'email', 'password', 'passwordConfirm', 'firstName', 'lastName', 'phone',
      'company', 'address1', 'zip', 'city'
    ]
    
    // Add tax field based on country
    if (registrationData.country === 'NL') {
      fields.push('kvknummertekst')
    } else if (!registrationData.tax_exempt) {
      fields.push('tax_id')
    }
    
    let isValid = true
    
    fields.forEach(field => {
      if (!validateField(field)) {
        isValid = false
      }
      setTouched(prev => ({ ...prev, [field]: true }))
    })

    // Additional check for KVK verification
    if (registrationData.country === 'NL' && !kvkVerified) {
      isValid = false
      setErrors(prev => ({ ...prev, kvknummertekst: 'KVK-nummer moet gecontroleerd worden' }))
    }
    
    // Additional check for VIES verification (only for EU countries)
    if (isEUCountry(registrationData.country) && !registrationData.tax_exempt && !viesVerified) {
      isValid = false
      setErrors(prev => ({ ...prev, tax_id: 'BTW-nummer moet gecontroleerd worden' }))
    }

    return isValid
  }

  const handleNext = () => {
    if (validateAllFields()) {
      onNext()
    }
  }

  const lookupKvkNumber = async () => {
    if (!/^\d{8}$/.test(registrationData.kvknummertekst)) return

    setIsLookingUpKvk(true)
    setKvkLookupError(null)
    setShowCompanyCard(false)

    try {
      const response = await fetch('/api/kvk-lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kvkNumber: registrationData.kvknummertekst })
      })

      const data = await response.json()

      if (data.success && data.company) {
        setFoundCompany(data.company)
        setShowCompanyCard(true)
        setKvkVerified(true)
        
        // Auto-fill address fields
        setRegistrationData(prev => ({
          ...prev,
          company: data.company.name,
          address1: data.company.address,
          zip: data.company.postalCode,
          city: data.company.city
        }))
        
        // Clear errors for auto-filled fields
        setErrors(prev => ({
          ...prev,
          company: undefined,
          address1: undefined,
          zip: undefined,
          city: undefined,
          kvknummertekst: undefined
        }))
        
        // Mark fields as touched
        setTouched(prev => ({
          ...prev,
          company: true,
          address1: true,
          zip: true,
          city: true
        }))
      } else {
        setKvkLookupError(data.error || 'Geen bedrijf gevonden met dit KVK-nummer')
        setKvkVerified(false)
      }
    } catch (error) {
      console.error('[KVK Lookup] Error:', error)
      setKvkLookupError('Er ging iets mis bij het opzoeken')
      setKvkVerified(false)
    } finally {
      setIsLookingUpKvk(false)
    }
  }

  const lookupViesNumber = async () => {
    if (!registrationData.tax_id.trim() || registrationData.country === 'NL') return

    setIsLookingUpVies(true)
    setViesLookupError(null)
    setShowCompanyCard(false)

    try {
      const response = await fetch('/api/vies-lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          vatNumber: registrationData.tax_id,
          countryCode: registrationData.country 
        })
      })

      const data = await response.json()

      if (data.success && data.company) {
        setFoundCompany(data.company)
        setShowCompanyCard(true)
        setViesVerified(true)
        
        // Auto-fill address fields
        setRegistrationData(prev => ({
          ...prev,
          company: data.company.name,
          address1: data.company.address,
          zip: data.company.postalCode,
          city: data.company.city
        }))
        
        // Clear errors for auto-filled fields
        setErrors(prev => ({
          ...prev,
          company: undefined,
          address1: undefined,
          zip: undefined,
          city: undefined,
          tax_id: undefined
        }))
        
        // Mark fields as touched
        setTouched(prev => ({
          ...prev,
          company: true,
          address1: true,
          zip: true,
          city: true
        }))
      } else {
        setViesLookupError(data.error || 'Geen bedrijf gevonden met dit BTW-nummer')
        setViesVerified(false)
      }
    } catch (error) {
      console.error('[VIES Lookup] Error:', error)
      setViesLookupError('Er ging iets mis bij het opzoeken')
      setViesVerified(false)
    } finally {
      setIsLookingUpVies(false)
    }
  }

  const countries = [
    { code: 'NL', name: 'Nederland' },
    { code: 'BE', name: 'België' },
    { code: 'DE', name: 'Duitsland' },
    { code: 'FR', name: 'Frankrijk' },
    { code: 'AT', name: 'Oostenrijk' },
    { code: 'ES', name: 'Spanje' },
    { code: 'IT', name: 'Italië' },
    { code: 'PL', name: 'Polen' },
    { code: 'GB', name: 'Verenigd Koninkrijk' },
    { code: 'US', name: 'Verenigde Staten' },
  ]
  
  // EU countries that require VIES validation (excluding NL which uses KVK)
  const EU_COUNTRIES = ['AT', 'BE', 'BG', 'CY', 'CZ', 'DE', 'DK', 'EE', 'EL', 'ES', 'FI', 'FR', 'GR', 'HR', 'HU', 'IE', 'IT', 'LT', 'LU', 'LV', 'MT', 'PL', 'PT', 'RO', 'SE', 'SI', 'SK']
  
  const isEUCountry = (countryCode: string) => EU_COUNTRIES.includes(countryCode)

  const FieldError = ({ field }: { field: keyof RegistrationData }) => {
    if (!errors[field] || !touched[field]) return null
    return (
      <div className="flex items-center gap-1.5 mt-1.5 text-red-600">
        <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
        <span className="text-xs sm:text-sm">{errors[field]}</span>
      </div>
    )
  }

  // Check if address fields should be disabled
  const isAddressDisabled = (registrationData.country === 'NL' && !kvkVerified) || 
                           (isEUCountry(registrationData.country) && !registrationData.tax_exempt && !viesVerified)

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

            {/* Password Fields - Grid on desktop, stack on mobile */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Bevestig wachtwoord *
                </label>
                <input
                  type="password"
                  value={registrationData.passwordConfirm}
                  onChange={(e) => handleFieldChange('passwordConfirm', e.target.value)}
                  onBlur={() => handleFieldBlur('passwordConfirm')}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 ${
                    errors.passwordConfirm && touched.passwordConfirm ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Herhaal wachtwoord"
                />
                <FieldError field="passwordConfirm" />
              </div>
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

        {/* Business/Tax Information Section - MOVED ABOVE ADDRESS */}
        <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-6 mb-4">
          <div className="flex items-center gap-2 mb-4">
            <Building className="w-5 h-5 text-gray-700" />
            <h3 className="text-base sm:text-lg font-semibold text-gray-900">Bedrijfsgegevens</h3>
          </div>
          
          <div className="space-y-4">
            {/* Country Selection */}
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
                <p className="text-xs text-gray-500 mt-1 mb-2">
                  Nederlandse Kamer van Koophandel nummer (8 cijfers)
                </p>
                
                {/* KVK Lookup Button - Full width and below input */}
                <button
                  type="button"
                  onClick={lookupKvkNumber}
                  disabled={!/^\d{8}$/.test(registrationData.kvknummertekst) || isLookingUpKvk || kvkVerified}
                  className={`w-full px-4 py-3 rounded-lg font-medium flex items-center justify-center gap-2 transition-colors ${
                    kvkVerified
                      ? 'bg-green-600 text-white cursor-default'
                      : /^\d{8}$/.test(registrationData.kvknummertekst) && !isLookingUpKvk
                      ? 'bg-gray-900 text-white hover:bg-gray-800'
                      : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  {isLookingUpKvk ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Controleren...
                    </>
                  ) : kvkVerified ? (
                    <>
                      <CheckCircle className="w-4 h-4" />
                      Gecontroleerd
                    </>
                  ) : (
                    <>
                      <Search className="w-4 h-4" />
                      Controleren
                    </>
                  )}
                </button>
                
                <FieldError field="kvknummertekst" />

                {/* KVK Lookup Error */}
                {kvkLookupError && (
                  <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                    {kvkLookupError}
                  </div>
                )}

                {/* Success message when verified */}
                {kvkVerified && foundCompany && (
                  <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-700">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4" />
                      <span className="font-medium">Bedrijf gevonden: {foundCompany.name}</span>
                    </div>
                  </div>
                )}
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
                    disabled={registrationData.tax_exempt}
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 ${
                      errors.tax_id && touched.tax_id ? 'border-red-500' : 'border-gray-300'
                    } ${registrationData.tax_exempt ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                    placeholder={registrationData.country === 'BE' ? 'BE0123456789' : registrationData.country === 'DE' ? 'DE123456789' : registrationData.country === 'FR' ? 'FR12345678901' : 'BTW-nummer'}
                  />
                  <p className="text-xs text-gray-500 mt-1 mb-2">
                    BTW-nummer voor {countries.find(c => c.code === registrationData.country)?.name || 'uw land'}
                  </p>
                  
                  {/* VIES Lookup Button - Full width and below input (only for EU countries) */}
                  {!registrationData.tax_exempt && isEUCountry(registrationData.country) && (
                    <button
                      type="button"
                      onClick={lookupViesNumber}
                      disabled={!registrationData.tax_id.trim() || isLookingUpVies || viesVerified}
                      className={`w-full px-4 py-3 rounded-lg font-medium flex items-center justify-center gap-2 transition-colors ${
                        viesVerified
                          ? 'bg-green-600 text-white cursor-default'
                          : registrationData.tax_id.trim() && !isLookingUpVies
                          ? 'bg-gray-900 text-white hover:bg-gray-800'
                          : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                      }`}
                    >
                      {isLookingUpVies ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Controleren...
                        </>
                      ) : viesVerified ? (
                        <>
                          <CheckCircle className="w-4 h-4" />
                          Gecontroleerd
                        </>
                      ) : (
                        <>
                          <Search className="w-4 h-4" />
                          Controleren
                        </>
                      )}
                    </button>
                  )}
                  
                  <FieldError field="tax_id" />

                  {/* VIES Lookup Error */}
                  {viesLookupError && (
                    <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                      {viesLookupError}
                    </div>
                  )}

                  {/* Success message when verified */}
                  {viesVerified && foundCompany && (
                    <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-700">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4" />
                        <span className="font-medium">Bedrijf gevonden: {foundCompany.name}</span>
                      </div>
                    </div>
                  )}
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
                            <li>Ik begrijp en accepteer dat ik door deze keuze verantwoordelijk wordt voor het afdragen van BTW in mijn eigen land, in overeenstemming met de lokale wetgeving.</li>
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

        {/* Address Information Section - MOVED BELOW BUSINESS */}
        <div className={`bg-white rounded-lg border border-gray-200 p-4 sm:p-6 mb-4 ${isAddressDisabled ? 'opacity-60' : ''}`}>
          <div className="flex items-center gap-2 mb-4">
            <MapPin className="w-5 h-5 text-gray-700" />
            <h3 className="text-base sm:text-lg font-semibold text-gray-900">Adresgegevens</h3>
            {isAddressDisabled && (
              <span className="text-xs text-gray-500 ml-auto">
                {registrationData.country === 'NL' 
                  ? 'Controleer eerst het KVK-nummer'
                  : isEUCountry(registrationData.country) 
                    ? 'Controleer eerst het BTW-nummer'
                    : 'Vul eerst de vereiste velden in'}
              </span>
            )}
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
                disabled={isAddressDisabled}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 ${
                  errors.company && touched.company ? 'border-red-500' : 'border-gray-300'
                } ${isAddressDisabled ? 'bg-gray-100 cursor-not-allowed' : ''}`}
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
                disabled={isAddressDisabled}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 ${
                  errors.address1 && touched.address1 ? 'border-red-500' : 'border-gray-300'
                } ${isAddressDisabled ? 'bg-gray-100 cursor-not-allowed' : ''}`}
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
                  disabled={isAddressDisabled}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 ${
                    errors.zip && touched.zip ? 'border-red-500' : 'border-gray-300'
                  } ${isAddressDisabled ? 'bg-gray-100 cursor-not-allowed' : ''}`}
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
                  disabled={isAddressDisabled}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 ${
                    errors.city && touched.city ? 'border-red-500' : 'border-gray-300'
                  } ${isAddressDisabled ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                  placeholder="Amsterdam"
                />
                <FieldError field="city" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Telefoonnummer *
              </label>
              <input
                type="tel"
                value={registrationData.phone}
                onChange={(e) => handleFieldChange('phone', e.target.value)}
                onBlur={() => handleFieldBlur('phone')}
                disabled={isAddressDisabled}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 ${
                  errors.phone && touched.phone ? 'border-red-500' : 'border-gray-300'
                } ${isAddressDisabled ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                placeholder="+31 6 12345678"
              />
              <FieldError field="phone" />
            </div>
          </div>
        </div>

        {/* Marketing Preferences - Redesigned */}
        <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-lg p-4 sm:p-6 mb-6 text-white">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0 mt-1">
              <div className={`relative w-5 h-5 rounded transition-all ${
                registrationData.acceptsMarketing ? 'bg-white' : 'bg-gray-600'
              }`}>
                <input
                  type="checkbox"
                  id="acceptsMarketing"
                  checked={registrationData.acceptsMarketing}
                  onChange={(e) => handleFieldChange('acceptsMarketing', e.target.checked)}
                  className="absolute w-full h-full opacity-0 cursor-pointer"
                />
                {registrationData.acceptsMarketing && (
                  <Check className="w-5 h-5 text-gray-900 p-0.5" />
                )}
              </div>
            </div>
            <div className="flex-1">
              <label htmlFor="acceptsMarketing" className="text-sm sm:text-base font-medium cursor-pointer block">
                Blijf op de hoogte van exclusieve aanbiedingen
              </label>
              <p className="text-xs sm:text-sm text-gray-300 mt-1">
                Ontvang als eerste toegang tot nieuwe producten, speciale kortingen en salon tips. U kunt zich op elk moment uitschrijven.
              </p>
            </div>
            <Mail className="w-6 h-6 text-gray-400 flex-shrink-0" />
          </div>
        </div>

        {/* Form validation message */}
        {!isFormValid && (
          <div className="mb-4 p-4 bg-amber-50 border border-amber-200 rounded-lg">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-amber-800">
                {registrationData.country === 'NL' && !kvkVerified && registrationData.kvknummertekst.length === 8 
                  ? 'KVK-nummer moet eerst gecontroleerd worden'
                  : 'Vul alle verplichte velden in om door te gaan'
                }
              </p>
            </div>
          </div>
        )}
      </section>
    </SlideContainer>
  )
}