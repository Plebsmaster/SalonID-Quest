import { NextRequest, NextResponse } from 'next/server'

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

    const headers = {
      'apikey': KVK_API_KEY,
      'Accept': 'application/json'
    }

    // Try primary endpoint first
    let response = await fetch(`${KVK_BASE_URL}/basisprofielen/${kvkNumber}`, {
      method: 'GET',
      headers
    })

    let data: any = null

    if (response.ok) {
      data = await response.json()
    } else if (response.status === 404) {
      // If primary endpoint fails, try search endpoint
      console.log('[KVK API] Primary endpoint 404, trying search endpoint')
      
      response = await fetch(`${KVK_BASE_URL}/zoeken?kvkNummer=${kvkNumber}`, {
        method: 'GET',
        headers
      })

      if (response.ok) {
        const searchData = await response.json()
        // Extract first result from search
        if (searchData.resultaten && searchData.resultaten.length > 0) {
          data = searchData.resultaten[0]
        }
      }
    }

    // Handle error responses
    if (!response.ok) {
      if (response.status === 401) {
        console.error('[KVK API] Authentication failed')
        return NextResponse.json(
          { success: false, error: 'Authenticatie mislukt' },
          { status: 401 }
        )
      } else if (response.status === 429) {
        console.error('[KVK API] Rate limit exceeded')
        return NextResponse.json(
          { success: false, error: 'Te veel verzoeken, probeer later opnieuw' },
          { status: 429 }
        )
      } else if (response.status === 404) {
        return NextResponse.json(
          { success: false, error: 'Geen bedrijf gevonden met dit KVK-nummer' },
          { status: 404 }
        )
      }
      
      console.error('[KVK API] Unexpected error:', response.status)
      return NextResponse.json(
        { success: false, error: 'Er ging iets mis bij het opzoeken' },
        { status: response.status }
      )
    }

    if (!data) {
      return NextResponse.json(
        { success: false, error: 'Geen bedrijf gevonden met dit KVK-nummer' },
        { status: 404 }
      )
    }

    // Extract company data from response
    let companyData: KVKCompanyData

    // Handle different response structures
    if (data.kvkNummer) {
      // Primary endpoint response structure
      const address = data.adressen?.[0] || {}
      companyData = {
        kvkNumber: data.kvkNummer,
        name: data.naam || data.handelsnaam || '',
        address: `${address.straatnaam || ''} ${address.huisnummer || ''}${address.huisnummerToevoeging || ''}`.trim(),
        postalCode: address.postcode || '',
        city: address.plaats || '',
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

    return NextResponse.json({
      success: true,
      company: companyData
    })

  } catch (error) {
    console.error('[KVK API] Error:', error)
    return NextResponse.json(
      { success: false, error: 'Er is een fout opgetreden bij het opzoeken' },
      { status: 500 }
    )
  }
}