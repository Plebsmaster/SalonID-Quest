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
  private apiToken: string | undefined
  private customerFieldsApiUrl: string

  constructor() {
    this.apiToken = process.env.CUSTOMERFIELDS_API_TOKEN
    this.customerFieldsApiUrl = 'https://app.customerfields.com/api/v2'
  }

  async createCustomer(customerData: CustomerData): Promise<CustomerResponse> {
    try {
      // Validate API token exists
      if (!this.apiToken) {
        throw new Error('CustomerFields API token not configured')
      }

      // Create customer directly through CustomerFields
      // CustomerFields will handle creating the Shopify customer
      const response = await this.createViaCustomerFields(customerData)
      
      return response.customer
    } catch (error: any) {
      console.error('[v0] Error creating customer:', error.response?.data || error.message)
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
        password: data.password, // CustomerFields will pass this to Shopify
        verified_email: false,
        send_email_welcome: true,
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

    console.log('[v0] Creating customer via CustomerFields:', {
      email: customerFieldsData.customer.email,
      has_kvk: !!data.kvknummertekst,
      has_tax_id: !!data.tax_id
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
        body: JSON.stringify(customerFieldsData)
      }
    )

    const responseText = await response.text()
    
    if (!response.ok) {
      console.error('[v0] CustomerFields API error:', responseText)
      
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
      console.log('[v0] Customer created successfully:', responseData)
      return responseData
    } catch (parseError) {
      // If response is not JSON, return a structured response
      console.log('[v0] Non-JSON response from CustomerFields:', responseText)
      return {
        customer: {
          id: 0,
          email: data.email,
          first_name: data.firstName,
          last_name: data.lastName
        }
      }
    }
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
      errors.password = 'Wachtwoord moet minimaal 5 tekens bevatten'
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
        // Validation errors
        if (data.errors?.email?.includes('has already been taken')) {
          return new Error('Dit e-mailadres is al geregistreerd')
        }
        return new Error(data.message || 'Validatie mislukt')
      } else if (status === 401) {
        return new Error('Authenticatie mislukt. Controleer de API token.')
      } else if (status === 409) {
        return new Error('Een klant met dit e-mailadres bestaat al.')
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