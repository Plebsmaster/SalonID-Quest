"use client"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { User, Phone, ChevronDown, ArrowRight, AlertCircle, CheckCircle, Mail } from "lucide-react"
import React, { useState, useEffect, useRef } from "react"
import { createPortal } from "react-dom"
import type { FormData } from "@/lib/form/schema"
import type { StepProps } from "@/lib/form/steps"
import { getTypographyClasses } from "@/lib/typography"
import { formatPhoneWithPrefix, COUNTRY_PHONE_CONFIG } from "@/lib/utils/phone-formatter"
import { isValidPhoneNumber as validatePhone, parsePhoneNumberFromString, CountryCode } from "libphonenumber-js"

interface ValidationErrors {
  firstName?: string
  lastName?: string
  phone?: string
}

interface ValidationState {
  firstName: "idle" | "valid" | "invalid"
  lastName: "idle" | "valid" | "invalid"
  phone: "idle" | "valid" | "invalid"
}

// Use countries from the phone formatter utility for consistency
const countries = COUNTRY_PHONE_CONFIG.map(config => ({
  code: config.code,
  flag: config.flag,
  name: config.name,
  short: config.country
}))

// Get country code from dial code using COUNTRY_PHONE_CONFIG
const getCountryFromDialCode = (dialCode: string): CountryCode => {
  const config = COUNTRY_PHONE_CONFIG.find(c => c.code === dialCode)
  return (config?.country || 'NL') as CountryCode
}

// Get specific error message using libphonenumber-js parsed result
const getPhoneErrorMessage = (dialCode: string, phoneNumber: string, countryCode: CountryCode): string => {
  const rawDigits = phoneNumber.replace(/\D/g, '')
  
  if (!rawDigits) {
    return 'Telefoonnummer is verplicht'
  }
  
  // Try to parse the number for more specific errors
  const fullNumber = dialCode + rawDigits
  const parsed = parsePhoneNumberFromString(fullNumber, countryCode)
  
  if (parsed) {
    if (!parsed.isPossible()) {
      const nationalDigits = parsed.nationalNumber?.length || rawDigits.length
      if (nationalDigits < 9) {
        return `Telefoonnummer is te kort (${nationalDigits} cijfers ingevoerd)`
      }
      if (nationalDigits > 12) {
        return `Telefoonnummer is te lang (${nationalDigits} cijfers ingevoerd)`
      }
    }
    if (!parsed.isValid()) {
      // Country-specific messages
      if (countryCode === 'NL') {
        return 'Voer een geldig Nederlands telefoonnummer in (bijv. 6 12345678)'
      }
      if (countryCode === 'BE') {
        return 'Voer een geldig Belgisch telefoonnummer in'
      }
      if (countryCode === 'DE') {
        return 'Voer een geldig Duits telefoonnummer in'
      }
    }
  }
  
  // Fallback messages based on digit count
  if (rawDigits.length < 7) {
    return `Telefoonnummer is te kort (minimaal 7 cijfers)`
  }
  if (rawDigits.length > 15) {
    return `Telefoonnummer is te lang (maximaal 15 cijfers)`
  }
  
  return 'Voer een geldig telefoonnummer in'
}

