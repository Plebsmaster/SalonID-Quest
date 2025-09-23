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

    console.log('[KVK API] Fetching basisprofielen for:', kvkNumber)

    const headers = {
      'apikey': KVK_API_KEY,
      'Accept': 'application/json',
      'User-Agent': 'SalonID-App/1.0'
    }

    let data: any = null

    try {
      // Try primary endpoint first (the working one from before)
      const primaryUrl = `${KVK_BASE_URL}/basisprofielen/${kvkNumber}`
      data = await fetchWithRetry(primaryUrl, headers)
      console.log('[KVK API] Successfully fetched from basisprofielen endpoint')
    } catch (primaryError: any) {
      console.log('[KVK API] Primary endpoint failed, trying search endpoint')
      
      try {
        // If primary endpoint fails, try search endpoint (also working before)
        const searchUrl = `${KVK_BASE_URL}/zoeken?kvkNummer=${kvkNumber}`
        const searchData = await fetchWithRetry(searchUrl, headers)
        
        // Extract first result from search
        if (searchData.resultaten && searchData.resultaten.length > 0) {
          data = searchData.resultaten[0]
          console.log('[KVK API] Successfully fetched from search endpoint')
        }
      } catch (searchError: any) {
        console.error('[KVK API] Both endpoints failed:', searchError.message)
        
        // Return appropriate error messages based on error type
        if (searchError.message.includes('timeout') || searchError.message.includes('ECONNRESET')) {
          return NextResponse.json(
            { success: false, error: 'Verbindingsprobleem met KVK API. Probeer het later opnieuw.' },
            { status: 503 }
          )
        } else if (searchError.message.includes('HTTP 401')) {
          return NextResponse.json(
            { success: false, error: 'KVK API authenticatie mislukt' },
            { status: 401 }
          )
        } else if (searchError.message.includes('HTTP 404')) {
          return NextResponse.json(
            { success: false, error: 'Geen bedrijf gevonden met dit KVK-nummer' },
            { status: 404 }
          )
        } else if (searchError.message.includes('HTTP 429')) {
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
    }

    if (!data) {
      return NextResponse.json(
        { success: false, error: 'Geen bedrijf gevonden met dit KVK-nummer' },
        { status: 404 }
      )
    }

    console.log('[KVK API] Raw response keys:', Object.keys(data))
    if (data.materieleRegistratie) {
      console.log('[KVK API] MaterialeRegistratie keys:', Object.keys(data.materieleRegistratie))
    }
    if (data._embedded) {
      console.log('[KVK API] _embedded keys:', Object.keys(data._embedded))
    }

    // Extract company data using correct response structure
    let companyData: KVKCompanyData

    // Handle different response structures
    if (data.kvkNummer) {
      // Primary endpoint response structure - check multiple possible address locations
      let address = ''
      let postalCode = ''
      let city = ''
      
      // Try to find address in different possible locations
      if (data.adressen && Array.isArray(data.adressen) && data.adressen.length > 0) {
        const addr = data.adressen[0]
        address = `${addr.straatnaam || ''} ${addr.huisnummer || ''}${addr.huisnummerToevoeging || ''}`.trim()
        postalCode = addr.postcode || ''
        city = addr.plaats || ''
        console.log('[KVK API] Address found in data.adressen:', { address, postalCode, city })
      } else if (data.materieleRegistratie?.adressen && Array.isArray(data.materieleRegistratie.adressen)) {
        const addr = data.materieleRegistratie.adressen[0]
        address = `${addr.straatnaam || ''} ${addr.huisnummer || ''}${addr.huisnummerToevoeging || ''}`.trim()
        postalCode = addr.postcode || ''
        city = addr.plaats || ''
        console.log('[KVK API] Address found in materieleRegistratie.adressen:', { address, postalCode, city })
      } else if (data.vestigingen && Array.isArray(data.vestigingen) && data.vestigingen.length > 0) {
        const vestiging = data.vestigingen[0]
        if (vestiging.adressen && vestiging.adressen.length > 0) {
          const addr = vestiging.adressen[0]
          address = `${addr.straatnaam || ''} ${addr.huisnummer || ''}${addr.huisnummerToevoeging || ''}`.trim()
          postalCode = addr.postcode || ''
          city = addr.plaats || ''
          console.log('[KVK API] Address found in vestigingen[0].adressen:', { address, postalCode, city })
        }
      } else if (data._embedded?.vestigingen && Array.isArray(data._embedded.vestigingen) && data._embedded.vestigingen.length > 0) {
        const vestiging = data._embedded.vestigingen[0]
        if (vestiging.adressen && Array.isArray(vestiging.adressen) && vestiging.adressen.length > 0) {
          const addr = vestiging.adressen[0]
          address = `${addr.straatnaam || ''} ${addr.huisnummer || ''}${addr.huisnummerToevoeging || ''}`.trim()
          postalCode = addr.postcode || ''
          city = addr.plaats || ''
          console.log('[KVK API] Address found in _embedded.vestigingen[0].adressen:', { address, postalCode, city })
        }
      } else if (data._embedded?.hoofdvestiging?.adressen && Array.isArray(data._embedded.hoofdvestiging.adressen)) {
        const addr = data._embedded.hoofdvestiging.adressen[0]
        address = `${addr.straatnaam || ''} ${addr.huisnummer || ''}${addr.huisnummerToevoeging || ''}`.trim()
        postalCode = addr.postcode || ''
        city = addr.plaats || ''
        console.log('[KVK API] Address found in _embedded.hoofdvestiging.adressen:', { address, postalCode, city })
      } else {
        console.log('[KVK API] No address data found in expected locations')
      }
      
      companyData = {
        kvkNumber: data.kvkNummer,
        name: data.naam || data.handelsnaam || '',
        address: address,
        postalCode: postalCode,
        city: city,
        country: 'Nederland'
      }
    } else if (data.vestigingsnummer) {
      // Search endpoint response structure
      companyData = {
        kvkNumber: data.kvkNummer || kvkNumber,
        name: data.handelsnaam || data.naam || '',
        address: `${data.straatnaam || ''} ${data.huisnummer || ''}`.trim(),
        postalCode: data.postcode || '',
        city: data.plaats || '',
        country: 'Nederland'
      }
    } else {
      // Fallback structure
      companyData = {
        kvkNumber: kvkNumber,
        name: data.naam || data.handelsnaam || '',
        address: data.adres || '',
        postalCode: data.postcode || '',
        city: data.plaats || data.woonplaats || '',
        country: 'Nederland'
      }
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