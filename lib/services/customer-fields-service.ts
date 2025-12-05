interface CustomerData {
  email: string
  password: string
  firstName: string
  lastName: string
  company?: string
  address1?: string
  zip?: string
  city?: string
  country?: string
  kvknummertekst?: string
  tax_id?: string
  tax_exempt?: boolean
  acceptsMarketing?: boolean
}

interface ValidationResult {
  isValid: boolean
  errors: Record<string, string>
}

interface CustomerResponse {
  id: number
  email: string
  first_name: string
  last_name: string
  [key: string]: any
}

export class CustomerFieldsService {
  private apiToken: string
  private shopDomain: string
  private customerFieldsApiUrl: string

  constructor() {
    // Fail fast if required environment variables are missing
    const apiToken = process.env.CUSTOMERFIELDS_API_TOKEN
    const shopDomain = process.env.SHOPIFY_SHOP_DOMAIN
    
    if (!apiToken) {
      throw new Error('CUSTOMERFIELDS_API_TOKEN environment variable is required')
    }
    if (!shopDomain) {
      throw new Error('SHOPIFY_SHOP_DOMAIN environment variable is required')
    }
    
    this.apiToken = apiToken
    this.shopDomain = shopDomain
    this.customerFieldsApiUrl = 'https://app.customerfields.com/api/v2'
  }

  async createCustomer(customerData: CustomerData): Promise<CustomerResponse> {
    console.log('[v0] DEBUG: createCustomer called with data:', {
      email: customerData.email,
      hasFirstName: !!customerData.firstName,
      hasLastName: !!customerData.lastName,
      country: customerData.country,
      hasKvk: !!customerData.kvknummertekst,
      hasTaxId: !!customerData.tax_id
    })
    
    try {
      // Create customer directly through CustomerFields
      // CustomerFields will handle creating the Shopify customer
      const response = await this.createViaCustomerFields(customerData)
      
      console.log('[v0] DEBUG: Customer created successfully:', response.customer)
      return response.customer
    } catch (error: any) {
      console.error('[v0] DEBUG: Error creating customer:', error.response?.data || error.message)
      throw this.handleError(error)
    }
  }

  private async createViaCustomerFields(data: CustomerData): Promise<{ customer: CustomerResponse }> {
    // Build clean payload - only include fields that have values
    const customerPayload: any = {
      first_name: data.firstName,
      last_name: data.lastName,
      email: data.email.toLowerCase().trim(),
      password: data.password,
      tax_exempt: data.tax_exempt || false,
      accepts_marketing: data.acceptsMarketing || false,
      tags: ['registered-via-api', 'salon-id']
    }

    // Add custom fields based on country
    // These map to Shopify metafields: custom.kvk and custom.vat
    if (data.country === 'NL' && data.kvknummertekst) {
      customerPayload['custom.kvk'] = data.kvknummertekst
    } else if (data.country !== 'NL' && data.tax_id) {
      customerPayload['custom.vat'] = data.tax_id
    }

    // Add address if provided
    if (data.address1 || data.city || data.zip || data.company) {
      customerPayload.default_address = {
        first_name: data.firstName,
        last_name: data.lastName,
        company: data.company || '',
        address1: data.address1 || '',
        zip: data.zip || '',
        city: data.city || '',
        country: data.country || 'NL'
      }
    }

    const requestBody = { customer: customerPayload }

    console.log('[CustomerFields] Creating customer:', {
      email: customerPayload.email,
      country: data.country,
      hasKvk: !!customerPayload['custom.kvk'],
      hasVat: !!customerPayload['custom.vat']
    })

    const response = await fetch(
      `${this.customerFieldsApiUrl}/customers`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiToken}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(requestBody)
      }
    )

    const responseText = await response.text()
    
    if (!response.ok) {
      console.error('[CustomerFields] API error:', response.status, responseText)
      
      // Try to parse error response
      try {
        const errorData = JSON.parse(responseText)
        throw { 
          response: { 
            status: response.status, 
            data: errorData 
          } 
        }
      } catch (parseError) {
        throw new Error(`CustomerFields API error (${response.status}): ${responseText}`)
      }
    }

    const responseData = JSON.parse(responseText)
    return responseData
  }

  validateCustomerData(data: CustomerData): ValidationResult {
    const errors: Record<string, string> = {}

    if (!data.email) errors.email = 'E-mailadres is verplicht'
    if (!data.password) errors.password = 'Wachtwoord is verplicht'
    if (!data.firstName) errors.firstName = 'Voornaam is verplicht'
    if (!data.lastName) errors.lastName = 'Achternaam is verplicht'

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (data.email && !emailRegex.test(data.email)) {
      errors.email = 'Ongeldig e-mailadres formaat'
    }

    if (data.password && data.password.length < 5) {
      errors.password = 'Wachtwoord moet minimaal 5 tekens lang zijn'
    }

    if (data.country === 'NL' && data.kvknummertekst && !/^\d{8}$/.test(data.kvknummertekst)) {
      errors.kvknummertekst = 'KVK nummer moet uit 8 cijfers bestaan'
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    }
  }

  private handleError(error: any): Error {
    if (error.response) {
      const status = error.response.status
      const data = error.response.data
      
      if (status === 422) {
        // Validation errors - check for email already taken
        if (data.errors?.email) {
          const emailError = Array.isArray(data.errors.email) ? data.errors.email[0] : data.errors.email
          if (emailError.includes('has already been taken')) {
            // Return a user-friendly error
            return new Error('Dit e-mailadres is al geregistreerd. Log in met uw bestaande account of gebruik een ander e-mailadres.')
          }
        }
        return new Error(data.message || 'Validatie mislukt')
      } else if (status === 401) {
        return new Error('Authenticatie mislukt. Controleer de API token.')
      } else if (status === 403) {
        return new Error('Toegang geweigerd. Controleer uw API key en shop domain.')
      } else if (status === 409) {
        return new Error('Een klant met dit e-mailadres bestaat al.')
      } else if (status === 429) {
        return new Error('Te veel verzoeken. Probeer het later opnieuw.')
      } else {
        return new Error(data.message || `API fout: ${status}`)
      }
    }
    
    if (error instanceof Error) {
      return error
    }
    
    return new Error('Er is een onverwachte fout opgetreden')
  }
}