interface CustomerData {
  email: string
  password: string
  firstName: string
  lastName: string
  phone?: string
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
  id: number | string
  shopify_id?: number
  email: string
  first_name: string
  last_name: string
  [key: string]: any
}

export class CustomerFieldsService {
  private apiToken: string
  private shopDomain: string
  private shopifyAccessToken: string
  private customerFieldsApiUrl: string

  constructor() {
    // Fail fast if required environment variables are missing
    const apiToken = process.env.CUSTOMERFIELDS_API_TOKEN
    const shopDomain = process.env.SHOPIFY_SHOP_DOMAIN
    const shopifyAccessToken = process.env.SHOPIFY_ACCESS_TOKEN
    
    if (!apiToken) {
      throw new Error('CUSTOMERFIELDS_API_TOKEN environment variable is required')
    }
    if (!shopDomain) {
      throw new Error('SHOPIFY_SHOP_DOMAIN environment variable is required')
    }
    if (!shopifyAccessToken) {
      throw new Error('SHOPIFY_ACCESS_TOKEN environment variable is required')
    }
    
    this.apiToken = apiToken
    this.shopDomain = shopDomain
    this.shopifyAccessToken = shopifyAccessToken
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
      // Step 1: Create customer through CustomerFields (creates Shopify customer)
      const response = await this.createViaCustomerFields(customerData)
      
      console.log('[v0] DEBUG: Customer created successfully:', response.customer)
      
      // Step 2: Set metafields via Shopify API (custom.kvk or custom.vat)
      // Note: Customer Fields returns both 'id' (their internal ID) and 'shopify_id' (the actual Shopify customer ID)
      // We need to use shopify_id for the Shopify GraphQL API
      const shopifyCustomerId = response.customer.shopify_id || response.customer.id
      console.log('[Shopify] Customer IDs - CustomerFields ID:', response.customer.id, ', Shopify ID:', response.customer.shopify_id)
      
      if (shopifyCustomerId) {
        await this.setCustomerMetafields(shopifyCustomerId, customerData)
      }
      
      return response.customer
    } catch (error: any) {
      console.error('[v0] DEBUG: Error creating customer:', error.response?.data || error.message)
      throw this.handleError(error)
    }
  }

  private async setCustomerMetafields(customerId: number | string, data: CustomerData): Promise<void> {
    const metafields: Array<{ namespace: string; key: string; value: string; type: string }> = []
    
    // Add KVK metafield for Dutch customers
    if (data.country === 'NL' && data.kvknummertekst) {
      metafields.push({
        namespace: 'custom',
        key: 'kvk',
        value: data.kvknummertekst,
        type: 'single_line_text_field'
      })
      console.log('[Shopify] Adding KVK metafield:', data.kvknummertekst)
    }
    
    // Add VAT metafield for non-Dutch customers
    if (data.country !== 'NL' && data.tax_id) {
      metafields.push({
        namespace: 'custom',
        key: 'vat',
        value: data.tax_id,
        type: 'single_line_text_field'
      })
      console.log('[Shopify] Adding VAT metafield:', data.tax_id)
    }
    
    if (metafields.length === 0) {
      console.log('[Shopify] No metafields to set')
      return
    }

    // Use Shopify GraphQL Admin API to set metafields
    const shopifyGraphQLUrl = `https://${this.shopDomain}/admin/api/2024-01/graphql.json`
    
    const mutation = `
      mutation metafieldsSet($metafields: [MetafieldsSetInput!]!) {
        metafieldsSet(metafields: $metafields) {
          metafields {
            id
            namespace
            key
            value
          }
          userErrors {
            field
            message
          }
        }
      }
    `
    
    const variables = {
      metafields: metafields.map(mf => ({
        namespace: mf.namespace,
        key: mf.key,
        value: mf.value,
        type: mf.type,
        ownerId: `gid://shopify/Customer/${customerId}`
      }))
    }

    console.log('[Shopify] Setting metafields for customer:', customerId, variables)

    try {
      const response = await fetch(shopifyGraphQLUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Shopify-Access-Token': this.shopifyAccessToken
        },
        body: JSON.stringify({ query: mutation, variables })
      })

      const result = await response.json()
      
      if (result.errors) {
        console.error('[Shopify] GraphQL errors:', result.errors)
        throw new Error(`Shopify API error: ${JSON.stringify(result.errors)}`)
      }
      
      if (result.data?.metafieldsSet?.userErrors?.length > 0) {
        console.error('[Shopify] User errors:', result.data.metafieldsSet.userErrors)
        throw new Error(`Metafield error: ${JSON.stringify(result.data.metafieldsSet.userErrors)}`)
      }
      
      console.log('[Shopify] Metafields set successfully:', result.data?.metafieldsSet?.metafields)
    } catch (error) {
      console.error('[Shopify] Failed to set metafields:', error)
      // Don't throw - customer was created, just metafields failed
      // Log the error but continue
    }
  }

  private async createViaCustomerFields(data: CustomerData): Promise<{ customer: CustomerResponse }> {
    // Build clean payload - only include fields that have values
    // Note: KVK and VAT are set via Shopify API after customer creation
    const customerPayload: any = {
      first_name: data.firstName,
      last_name: data.lastName,
      email: data.email.toLowerCase().trim(),
      password: data.password,
      phone: data.phone || '',
      tax_exempt: data.tax_exempt || false,
      accepts_marketing: data.acceptsMarketing || false,
      tags: ['registered-via-api', 'salon-id']
    }

    // Add KVK for Dutch customers or VAT for non-Dutch customers
    if (data.country === 'NL' && data.kvknummertekst) {
      customerPayload.kvk = data.kvknummertekst
    } else if (data.country !== 'NL' && data.tax_id) {
      customerPayload.vat = data.tax_id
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
      kvk: customerPayload.kvk || null,
      vat: customerPayload.vat || null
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