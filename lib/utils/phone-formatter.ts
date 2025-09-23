/**
 * Smart phone number formatting utilities
 * Handles conversion between local and international formats for multiple countries
 */

export const COUNTRY_PHONE_CONFIG = [
  { 
    code: "+31", 
    country: "NL", 
    flag: "🇳🇱",
    name: "Nederland",
    removesLeadingZero: true,
    localPrefix: "0"
  },
  { 
    code: "+32", 
    country: "BE", 
    flag: "🇧🇪",
    name: "België",
    removesLeadingZero: true,
    localPrefix: "0"
  },
  { 
    code: "+49", 
    country: "DE", 
    flag: "🇩🇪",
    name: "Duitsland",
    removesLeadingZero: true,
    localPrefix: "0"
  },
  { 
    code: "+33", 
    country: "FR", 
    flag: "🇫🇷",
    name: "Frankrijk",
    removesLeadingZero: true,
    localPrefix: "0"
  },
  { 
    code: "+44", 
    country: "GB", 
    flag: "🇬🇧",
    name: "Verenigd Koninkrijk",
    removesLeadingZero: true,
    localPrefix: "0"
  },
  { 
    code: "+1", 
    country: "US", 
    flag: "🇺🇸",
    name: "Verenigde Staten",
    removesLeadingZero: false, // US doesn't use leading 0
    localPrefix: ""
  },
  { 
    code: "+34", 
    country: "ES", 
    flag: "🇪🇸",
    name: "Spanje",
    removesLeadingZero: false, // Spain doesn't drop leading digits
    localPrefix: ""
  },
  { 
    code: "+39", 
    country: "IT", 
    flag: "🇮🇹",
    name: "Italië",
    removesLeadingZero: true,
    localPrefix: "0"
  },
] as const

/**
 * Format a phone number with the correct international prefix
 * Handles the removal of leading zeros for countries that require it
 * 
 * @param phoneNumber - The phone number to format (e.g., "0628885511" or "628885511")
 * @param countryCode - The international prefix (e.g., "+31")
 * @returns Formatted phone number (e.g., "+31 628885511")
 */
export function formatPhoneWithPrefix(phoneNumber: string, countryCode: string): string {
  if (!phoneNumber || !countryCode) return phoneNumber

  // Find the country configuration
  const countryConfig = COUNTRY_PHONE_CONFIG.find(c => c.code === countryCode)
  if (!countryConfig) return phoneNumber

  // Clean the phone number (remove existing prefix if any)
  let cleanedNumber = phoneNumber.trim()
  
  // Remove any existing international prefix
  if (cleanedNumber.startsWith(countryCode)) {
    cleanedNumber = cleanedNumber.substring(countryCode.length).trim()
  }
  
  // Remove any + sign at the start
  if (cleanedNumber.startsWith('+')) {
    cleanedNumber = cleanedNumber.substring(1).trim()
  }

  // Handle leading zero removal for countries that require it
  if (countryConfig.removesLeadingZero && cleanedNumber.startsWith('0')) {
    cleanedNumber = cleanedNumber.substring(1)
  }

  // Return formatted number with prefix
  return `${countryCode} ${cleanedNumber}`.trim()
}

/**
 * Get country code from ISO country code
 * @param isoCountry - ISO country code (e.g., "NL", "BE")
 * @returns Phone prefix (e.g., "+31", "+32") or null if not found
 */
export function getPhonePrefixForCountry(isoCountry: string): string | null {
  const config = COUNTRY_PHONE_CONFIG.find(c => c.country === isoCountry)
  return config ? config.code : null
}

/**
 * Parse a phone number to extract prefix and number
 * @param fullPhoneNumber - Complete phone number (e.g., "+31 628885511")
 * @returns Object with prefix and number separated
 */
export function parsePhoneNumber(fullPhoneNumber: string): { prefix: string | null; number: string } {
  if (!fullPhoneNumber) return { prefix: null, number: '' }
  
  const trimmed = fullPhoneNumber.trim()
  
  // Check for known prefixes
  for (const config of COUNTRY_PHONE_CONFIG) {
    if (trimmed.startsWith(config.code)) {
      return {
        prefix: config.code,
        number: trimmed.substring(config.code.length).trim()
      }
    }
  }
  
  // No recognized prefix found
  return { prefix: null, number: trimmed }
}

/**
 * Validate if a phone number is in correct format
 * @param phoneNumber - Phone number to validate
 * @param countryCode - Country code for validation rules
 * @returns true if valid, false otherwise
 */
export function isValidPhoneNumber(phoneNumber: string, countryCode?: string): boolean {
  if (!phoneNumber) return false
  
  // Remove all non-digit characters for validation
  const digitsOnly = phoneNumber.replace(/\D/g, '')
  
  // Basic validation: at least 8 digits
  if (digitsOnly.length < 8) return false
  
  // Country-specific validation could be added here
  
  return true
}