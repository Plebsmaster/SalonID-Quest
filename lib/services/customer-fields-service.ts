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
    // Build the complete customer payload
    const customerFieldsData = {
      customer: {
        // Basic Shopify fields
        first_name: data.firstName,
        last_name: data.lastName,
        email: data.email.toLowerCase().trim(),
        // Note: Password is handled separately by invitation email
        verified_email: false,
        send_email_invite: true, // Send invitation email for password setup
        tax_exempt: data.tax_exempt || false,
        accepts_marketing: data.acceptsMarketing || false,
        tags: 'registered-via-api,salon-id',
        
        // Address information
        default_address: {
          first_name: data.firstName,
          last_name: data.lastName,
          company: data.company || '',
          address1: data.address1 || '',
          zip: data.zip || '',
          city: data.city || '',
          country: data.country || 'NL'
        },
        
        // Custom fields - add to customer_fields namespace
        customer_fields: {
          ...(data.country === 'NL' && data.kvknummertekst 
            ? { kvknummertekst: data.kvknummertekst } 
            : {}),
          ...(data.country !== 'NL' && data.tax_id 
            ? { tax_id: data.tax_id } 
            : {})
        }
      }
    }

    console.log('[v0] DEBUG: CustomerFields API Request:', {
      url: `${this.customerFieldsApiUrl}/customers`,
      headers: {
        'X-Api-Key': this.apiToken ? `${this.apiToken.substring(0, 10)}...` : 'missing',
        'X-Shop-Domain': this.shopDomain
      },
      payload: {
        email: customerFieldsData.customer.email,
        first_name: customerFieldsData.customer.first_name,
        last_name: customerFieldsData.customer.last_name,
        has_kvk: !!data.kvknummertekst,
        kvk_value: data.kvknummertekst,
        has_tax_id: !!data.tax_id,
        tax_id_value: data.tax_id,
        country: data.country,
        custom_fields: customerFieldsData.customer.customer_fields
      }
    })

    const response = await fetch(
      `${this.customerFieldsApiUrl}/customers`,
      {
        method: 'POST',
        headers: {
          'X-Api-Key': this.apiToken, // CustomerFields v2 API key header
          'X-Shop-Domain': this.shopDomain, // CustomerFields v2 shop domain header
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(customerFieldsData)
      }
    )

    const responseText = await response.text()
    
    console.log('[v0] DEBUG: CustomerFields API Response:', {
      status: response.status,
      statusText: response.statusText,
      headers: Object.fromEntries(response.headers.entries()),
      bodyPreview: responseText.substring(0, 500)
    })
    
    if (!response.ok) {
      console.error('[v0] DEBUG: CustomerFields API error - Full response:', responseText)
      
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

    try {
      const responseData = JSON.parse(responseText)
      console.log('[v0] DEBUG: Customer created successfully - Full data:', responseData)
      
      // Ensure we have valid customer data
      if (!responseData.customer || !responseData.customer.id) {
        throw new Error('Invalid response from CustomerFields API - missing customer data')
      }
      
      return responseData
    } catch (parseError) {
      // If response is not JSON or missing data, throw error
      console.error('[v0] Failed to parse CustomerFields response:', responseText)
      throw new Error('Invalid response format from CustomerFields API')
    }
  }

  validateCustomerData(data: CustomerData): ValidationResult {
    const errors: Record<string, string> = {}

    if (!data.email) errors.email = 'E-mailadres is verplicht'
    // Password removed - users receive invitation email
    if (!data.firstName) errors.firstName = 'Voornaam is verplicht'
    if (!data.lastName) errors.lastName = 'Achternaam is verplicht'

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (data.email && !emailRegex.test(data.email)) {
      errors.email = 'Ongeldig e-mailadres formaat'
    }

    // Password validation removed - invitation system handles this

    if (data.country === 'NL' && data.kvknummertekst && !/^\d{8}$/.test(data.kvknummertekst)) {
      errors.kvknummertekst = 'KVK nummer moet uit 8 cijfers bestaan'
    }
    
    console.log('[v0] DEBUG: Validation complete:', {
      email: data.email,
      hasAllRequiredFields: Object.keys(errors).length === 0,
      errors: errors
    })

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
        // Validation errors
        if (data.errors?.email?.includes('has already been taken')) {
          return new Error('Dit e-mailadres is al geregistreerd')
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