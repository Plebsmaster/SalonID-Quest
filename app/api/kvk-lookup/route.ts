import { NextRequest, NextResponse } from 'next/server'
import https from 'https'

const KVK_API_KEY = process.env.KVK_API_KEY
const KVK_BASE_URL = 'https://api.kvk.nl/api/v1'

interface KVKCompanyData {
  kvkNumber: string
  name: string
  address: string
  postalCode: string
  city: string
  country: string
}

// Helper function to make HTTPS requests with better error handling
function makeHttpsRequest(url: string, headers: Record<string, string>): Promise<any> {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url)
    
    const options = {
      hostname: urlObj.hostname,
      port: 443,
      path: urlObj.pathname + urlObj.search,
      method: 'GET',
      headers: headers,
      timeout: 15000, // 15 second timeout
    }

    const req = https.request(options, (res) => {
      let data = ''
      
      res.on('data', (chunk) => {
        data += chunk
      })
      
      res.on('end', () => {
        if (res.statusCode === 200) {
          try {
            resolve(JSON.parse(data))
          } catch (e) {
            reject(new Error('Invalid JSON response'))
          }
        } else {
          reject(new Error(`HTTP ${res.statusCode}: ${data}`))
        }
      })
    })

    req.on('error', (err) => {
      reject(err)
    })

    req.on('timeout', () => {
      req.destroy()
      reject(new Error('Request timeout'))
    })

    req.setTimeout(15000)
    req.end()
  })
}

// Retry function with exponential backoff
async function fetchWithRetry(url: string, headers: Record<string, string>, maxRetries = 3): Promise<any> {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(`[KVK API] Attempt ${attempt}/${maxRetries} for ${url}`)
      return await makeHttpsRequest(url, headers)
    } catch (error) {
      console.log(`[KVK API] Attempt ${attempt} failed:`, error)
      
      if (attempt === maxRetries) {
        throw error
      }
      
      // Exponential backoff: wait 1s, 2s, 4s between retries
      const waitTime = Math.pow(2, attempt - 1) * 1000
      console.log(`[KVK API] Waiting ${waitTime}ms before retry...`)
      await new Promise(resolve => setTimeout(resolve, waitTime))
    }
  }
}

export async function POST(request: NextRequest) {
  try {
    const { kvkNumber } = await request.json()

    // Validate KVK number (must be exactly 8 digits)
    if (!kvkNumber || !/^\d{8}$/.test(kvkNumber)) {
      return NextResponse.json(
        { success: false, error: 'KVK-nummer moet exact 8 cijfers bevatten' },
        { status: 400 }
      )
    }

    if (!KVK_API_KEY) {
      console.error('[KVK API] API key not configured')
      return NextResponse.json(
        { success: false, error: 'KVK API niet geconfigureerd' },
        { status: 500 }
      )
    }

    console.log('[KVK API] Fetching basisprofiel for:', kvkNumber)

    const headers = {
      'apikey': KVK_API_KEY,
      'Accept': 'application/json',
      'User-Agent': 'SalonID-App/1.0'
    }

    let data: any = null

    try {
      // Try the correct basisprofiel endpoint with retry logic
      const url = `${KVK_BASE_URL}/basisprofiel/${kvkNumber}`
      data = await fetchWithRetry(url, headers)
      console.log('[KVK API] Successfully fetched data')
    } catch (error: any) {
      console.error('[KVK API] Network error:', error.message)
      
      // Return appropriate error messages based on error type
      if (error.message.includes('timeout') || error.message.includes('ECONNRESET')) {
        return NextResponse.json(
          { success: false, error: 'Verbindingsprobleem met KVK API. Probeer het later opnieuw.' },
          { status: 503 }
        )
      } else if (error.message.includes('HTTP 401')) {
        return NextResponse.json(
          { success: false, error: 'KVK API authenticatie mislukt' },
          { status: 401 }
        )
      } else if (error.message.includes('HTTP 404')) {
        return NextResponse.json(
          { success: false, error: 'Geen bedrijf gevonden met dit KVK-nummer' },
          { status: 404 }
        )
      } else if (error.message.includes('HTTP 429')) {
        return NextResponse.json(
          { success: false, error: 'Te veel verzoeken, probeer later opnieuw' },
          { status: 429 }
        )
      } else {
        return NextResponse.json(
          { success: false, error: 'Er ging iets mis bij het opzoeken van de KVK gegevens' },
          { status: 500 }
        )
      }
    }

    if (!data) {
      return NextResponse.json(
        { success: false, error: 'Geen bedrijf gevonden met dit KVK-nummer' },
        { status: 404 }
      )
    }

    console.log('[KVK API] Raw response received (first 500 chars):', JSON.stringify(data, null, 2).substring(0, 500))

    // Extract company data using correct response structure
    let companyData: KVKCompanyData

    // Extract company name
    const companyName = data.handelsnaam || data.statutaireNaam || data.eigenaar?.naam || ''
    
    // Extract address from materieleRegistratie.adressen array
    let address = ''
    let postalCode = ''
    let city = ''
    
    if (data.materieleRegistratie?.adressen && Array.isArray(data.materieleRegistratie.adressen)) {
      // Look for bezoekadres first, fallback to first address
      const bezoekAdres = data.materieleRegistratie.adressen.find((addr: any) => addr.type === 'bezoekadres')
      const addressData = bezoekAdres || data.materieleRegistratie.adressen[0]
      
      if (addressData) {
        // Build address string
        const straatnaam = addressData.straatnaam || ''
        const huisnummer = addressData.huisnummer || ''
        const huisnummerToevoeging = addressData.huisnummerToevoeging || ''
        
        address = `${straatnaam} ${huisnummer}${huisnummerToevoeging}`.trim()
        postalCode = addressData.postcode || ''
        city = addressData.plaats || ''
        
        console.log('[KVK API] Extracted address data:', { address, postalCode, city })
      }
    }
    
    // Fallback: try direct properties if materieleRegistratie structure doesn't exist
    if (!address && !postalCode && !city) {
      console.log('[KVK API] Using fallback address extraction')
      
      // Try alternative structure paths
      if (data.adressen && Array.isArray(data.adressen)) {
        const firstAddress = data.adressen[0]
        if (firstAddress) {
          const straatnaam = firstAddress.straatnaam || ''
          const huisnummer = firstAddress.huisnummer || ''
          const huisnummerToevoeging = firstAddress.huisnummerToevoeging || ''
          
          address = `${straatnaam} ${huisnummer}${huisnummerToevoeging}`.trim()
          postalCode = firstAddress.postcode || ''
          city = firstAddress.plaats || ''
        }
      } else {
        // Final fallback to direct properties
        address = data.adres || ''
        postalCode = data.postcode || ''
        city = data.plaats || data.woonplaats || ''
      }
    }

    companyData = {
      kvkNumber: kvkNumber,
      name: companyName,
      address: address,
      postalCode: postalCode,
      city: city,
      country: 'Nederland'
    }

    console.log('[KVK API] Successfully found company:', companyData.name)
    console.log('[KVK API] Complete company data:', companyData)

    return NextResponse.json({
      success: true,
      company: companyData
    })

  } catch (error) {
    console.error('[KVK API] Unexpected error:', error)
    return NextResponse.json(
      { success: false, error: 'Er is een onverwachte fout opgetreden bij het opzoeken' },
      { status: 500 }
    )
  }
}