export function NamePhoneStep({ formData, updateFormData, onNext }: StepProps) {
  // Fade animation state
  const [fadeState, setFadeState] = React.useState<'visible' | 'fading-out' | 'fading-in'>('fading-in')

  const [countryCode, setCountryCode] = useState("+31")
  const [errors, setErrors] = useState<ValidationErrors>({})
  const [validationState, setValidationState] = useState<ValidationState>({
    firstName: "idle",
    lastName: "idle",
    phone: "idle",
  })
  const [touched, setTouched] = useState<Record<string, boolean>>({})
  const [showPhoneField, setShowPhoneField] = useState(false)
  const [isCountryDropdownOpen, setIsCountryDropdownOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0, width: 0 })

  // Play initial entrance animation once
  React.useEffect(() => {
    const id = requestAnimationFrame(() => {
      requestAnimationFrame(() => setFadeState('visible'))
    })
    return () => cancelAnimationFrame(id)
  }, [])

  // Auto-show phone field if names are complete
  useEffect(() => {
    if (formData.firstName && formData.firstName.trim().length >= 2 &&
        formData.lastName && formData.lastName.trim().length >= 2) {
      setShowPhoneField(true)
    }
  }, [formData.firstName, formData.lastName])

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node) &&
          buttonRef.current && !buttonRef.current.contains(event.target as Node)) {
        setIsCountryDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Update dropdown position when opened
  useEffect(() => {
    if (isCountryDropdownOpen && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect()
      setDropdownPosition({
        top: rect.bottom + window.scrollY + 8,
        left: rect.left + window.scrollX,
        width: rect.width
      })
    }
  }, [isCountryDropdownOpen])

  useEffect(() => {
    const validateField = (field: keyof FormData, value: string) => {
      const newErrors = { ...errors }
      const newValidationState = { ...validationState }

      switch (field) {
        case "firstName":
          if (!value.trim()) {
            newErrors.firstName = "Voornaam is verplicht"
            newValidationState.firstName = "invalid"
          } else if (value.trim().length < 2) {
            newErrors.firstName = "Voornaam moet minimaal 2 karakters bevatten"
            newValidationState.firstName = "invalid"
          } else {
            delete newErrors.firstName
            newValidationState.firstName = "valid"
          }
          break

        case "lastName":
          if (!value.trim()) {
            newErrors.lastName = "Achternaam is verplicht"
            newValidationState.lastName = "invalid"
          } else if (value.trim().length < 2) {
            newErrors.lastName = "Achternaam moet minimaal 2 karakters bevatten"
            newValidationState.lastName = "invalid"
          } else {
            delete newErrors.lastName
            newValidationState.lastName = "valid"
          }
          break

        case "phone":
          if (!value.trim()) {
            newErrors.phone = "Telefoonnummer is verplicht"
            newValidationState.phone = "invalid"
          } else {
            const country = getCountryFromDialCode(countryCode)
            
            try {
              // Value is stored as clean digits (no prefix)
              // Add country code for validation
              const digitsOnly = value.replace(/\D/g, '')
              const fullNumber = countryCode + digitsOnly
              const parsed = parsePhoneNumberFromString(fullNumber, country)
              
              if (parsed && parsed.isValid()) {
                delete newErrors.phone
                newValidationState.phone = "valid"
              } else {
                newErrors.phone = getPhoneErrorMessage(countryCode, value, country)
                newValidationState.phone = "invalid"
              }
            } catch {
              newErrors.phone = getPhoneErrorMessage(countryCode, value, country)
              newValidationState.phone = "invalid"
            }
          }
          break
      }

      setErrors(newErrors)
      setValidationState(newValidationState)
    }

    const timeouts: NodeJS.Timeout[] = []

    Object.entries(formData).forEach(([field, value]) => {
      if (touched[field] && typeof value === "string") {
        const timeout = setTimeout(() => {
          validateField(field as keyof FormData, value)
        }, 300)
        timeouts.push(timeout)
      }
    })

    return () => timeouts.forEach(clearTimeout)
  }, [formData, touched])

  const handleInputChange = (field: keyof FormData, value: string) => {
    let processedValue = value

    // For phone: extract only the national significant number
    // This prevents double-prefixing and handles various input formats
    if (field === 'phone') {
      const country = getCountryFromDialCode(countryCode)
      
      // Try to use libphonenumber to extract the national number
      // This handles all formats: +31, 0031, 31, 06, 6, etc.
      let digitsOnly = value.replace(/\D/g, '')
      
      // Try parsing with various formats to extract national number
      const tryFormats = [
        value, // Original with formatting
        '+' + digitsOnly, // Try as E.164
        countryCode + digitsOnly, // Try with selected country code
      ]
      
      for (const format of tryFormats) {
        try {
          const parsed = parsePhoneNumberFromString(format, country)
          if (parsed && parsed.nationalNumber) {
            // Successfully parsed - use the national number
            digitsOnly = parsed.nationalNumber
            break
          }
        } catch {
          // Continue to next format
        }
      }
      
      // Fallback: manual cleanup if parsing failed
      if (digitsOnly.length > 10) {
        const countryDigits = countryCode.replace(/\D/g, '')
        // Remove 00 + country code (e.g., 0031)
        if (digitsOnly.startsWith('00' + countryDigits)) {
          digitsOnly = digitsOnly.slice(2 + countryDigits.length)
        }
        // Remove country code without 00 (e.g., 31)
        else if (digitsOnly.startsWith(countryDigits)) {
          digitsOnly = digitsOnly.slice(countryDigits.length)
        }
      }
      
      // Remove trunk zero if present (e.g., 0612345678 -> 612345678)
      if (digitsOnly.startsWith('0') && digitsOnly.length >= 9 && (country === 'NL' || country === 'BE' || country === 'DE')) {
        digitsOnly = digitsOnly.slice(1)
      }
      
      processedValue = digitsOnly
    }

    updateFormData({ [field]: processedValue })
    setTouched({ ...touched, [field]: true })
  }

  const isFormValid = () => {
    const hasFirstName = formData.firstName && formData.firstName.trim().length >= 2
    const hasLastName = formData.lastName && formData.lastName.trim().length >= 2
    
    // Use libphonenumber-js for proper phone validation
    let hasValidPhone = false
    if (formData.phone) {
      const country = getCountryFromDialCode(countryCode)
      try {
        // Value is stored as clean digits (no prefix)
        // Add country code for validation
        const digitsOnly = formData.phone.replace(/\D/g, '')
        const fullNumber = countryCode + digitsOnly
        const parsed = parsePhoneNumberFromString(fullNumber, country)
        hasValidPhone = parsed ? parsed.isValid() : false
      } catch {
        hasValidPhone = false
      }
    }

    return hasFirstName && hasLastName && hasValidPhone
  }

  const getInputClassName = (field: keyof ValidationState, hasIcon: boolean = false) => {
    const baseClass = "w-full h-14 px-4 bg-white border rounded-xl transition-all duration-200 text-base"
    const paddingClass = hasIcon ? "pl-12" : ""
    const focusClass = "focus:outline-none focus:ring-2 focus:ring-offset-0"

    if (validationState[field] === "valid") {
      return `${baseClass} ${paddingClass} ${focusClass} border-green-400 focus:border-green-500 focus:ring-green-200/50 bg-green-50/30`
    } else if (validationState[field] === "invalid") {
      return `${baseClass} ${paddingClass} ${focusClass} border-red-400 focus:border-red-500 focus:ring-red-200/50 bg-red-50/30`
    } else {
      return `${baseClass} ${paddingClass} ${focusClass} border-gray-200 hover:border-gray-300 focus:border-black focus:ring-black/10`
    }
  }

  const getValidationIcon = (field: keyof ValidationState) => {
    if (validationState[field] === "valid") {
      return <CheckCircle className="w-5 h-5 text-green-500 animate-in fade-in zoom-in duration-200" />
    } else if (validationState[field] === "invalid") {
      return <AlertCircle className="w-5 h-5 text-red-500 animate-in fade-in zoom-in duration-200" />
    }
    return null
  }

  const handleNext = () => {
    if (isFormValid()) {
      // Store both the national number and the formatted E.164 version
      // This keeps the canonical form while providing the full number for OTP/display
      if (formData.phone && countryCode) {
        const digitsOnly = formData.phone.replace(/\D/g, '')
        const e164Phone = `${countryCode}${digitsOnly}` // E.164 format for backend/OTP
        updateFormData({ 
          phone: digitsOnly, // Keep canonical national number
          phoneE164: e164Phone // Add E.164 for OTP verification
        })
      }
      onNext()
    }
  }

  // Determine animation classes based on fade state
  const animationClasses = React.useMemo(() => {
    switch (fadeState) {
      case 'fading-out':
        return 'opacity-0 scale-98 blur-sm'
      case 'fading-in':
        return 'opacity-0 scale-102 blur-sm'
      case 'visible':
      default:
        return 'opacity-100 scale-100 blur-0'
    }
  }, [fadeState])

  return (
    <div className={`transition-all duration-700 ease-[cubic-bezier(0.4,0,0.2,1)] ${animationClasses}`}>
      <div className="min-h-[calc(100vh-12rem)] flex items-center justify-center py-8">
        <div className="space-y-6 w-full max-w-2xl mx-auto px-4 sm:px-6">
          {/* Floating email badge */}
          <div className="flex justify-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-full text-sm text-gray-700">
            <Mail className="w-4 h-4" />
            <span>{formData.email}</span>
          </div>
        </div>

        <div className="text-center mb-6">
          <h2 className={getTypographyClasses("title", { alignment: "center" })}>Vertel ons over jezelf</h2>
          <p className={`${getTypographyClasses("paragraph", { alignment: "center" })} max-w-xl mx-auto mt-2`}>
            Vul je gegevens in zodat we je account kunnen aanmaken
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sm:p-8 space-y-6 max-w-2xl mx-auto">
          {/* Name Fields Section */}
          <div className="space-y-2">
            <h3 className="text-sm font-medium text-gray-700 flex items-center gap-2">
              <User className="w-4 h-4" />
              Naam
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="relative">
                  <Input
                    type="text"
                    placeholder="Voornaam"
                    value={formData.firstName}
                    onChange={(e) => handleInputChange("firstName", e.target.value)}
                    onBlur={() => setTouched({ ...touched, firstName: true })}
                    className={getInputClassName("firstName")}
                    autoComplete="given-name"
                  />
                  <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                    {touched.firstName && getValidationIcon("firstName")}
                  </div>
                </div>
                {touched.firstName && errors.firstName && (
                  <p className="text-red-500 text-xs ml-1 animate-in fade-in slide-in-from-top-1 duration-200">
                    {errors.firstName}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <div className="relative">
                  <Input
                    type="text"
                    placeholder="Achternaam"
                    value={formData.lastName}
                    onChange={(e) => handleInputChange("lastName", e.target.value)}
                    onBlur={() => setTouched({ ...touched, lastName: true })}
                    className={getInputClassName("lastName")}
                    autoComplete="family-name"
                  />
                  <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                    {touched.lastName && getValidationIcon("lastName")}
                  </div>
                </div>
                {touched.lastName && errors.lastName && (
                  <p className="text-red-500 text-xs ml-1 animate-in fade-in slide-in-from-top-1 duration-200">
                    {errors.lastName}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Phone Field - Progressive Disclosure */}
          {showPhoneField && (
            <div className="space-y-2 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <h3 className="text-sm font-medium text-gray-700 flex items-center gap-2">
                <Phone className="w-4 h-4" />
                Telefoonnummer <span className="text-red-400">*</span>
              </h3>
              <div className="flex flex-col sm:flex-row gap-3">
                {/* Modern Country Selector */}
                <div className="relative">
                  <button
                    ref={buttonRef}
                    type="button"
                    onClick={() => setIsCountryDropdownOpen(!isCountryDropdownOpen)}
                    className={`w-full sm:w-auto h-14 px-4 bg-white border rounded-2xl hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-black/10 transition-all duration-200 flex items-center justify-between gap-2 min-w-[140px] ${
                      isCountryDropdownOpen ? 'border-black ring-2 ring-black/10' : 'border-gray-200'
                    }`}
                  >
                    <span className="flex items-center gap-2 text-base">
                      <span className="text-xl">{countries.find(c => c.code === countryCode)?.flag}</span>
                      <span className="font-medium">{countryCode}</span>
                    </span>
                    <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform duration-200 ${isCountryDropdownOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {/* Dropdown Portal */}
                  {isCountryDropdownOpen && typeof window !== 'undefined' && createPortal(
                    <div 
                      ref={dropdownRef}
                      className="fixed bg-white border border-gray-200 rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150"
                      style={{ 
                        top: `${dropdownPosition.top}px`,
                        left: `${dropdownPosition.left}px`,
                        width: '256px',
                        zIndex: 9999,
                        transformOrigin: 'top left'
                      }}
                    >
                      <div className="max-h-64 overflow-y-auto">
                        {countries.map((country) => (
                          <button
                            key={country.code}
                            type="button"
                            onClick={() => {
                              setCountryCode(country.code)
                              setIsCountryDropdownOpen(false)
                              // Reset phone field when switching countries
                              updateFormData({ phone: '' })
                            }}
                            className={`w-full px-4 py-3 flex items-center gap-3 hover:bg-gray-50 transition-colors text-left ${
                              countryCode === country.code ? 'bg-gray-100' : ''
                            }`}
                          >
                            <span className="text-xl">{country.flag}</span>
                            <span className="flex-1">
                              <span className="font-medium text-gray-900">{country.name}</span>
                              <span className="text-gray-500 ml-2 text-sm">{country.code}</span>
                            </span>
                            {countryCode === country.code && (
                              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>,
                    document.body
                  )}
                </div>

                {/* Phone Input */}
                <div className="flex-1 space-y-2">
                  <div className="relative">
                    <Input
                      type="tel"
                      inputMode="tel"
                      placeholder="6 12345678"
                      value={formData.phone}
                      onChange={(e) => handleInputChange("phone", e.target.value)}
                      onBlur={() => setTouched({ ...touched, phone: true })}
                      className={getInputClassName("phone")}
                      autoComplete="tel"
                    />
                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                      {touched.phone && formData.phone && getValidationIcon("phone")}
                    </div>
                  </div>
                  {touched.phone && errors.phone && (
                    <p className="text-red-500 text-xs ml-1 animate-in fade-in slide-in-from-top-1 duration-200">
                      {errors.phone}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Helper Text */}
          {!showPhoneField && (
            <div className="text-center py-4">
              <p className="text-sm text-gray-500">
                Vul eerst je naam in om door te gaan
              </p>
            </div>
          )}

          {/* Submit Button */}
          <div className="pt-4 relative z-10">
            <Button
              onClick={handleNext}
              disabled={!isFormValid()}
              className="w-full h-14 bg-gray-900 text-white hover:bg-gray-800 text-base font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 rounded-xl shadow-sm hover:shadow-md"
            >
              {isFormValid() ? (
                <span className="flex items-center justify-center gap-2">
                  Doorgaan
                  <ArrowRight className="w-5 h-5" />
                </span>
              ) : (
                <span>Vul alle verplichte velden in</span>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
    </div>
  )
}

export default NamePhoneStep