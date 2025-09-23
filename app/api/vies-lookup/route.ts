import { NextRequest, NextResponse } from 'next/server'

interface ViesApiResponse {
  uid?: string
  countryCode?: string
  vatNumber?: string
  valid?: boolean
  traderName?: string
  traderAddress?: string
  error?: {
    message?: string
  }
}

interface CompanyData {
  vatNumber: string
  name: string
  address: string
  postalCode: string
  city: string
  country: string
}

// Country names map
const countryNames: Record<string, string> = {
  'NL': 'Nederland',
  'BE': 'België',
  'DE': 'Duitsland',
  'FR': 'Frankrijk',
  'GB': 'Verenigd Koninkrijk',
  'US': 'Verenigde Staten',
  'AT': 'Oostenrijk',
  'BG': 'Bulgarije',
  'CY': 'Cyprus',
  'CZ': 'Tsjechië',
  'DK': 'Denemarken',
  'EE': 'Estland',
  'EL': 'Griekenland', // VIES uses EL for Greece
  'ES': 'Spanje',
  'FI': 'Finland',
  'GR': 'Griekenland', // Also keep GR for compatibility
  'HR': 'Kroatië',
  'HU': 'Hongarije',
  'IE': 'Ierland',
  'IT': 'Italië',
  'LT': 'Litouwen',
  'LU': 'Luxemburg',
  'LV': 'Letland',
  'MT': 'Malta',
  'PL': 'Polen',
  'PT': 'Portugal',
  'RO': 'Roemenië',
  'SE': 'Zweden',
  'SI': 'Slovenië',
  'SK': 'Slowakije'
}

// Parse address to extract components
function parseAddress(address: string): { street: string, postalCode: string, city: string } {
  if (!address) {
    return { street: '', postalCode: '', city: '' }
  }

  // Split by newline or comma
  const lines = address.split(/[\n,]/).map(line => line.trim()).filter(Boolean)
  
  let street = ''
  let postalCode = ''
  let city = ''
  
  if (lines.length >= 1) {
    // First line is usually the street
    street = lines[0]
  }
  
  if (lines.length >= 2) {
    // Second line often contains postal code and city
    const cityLine = lines[1]
    
    // Try to extract postal code (various formats: 1234, 1234 AB, 12345, etc)
    const postalMatch = cityLine.match(/^(\d{4,5}(?:\s+[A-Z]{2})?)\s+(.+)$/)
    if (postalMatch) {
      postalCode = postalMatch[1]
      city = postalMatch[2]
    } else {
      // If no clear postal code pattern, use the whole line as city
      city = cityLine
    }
  }
  
  // If there's a third line and we haven't found a city yet, it might be the country
  // We'll ignore country as it's passed separately
  
  return { street, postalCode, city }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { vatNumber, countryCode } = body

    if (!vatNumber || !countryCode) {
      return NextResponse.json(
        { success: false, error: 'BTW-nummer en landcode zijn verplicht' },
        { status: 400 }
      )
    }

    // Clean VAT number (remove spaces, dots, dashes)
    const cleanVat = vatNumber.replace(/[\s\.\-]/g, '').toUpperCase()
    
    // Remove country code prefix if already included
    const vatWithoutCountry = cleanVat.startsWith(countryCode) 
      ? cleanVat.substring(countryCode.length)
      : cleanVat

    console.log(`[VIES API] Looking up VAT: ${countryCode}${vatWithoutCountry}`)

    // Get credentials from environment
    const identifier = process.env.VIES_API_IDENTIFIER
    const key = process.env.VIES_API_KEY

    if (!identifier || !key) {
      console.error('[VIES API] Missing API credentials')
      return NextResponse.json(
        { success: false, error: 'VIES API configuratie ontbreekt' },
        { status: 500 }
      )
    }

    // Create Basic Auth header
    const auth = Buffer.from(`${identifier}:${key}`).toString('base64')

    // Call VIES API
    const apiUrl = `https://viesapi.eu/api/get/vies/euvat/${countryCode}${vatWithoutCountry}`
    console.log(`[VIES API] Calling: ${apiUrl}`)

    const response = await fetch(apiUrl, {
      method: 'GET',
      headers: {
        'Authorization': `Basic ${auth}`,
        'Accept': 'application/json'
      }
    })

    if (!response.ok) {
      console.error(`[VIES API] HTTP error: ${response.status}`)
      const errorText = await response.text()
      console.error(`[VIES API] Error response: ${errorText}`)
      
      if (response.status === 404) {
        return NextResponse.json(
          { success: false, error: 'BTW-nummer niet gevonden' },
          { status: 404 }
        )
      }
      
      return NextResponse.json(
        { success: false, error: 'Fout bij het opzoeken van BTW-nummer' },
        { status: response.status }
      )
    }

    const data = await response.json()
    console.log('[VIES API] Response:', JSON.stringify(data, null, 2))

    // Check if response contains vies data
    const viesData = data.vies || data
    
    // Check if VAT number is valid
    if (!viesData.valid) {
      return NextResponse.json(
        { success: false, error: 'Ongeldig BTW-nummer' },
        { status: 404 }
      )
    }

    // Parse the address
    const { street, postalCode, city } = parseAddress(viesData.traderAddress || '')

    // Format company data
    const companyData: CompanyData = {
      vatNumber: `${viesData.countryCode}${viesData.vatNumber}`,
      name: viesData.traderName || '',
      address: street,
      postalCode: postalCode,
      city: city,
      country: countryNames[viesData.countryCode || ''] || viesData.countryCode || ''
    }

    console.log('[VIES API] Parsed company data:', companyData)

    return NextResponse.json({
      success: true,
      company: companyData
    })

  } catch (error) {
    console.error('[VIES API] Unexpected error:', error)
    
    return NextResponse.json(
      { 
        success: false, 
        error: 'Er is een fout opgetreden bij het opzoeken van het BTW-nummer' 
      },
      { status: 500 }
    )
  }
}