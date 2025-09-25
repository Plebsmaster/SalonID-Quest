"use client"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Palette,
  ShoppingBag,
  ShoppingCart,
  CheckCircle2,
  CheckCircle,
  Clock,
  Package,
  AlertCircle,
  FileText,
  ArrowRight,
  LogOut,
  RefreshCw,
  Sparkles,
  Mail,
  Phone,
  Building,
  MapPin,
  CreditCard,
  User,
  Layers,
  Droplets,
  Type,
  Image as ImageIcon,
  Tag,
  Star,
  ChevronLeft,
  ChevronRight,
  Send,
  AlertTriangle,
} from "lucide-react"
import Link from "next/link"
import { cn } from "@/lib/utils"

interface ClientData {
  id: string
  email: string
  firstName: string
  lastName: string
  phone?: string
  shopify_customer_id?: string
  // Additional fields from Shopify
  company?: string
  address?: string
  city?: string
  zip?: string
  country?: string
  kvk_nummer?: string
  btw_nummer?: string
  accepts_marketing?: boolean
}

interface DesignResponse {
  id: string
  status: string
  created_at: string
  updated_at: string
  data: any
}

interface OrderStatus {
  hasValidOrder: boolean
  orderDetails?: {
    order_number: string
    created_at: string
    total_price: number
    currency?: string
    line_items?: any[]
  }
}

interface ShopifyAddress {
  address1?: string
  city?: string
  province?: string
  country?: string
  zip?: string
  company?: string
}

interface ShopifyCustomer {
  id: number
  email: string
  first_name?: string
  last_name?: string
  company?: string
  address1?: string
  city?: string
  zip?: string
  country?: string
  province?: string
  phone?: string
  tax_exempt?: boolean
  accepts_marketing?: boolean
  kvknummertekst?: string
  tax_id?: string
  default_address?: ShopifyAddress
  addresses?: ShopifyAddress[]
}

// Package options from Slide 56
const packages = [
  {
    id: 'PAKKET-BASIS',
    name: 'Basis Pakket',
    description: 'Perfect voor starters',
    features: ['3 producten', 'Standaard ontwerp', 'Basis ondersteuning'],
    price: '€199',
    popular: false
  },
  {
    id: 'PAKKET-PREMIUM',
    name: 'Premium Pakket',
    description: 'Meest gekozen',
    features: ['6 producten', 'Premium ontwerp', 'Volledige ondersteuning'],
    price: '€399',
    popular: true
  },
  {
    id: 'PAKKET-DELUXE',
    name: 'Deluxe Pakket',
    description: 'Voor professionals',
    features: ['Alle producten', 'Custom ontwerp', 'Priority support'],
    price: '€599',
    popular: false
  }
]

// Timeline steps from Slide 56
const timelineSteps = [
  {
    number: 1,
    icon: Clock,
    title: "2-3 werkdagen",
    description: "Je ontwerp wordt door onze designer klaargemaakt"
  },
  {
    number: 2,
    icon: Phone,
    title: "Contact",
    description: "We nemen contact op voor vragen of goedkeuring"
  },
  {
    number: 3,
    icon: Package,
    title: "Productie",
    description: "Na goedkeuring starten we met de productie"
  },
  {
    number: 4,
    icon: Send,
    title: "Verzending",
    description: "Je bestelling wordt zo snel mogelijk verzonden"
  }
]

export default function ClientDashboard() {
  const [clientData, setClientData] = useState<ClientData | null>(null)
  const [shopifyCustomer, setShopifyCustomer] = useState<ShopifyCustomer | null>(null)
  const [designResponse, setDesignResponse] = useState<DesignResponse | null>(null)
  const [orderStatus, setOrderStatus] = useState<OrderStatus | null>(null)
  const [loading, setLoading] = useState(true)
  const [checkingOrder, setCheckingOrder] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [showDebug, setShowDebug] = useState(false)

  // Development mode detection
  const isDev = process.env.NODE_ENV === 'development'

  // Fetch client data
  useEffect(() => {
    const fetchClientData = async () => {
      try {
        const response = await fetch("/api/client/me")
        if (response.ok) {
          const data = await response.json()
          setClientData(data.client)
          await fetchDesignResponse(data.client.id)
          await fetchShopifyCustomer(data.client.shopify_customer_id)
          checkOrderStatus()
        } else {
          window.location.href = "/"
        }
      } catch (error) {
        console.error("Failed to fetch client data:", error)
        window.location.href = "/"
      } finally {
        setLoading(false)
      }
    }

    fetchClientData()
  }, [])

  // Fetch Shopify customer details
  const fetchShopifyCustomer = async (shopifyCustomerId?: string) => {
    if (!shopifyCustomerId) return
    
    try {
      const response = await fetch(`/api/shopify/customer/${shopifyCustomerId}`)
      if (response.ok) {
        const data = await response.json()
        setShopifyCustomer(data)
        
        // Merge Shopify data into client data
        setClientData(prev => prev ? {
          ...prev,
          company: data.company || prev.company,
          address: data.address1 || prev.address,
          city: data.city || prev.city,
          zip: data.zip || prev.zip,
          country: data.country || prev.country,
          phone: data.phone || prev.phone,
          kvk_nummer: data.kvk_nummer || prev.kvk_nummer,
          btw_nummer: data.btw_nummer || prev.btw_nummer,
          accepts_marketing: data.accepts_marketing
        } : null)
      }
    } catch (err) {
      console.error("Failed to fetch Shopify customer:", err)
    }
  }

  // Fetch design response
  const fetchDesignResponse = async (clientId: string) => {
    try {
      const response = await fetch(`/api/design-response?clientId=${encodeURIComponent(clientId)}`)
      const result = await response.json()
      if (result.success && result.data) {
        setDesignResponse(result.data)
      }
    } catch (err) {
      console.error("Failed to fetch design response:", err)
    }
  }

  // Check order status (like Slide 56)
  const checkOrderStatus = async () => {
    setCheckingOrder(true)
    try {
      const response = await fetch('/api/check-order-status')
      const data = await response.json()
      setOrderStatus(data)
    } catch (error) {
      console.error('Error checking order status:', error)
      setOrderStatus({ hasValidOrder: false })
    } finally {
      setCheckingOrder(false)
    }
  }

  // Auto-rotate timeline steps
  useEffect(() => {
    if (isPaused || !orderStatus?.hasValidOrder) return

    const interval = setInterval(() => {
      setCurrentStep((prev) => (prev + 1) % timelineSteps.length)
    }, 3000)

    return () => clearInterval(interval)
  }, [isPaused, orderStatus?.hasValidOrder])

  const goToStep = (index: number) => {
    setCurrentStep(index)
    setIsPaused(true)
    setTimeout(() => setIsPaused(false), 5000)
  }

  const nextStep = () => {
    setCurrentStep((prev) => (prev + 1) % timelineSteps.length)
    setIsPaused(true)
    setTimeout(() => setIsPaused(false), 5000)
  }

  const prevStep = () => {
    setCurrentStep((prev) => (prev - 1 + timelineSteps.length) % timelineSteps.length)
    setIsPaused(true)
    setTimeout(() => setIsPaused(false), 5000)
  }

  const handleLogout = async () => {
    try {
      await fetch("/api/logout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      })
      window.location.href = "/"
    } catch (error) {
      window.location.href = "/"
    }
  }

  const handleStartNewDesign = async () => {
    if (!confirm("Weet je zeker dat je een nieuw ontwerp wilt starten? Dit overschrijft je huidige ontwerp.")) {
      return
    }
    
    try {
      document.cookie = "sid_client=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;"
      if (clientData) {
        await fetch("/api/clear-submissions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: clientData.email }),
        })
      }
      window.location.href = "/"
    } catch (err) {
      console.error("Error starting new design:", err)
    }
  }

  const handleSelectPackage = (packageId: string) => {
    window.location.href = `https://salonid.com/shop?package=${packageId}`
  }

  const handleCustomPackage = () => {
    window.location.href = 'https://salonid.com/shop'
  }

  // Fill test data function for development
  const fillTestData = async () => {
    if (!clientData) return
    
    const testData = {
      // Basic questionnaire data
      Template: "elegant-2",
      style: "elegant",
      styleVariant: "elegant-2",
      elegantStyle: "elegant-2",
      'Kleur/Zwart/Wit': 'kleur',
      color_mode: 'kleur',
      text_color: 'black',
      'Icoon ja/nee': 'ja',
      icoonJaNee: 'ja',
      Icoon: 'Hartje',
      iconChoice: 'Hartje',
      'Met/zonder claim': 'met',
      metZonderClaim: 'met',
      color_palette: '#8B5CF6',
      
      // Business information
      merknaam: 'Salon Beauty Pro',
      logoOfMerknaam: 'merknaam',
      verkoopland: 'NL',
      qrCode: 'ja',
      quote: 'Jouw schoonheid, onze passie',
      
      // Complete product names
      'Naam No Yellow Shampoo': 'Golden Glow Shampoo',
      'Naam No Yellow Conditioner': 'Golden Silk Conditioner',
      'Naam Repair Shampoo': 'Restore & Repair Shampoo',
      'Naam Repair Conditioner': 'Deep Repair Conditioner',
      'Naam Repair Mask': 'Intensive Repair Mask',
      'Naam Color Shampoo': 'Color Guard Shampoo',
      'Naam Color Conditioner': 'Color Lock Conditioner',
      'Naam Color Mask': 'Color Boost Mask',
      'Naam Curly Girl Shampoo': 'Curl Definition Shampoo',
      'Naam Curly Girl Conditioner': 'Curl Enhancing Conditioner',
      'Naam Curly Girl Mask': 'Curl Therapy Mask',
      'Naam Haarlak': 'Professional Hair Spray',
      'Naam Mousse': 'Volume Boost Mousse',
      'Naam Droogshampoo': 'Fresh Clean Dry Shampoo',
      'Naam Gel': 'Strong Hold Gel',
      'Naam Clay Paste': 'Matte Clay Paste',
      'Naam Fiber Paste': 'Texture Fiber Paste',
      'Naam Cream Paste': 'Smooth Cream Paste',
      'Naam Mannen Shampoo': 'Men\'s Power Shampoo',
      'Naam Haarserum': 'Shine & Protect Serum',

      // Ingredients
      ingredients: ['Arganolie', 'Keratine', 'Hyaluronzuur', 'Vitamine E', 'Panthenol'],
      
      // Marketing ingredients for each product
      marketingIngredientenNoYellowShampoo: 'Violet Pigments & Arganolie',
      marketingIngredientenNoYellowConditioner: 'Keratine & Vitamine E',
      marketingIngredientenRepairShampoo: 'Gehydrolyseerde Proteïnen',
      marketingIngredientenRepairConditioner: 'Ceramiden & Aminozuren',
      marketingIngredientenRepairMask: 'Intensieve Keratine Complex',
      marketingIngredientenColorShampoo: 'UV Filter & Antioxidanten',
      marketingIngredientenColorConditioner: 'Color Lock Technology',
      marketingIngredientenColorMask: 'Pigment Enhancing Formula',
      marketingIngredientenCurlyGirlShampoo: 'Hyaluronzuur & Aloë Vera',
      marketingIngredientenCurlyGirlConditioner: 'Vitamine E & Shea Butter',
      marketingIngredientenCurlyGirlMask: 'Curl Defining Complex',
      marketingIngredientenHaarlak: 'UV Filter & Flexibele Polymeren',
      marketingIngredientenMousse: 'Vitamine B5 & Volume Boost',
      marketingIngredientenDroogshampoo: 'Arganolie & Fresh Fragrance',
      marketingIngredientenGel: 'Strong Hold Polymers',
      marketingIngredientenClayPaste: 'Bentoniet Klei & Matte Finish',
      marketingIngredientenFiberPaste: 'Texturizing Fibers',
      marketingIngredientenMannenShampoo: 'Koffeine & Menthol',
      marketingIngredientenHaarserum: 'Arganolie & Vitamine Complex',

      // Claims for products
      standaardClaimNoYellowShampoo: 'Neutraliseert gele tinten effectief',
      standaardClaimNoYellowConditioner: 'Hydrateert en verzorgt geblondeerd haar',
      standaardClaimRepairShampoo: 'Herstelt beschadigd haar intensief',
      standaardClaimRepairConditioner: 'Versterkt en beschermt kwetsbaar haar',
      standaardClaimRepairMask: 'Regenereert ernstig beschadigd haar',
      standaardClaimColorShampoo: 'Beschermt en versterkt gekleurd haar',
      standaardClaimColorConditioner: 'Behoudt kleurintensiteit langer',
      standaardClaimColorMask: 'Vernieuwt en intensiveert kleur',
      standaardClaimCurlyGirlShampoo: 'Definieert krullen zonder uitdroging',
      standaardClaimCurlyGirlConditioner: 'Voegt elasticiteit en glans toe',
      standaardClaimCurlyGirlMask: 'Herstelt krulpatroon en vitaliteit',
      standaardClaimHaarlak: 'Langdurige fixatie met flexibiliteit',
      standaardClaimMousse: 'Volume zonder verzwaring',
      standaardClaimDroogShampoo: 'Verfrist en absorbeert overtollig vet',
      standaardClaimMannenShampoo: 'Stimuleert hoofdhuid en versterkt haar',
      standaardClaimHaarserum: 'Geeft glans en beschermt tegen hitte',

      // Process completion
      processCompleted: true,
      processCompletedAt: new Date().toISOString(),
      
      // Registration data
      firstName: 'Nino',
      lastName: 'Peters',
      email: clientData.email,
      phone: '+31612345678',
      
      // Company info
      company: 'Salon Beauty Pro BV',
      address1: 'Hoofdstraat 123',
      zip: '1234AB',
      city: 'Amsterdam',
      country: 'NL',
      kvknummertekst: '12345678',
      acceptsMarketing: true,
    }

    try {
      // Update design_responses via API
      const response = await fetch(`/api/design-response?clientId=${clientData.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: testData })
      })

      if (response.ok) {
        // Refresh the design response
        await fetchDesignResponse(clientData.id)
        // Also refresh order status
        checkOrderStatus()
        console.log('✅ Test data filled successfully!')
      } else {
        console.error('❌ Failed to fill test data')
      }
    } catch (error) {
      console.error('❌ Error filling test data:', error)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("nl-NL", {
      year: "numeric",
      month: "long", 
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  // Get design data with safe access
  const designData = designResponse?.data || {}
  
  // Extract all questionnaire choices
  const getStyleLabel = () => {
    const style = designData.Template || designData.style || designData.styleVariant
    if (!style) return "Niet geselecteerd"
    
    const styleMap: { [key: string]: string } = {
      "elegant": "Elegant",
      "modern": "Modern",
      "elegant-1": "Elegant - Variant 1",
      "elegant-2": "Elegant - Variant 2", 
      "elegant-3": "Elegant - Variant 3",
      "modern-1": "Modern - Variant 1",
      "modern-2": "Modern - Variant 2",
      "modern-3": "Modern - Variant 3",
    }
    return styleMap[style] || style
  }

  const getColorMode = () => {
    const mode = designData['Kleur/Zwart/Wit'] || designData.color_mode || designData.kleurZwartWit
    const modeMap: { [key: string]: string } = {
      "kleur": "Kleur",
      "zwart-wit": "Zwart-wit",
      "color": "Kleur",
      "black-white": "Zwart-wit",
    }
    return modeMap[mode] || mode || "Niet geselecteerd"
  }

  const hasIcon = () => {
    const iconChoice = designData['Icoon ja/nee'] || designData.icoonJaNee
    return iconChoice === "ja" || iconChoice === "yes"
  }

  const getIconName = () => {
    if (!hasIcon()) return null
    return designData.Icoon || designData.iconChoice || "Geen icoon geselecteerd"
  }

  const hasClaim = () => {
    const claimChoice = designData['Met/zonder claim'] || designData.metZonderClaim
    return claimChoice === "met" || claimChoice === "with"
  }

  // Get product info with name, ingredient, and claim
  const getProductInfo = () => {
    const products: Array<{key: string, name: string, ingredient: string, claim: string}> = []
    
    // Check if user selected "SalonID" for naming, ingredients, and claims
    const namingChoice = designData.productNamingChoice
    const ingredientChoice = designData.ingredientChoice
    const claimChoice = designData.claimChoice
    
    // Default SalonID product names
    const salonIDNames: Record<string, string> = {
      'No Yellow Shampoo': 'No Yellow Shampoo',
      'No Yellow Conditioner': 'No Yellow Conditioner',
      'Repair Shampoo': 'Repair Shampoo',
      'Repair Conditioner': 'Repair Conditioner',
      'Repair Mask': 'Repair Mask',
      'Color Shampoo': 'Color Shampoo',
      'Color Conditioner': 'Color Conditioner',
      'Color Mask': 'Color Mask',
      'Curly Girl Shampoo': 'Curly Girl Shampoo',
      'Curly Girl Conditioner': 'Curly Girl Conditioner',
      'Curly Girl Mask': 'Curly Girl Mask',
      'Haarlak': 'Strong Hairspray',
      'Mousse': 'Volume Mousse',
      'Droogshampoo': 'Dry Shampoo',
      'Gel': 'Volume Gel',
      'Clay Paste': 'Matte Texture Paste',
      'Fiber Paste': 'Shaping Fiber',
      'Mannen Shampoo': 'Strong Men Shampoo',
      'Haarserum': 'Keratin Haarserum'
    }
    
    // Default SalonID ingredients
    const salonIDIngredients: Record<string, string> = {
      'No Yellow Shampoo': 'Hyaluronzuur',
      'No Yellow Conditioner': 'Jojoba-olie',
      'Repair Shampoo': 'Gehydrolyseerd Tarweproteïne',
      'Repair Conditioner': 'Vitamine E',
      'Repair Mask': 'Vitamine B5',
      'Color Shampoo': 'Vitamine C',
      'Color Conditioner': 'Arganolie',
      'Color Mask': 'Vitamine E',
      'Curly Girl Shampoo': 'Hyaluronzuur',
      'Curly Girl Conditioner': 'Vitamine E',
      'Curly Girl Mask': 'Vitamine E',
      'Haarlak': 'UV Filter',
      'Mousse': 'Vitamine B5',
      'Droogshampoo': 'Arganolie',
      'Gel': 'Vitamine B5',
      'Clay Paste': 'Vitamine E',
      'Fiber Paste': 'Vitamine E',
      'Mannen Shampoo': 'Vitamine B5',
      'Haarserum': 'Vitamine B5'
    }
    
    // Default SalonID claims
    const salonIDClaims: Record<string, string> = {
      'No Yellow Shampoo': 'Reinigt, hydrateert en verheldert geblondeerd, blond en grijs haar',
      'No Yellow Conditioner': 'Hydrateert, herstelt en verheldert blond, grijs en geblondeerd haar',
      'Repair Shampoo': 'Verbetert de handelbaarheid en elasticiteit van het haar',
      'Repair Conditioner': 'Zorgt voor gezond en vitaal haar, ideaal voor dagelijks gebruik',
      'Repair Mask': 'Verbetert de haarstructuur en vitaliteit met intensieve voeding',
      'Color Shampoo': 'Reinigt het haar mild zonder de kleur uit te spoelen',
      'Color Conditioner': 'Verlengt de kleurintensiteit met elke behandeling',
      'Color Mask': 'Diepgaande behandeling voor intensief kleurbehoud',
      'Curly Girl Shampoo': 'Beschermt tegen vocht voor pluisvrije krullen',
      'Curly Girl Conditioner': 'Sluit vocht in voor langdurig gehydrateerde krullen',
      'Curly Girl Mask': 'Intensieve vochtbehandeling voor droge, krullende haren',
      'Haarlak': 'Droogt snel voor een onmiddellijke sterke fixatie',
      'Mousse': 'Luchtige, gewichtloze formule die volume geeft zonder het haar te verzwaren',
      'Droogshampoo': 'Zorgt direct voor een fris gevoel en geeft het haar extra volume en textuur',
      'Gel': 'Geeft stevige hold met een natuurlijke glans',
      'Clay Paste': 'Matte finish met flexibele textuur',
      'Fiber Paste': 'Flexibele hold met hermodelleerbaarheid',
      'Mannen Shampoo': 'Stimuleert een gezonde haargroei door een schone hoofdhuid',
      'Haarserum': 'Beschermt tegen hitte tot 230°C bij styling'
    }
    
    const productFields = [
      { key: 'No Yellow Shampoo', nameKey: 'Naam No Yellow Shampoo', ingredientKey: 'Marketing ingredienten No Yellow Shampoo', claimKey: 'Standaard Claim No Yellow Shampoo' },
      { key: 'No Yellow Conditioner', nameKey: 'Naam No Yellow Conditioner', ingredientKey: 'Marketing ingredienten No Yellow Conditioner', claimKey: 'Standaard Claim No Yellow Conditioner' },
      { key: 'Repair Shampoo', nameKey: 'Naam Repair Shampoo', ingredientKey: 'Marketing ingredienten Repair Shampoo', claimKey: 'Standaard Claim Repair Shampoo' },
      { key: 'Repair Conditioner', nameKey: 'Naam Repair Conditioner', ingredientKey: 'Marketing ingredienten Repair Conditioner', claimKey: 'Standaard Claim Repair Conditioner' },
      { key: 'Repair Mask', nameKey: 'Naam Repair Mask', ingredientKey: 'Marketing ingredienten Repair Mask', claimKey: 'Standaard Claim Repair Mask' },
      { key: 'Color Shampoo', nameKey: 'Naam Color Shampoo', ingredientKey: 'Marketing ingredienten Color Shampoo', claimKey: 'Standaard Claim Color Shampoo' },
      { key: 'Color Conditioner', nameKey: 'Naam Color Conditioner', ingredientKey: 'Marketing ingredienten Color Conditioner', claimKey: 'Standaard Claim Color Conditioner' },
      { key: 'Color Mask', nameKey: 'Naam Color Mask', ingredientKey: 'Marketing ingredienten Color Mask', claimKey: 'Standaard Claim Color Mask' },
      { key: 'Curly Girl Shampoo', nameKey: 'Naam Curly Girl Shampoo', ingredientKey: 'Marketing ingredienten Curly Girl Shampoo', claimKey: 'Standaard Claim Curly Girl Shampoo' },
      { key: 'Curly Girl Conditioner', nameKey: 'Naam Curly Girl Conditioner', ingredientKey: 'Marketing ingredienten Curly Girl Conditioner', claimKey: 'Standaard Claim Curly Girl Conditioner' },
      { key: 'Curly Girl Mask', nameKey: 'Naam Curly Girl Mask', ingredientKey: 'Marketing ingredienten Curly Girl Mask', claimKey: 'Standaard Claim Curly Girl Mask' },
      { key: 'Haarlak', nameKey: 'Naam Haarlak', ingredientKey: 'Marketing ingredienten Haarlak', claimKey: 'Standaard Claim Haarlak' },
      { key: 'Mousse', nameKey: 'Naam Mousse', ingredientKey: 'Marketing ingredienten Mousse', claimKey: 'Standaard Claim Mousse' },
      { key: 'Droogshampoo', nameKey: 'Naam Droogshampoo', ingredientKey: 'Marketing ingredienten Droogshampoo', claimKey: 'Standaard Claim Droog Shampoo' },
      { key: 'Gel', nameKey: 'Naam Gel', ingredientKey: 'Marketing ingredienten Gel', claimKey: 'Standaard Claim Gel' },
      { key: 'Clay Paste', nameKey: 'Naam Clay Paste', ingredientKey: 'Marketing ingredienten Clay Paste', claimKey: 'Standaard Claim Clay Paste' },
      { key: 'Fiber Paste', nameKey: 'Naam Fiber Paste', ingredientKey: 'Marketing ingredienten Fiber Paste', claimKey: 'Standaard Claim Fiber Paste' },
      { key: 'Mannen Shampoo', nameKey: 'Naam Mannen Shampoo', ingredientKey: 'Marketing ingredienten Mannen Shampoo', claimKey: 'Standaard Claim Mannen Shampoo' },
      { key: 'Haarserum', nameKey: 'Naam Haarserum', ingredientKey: 'Marketing ingredienten Haarserum', claimKey: 'Standaard Claim Haarserum' },
      { key: 'Cream Paste', nameKey: 'Naam Cream Paste', ingredientKey: 'Marketing ingredienten Cream Paste', claimKey: 'Standaard Claim Cream Paste' },
    ]
    
    productFields.forEach(({ key, nameKey, ingredientKey, claimKey }) => {
      // Get product name - use SalonID default if namingChoice is 'salonid'
      let name = designData[nameKey]
      if (namingChoice === 'salonid' || !name || !name.trim()) {
        name = salonIDNames[key] || key
      }
      
      // Get ingredient - use SalonID default if ingredientChoice is 'salonid'
      let ingredient = designData[ingredientKey]
      if (ingredientChoice === 'salonid' || !ingredient) {
        ingredient = salonIDIngredients[key] || ''
      }
      
      // Get claim - use SalonID default if claimChoice is 'salonid'
      let claim = designData[claimKey] || ''
      if (claimChoice === 'salonid' || !claim) {
        claim = salonIDClaims[key] || ''
      }
      // Remove quotes if they're in the claim string
      claim = claim.replace(/^["']|["']$/g, '')
      
      // Only add products that have a name
      if (name && name.trim()) {
        products.push({
          key,
          name,
          ingredient: ingredient || '',
          claim: claim || ''
        })
      }
    })
    
    // Custom sorting function using PRODUCT_ORDER from ProductNamingStep
    const sortProducts = (products: Array<{key: string, name: string, ingredient: string, claim: string}>) => {
      // Create index mapping for fast lookup with normalized keys (reuse same logic as color sorting)
      const orderIndex: Record<string, number> = {}
      PRODUCT_ORDER.forEach((key, index) => {
        const normalizedKey = normalizeProductName(key)
        orderIndex[normalizedKey] = index
      })
      
      return products.sort((a, b) => {
        const normalizedA = normalizeProductName(a.name)
        const normalizedB = normalizeProductName(b.name)
        
        const indexA = orderIndex[normalizedA] ?? 999
        const indexB = orderIndex[normalizedB] ?? 999
        
        if (indexA !== indexB) {
          return indexA - indexB
        }
        
        // Fallback to alphabetical for unknown products
        return a.name.localeCompare(b.name)
      })
    }
    
    return sortProducts(products)
  }

  const getSalesCountry = () => {
    const country = designData.Verkoopland || designData.verkoopland
    const countryMap: { [key: string]: string } = {
      "NL": "Nederland",
      "BE": "België", 
      "DE": "Duitsland",
      "FR": "Frankrijk",
    }
    return countryMap[country] || country || "Nederland"
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="h-12 w-12 animate-spin text-gray-900 mx-auto mb-4" />
          <p className="text-gray-600">Je dashboard wordt geladen...</p>
        </div>
      </div>
    )
  }

  if (!clientData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">Sessie verlopen</p>
          <Link href="/">
            <Button className="bg-gray-900 text-white hover:bg-gray-800">
              Terug naar Home
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  // Function to get hex color from Pantone code using Slide8's color mapping
  const getPantoneHexColor = (pantoneCode: string): string => {
    // Pantone color mappings from Slide8 (comprehensive color database)
    const pantoneToHex: Record<string, string> = {
      // White text palettes (dark backgrounds)
      "PANTONE 316 C": "#00B2A0", "PANTONE 303 C": "#00BCE3", "PANTONE 188 C": "#7C2935", "PANTONE 187 C": "#AC2B37",
      "PANTONE 2695 C": "#502C82", "PANTONE 2685 C": "#3D1E76", "PANTONE 476 C": "#5D4E47", "PANTONE 7589 C": "#8B4F39",
      "PANTONE 282 C": "#041E42", "PANTONE 288 C": "#002F6C", "PANTONE 440 C": "#44693D", "PANTONE 431 C": "#5B626B",
      "PANTONE 432 C": "#333F48", "PANTONE 3292 C": "#00C7CE", "PANTONE 3282 C": "#008C95", "PANTONE 235 C": "#8B1E56",
      "PANTONE 234 C": "#A41A67", "PANTONE 2607 C": "#8031A6", "PANTONE 2597 C": "#5E0F8D", "PANTONE 174 C": "#9C4124",
      "PANTONE 173 C": "#D7572B", "PANTONE 3015 C": "#004C97", "PANTONE 3005 C": "#0072CE", "PANTONE 296 C": "#051536",
      "PANTONE 448 C": "#4A412A", "PANTONE 7764 C": "#94843B", "PANTONE 7623 C": "#A9431E", "PANTONE 7595 C": "#94401A",
      "PANTONE 5115 C": "#602144", "PANTONE 5125 C": "#754C77", "PANTONE 4975 C": "#441E19", "PANTONE 1817 C": "#5C2C22",
      "PANTONE 357 C": "#215732", "PANTONE 349 C": "#00685B", "PANTONE 5467 C": "#19475F", "PANTONE 5477 C": "#3D5E5C",
      "PANTONE 209 C": "#77253C", "PANTONE 208 C": "#8C2345", "PANTONE 2767 C": "#13294B", "PANTONE 534 C": "#253C5C",
      "PANTONE Warm Gray 11 C": "#6E4F3E", "PANTONE Warm Gray 10 C": "#796258", "PANTONE Black 6 C": "#101820",
      "PANTONE Cool Gray 11 C": "#53565A",
      // Black text palettes (light backgrounds)
      "PANTONE 3375 C": "#8EE5BD", "PANTONE 9443 C": "#F0F8F4", "PANTONE 692 C": "#E7BAC7", "PANTONE 9260 C": "#FAE2EC",
      "PANTONE 652 C": "#DCE5F4", "PANTONE 651 C": "#E7E9F3", "PANTONE 7502 C": "#EED9B6", "PANTONE 9163 C": "#FFF8DC",
      "PANTONE 5513 C": "#C8E9E9", "PANTONE 5523 C": "#B5D6E1", "PANTONE Cool Gray 5 C": "#B1B3B3", "PANTONE Cool Gray 3 C": "#C8C9C7",
      "PANTONE 7527 C": "#D6CFC7", "PANTONE 375 C": "#86DC3D", "PANTONE 373 C": "#CEEA82", "PANTONE 219 C": "#D73786",
      "PANTONE 218 C": "#DD81AF", "PANTONE 2655 C": "#A982D8", "PANTONE 2582 C": "#AA4FBE", "PANTONE 137 C": "#FDB71F",
      "PANTONE 1205 C": "#FDE79E", "PANTONE 306 C": "#00BFDF", "PANTONE 3105 C": "#62D5CC", "PANTONE 291 C": "#9FC9EB",
      "PANTONE 1777 C": "#FC6F84", "PANTONE 108 C": "#FEDB00", "PANTONE 5773 C": "#9FB9AD", "PANTONE 5793 C": "#C7D6C1",
      "PANTONE 7514 C": "#F7AA7D", "PANTONE 7506 C": "#FDCEB9", "PANTONE 245 C": "#C987B5", "PANTONE 243 C": "#E3BBD4",
      "PANTONE 157 C": "#EBA344", "PANTONE 155 C": "#F5D7A5", "PANTONE 5855 C": "#D5C4A1", "PANTONE 5875 C": "#CEB888",
      "PANTONE 9161 C": "#F5EDE0", "PANTONE 9160 C": "#FAF4E8", "PANTONE 488 C": "#ECBBB3", "PANTONE 9282 C": "#F7DBD7",
      "PANTONE Warm Gray 3 C": "#CAC0B6", "PANTONE Warm Gray 1 C": "#DFD9D2", "PANTONE 9020 C": "#F9EFE2",
      "PANTONE 9060 C": "#FBF7F0", "PANTONE 7535 C": "#D1C8BB", "White**": "#FFFFFF"
    }
    
    return pantoneToHex[pantoneCode] || "#e5e7eb" // Default gray if not found
  }

  // === QUESTIONNAIRE SEQUENCE RESTORATION ===
  // Restore the exact ordering from Slide8 questionnaire
  
  // Palette data from Slide8 (whiteTextPalettes and blackTextPalettes)
  const whiteTextPalettes = {
    "elevated-classics": {
      name: "Signature Intense",
      colors: [
        { code: "PANTONE 316 C", name: "Rich Teal", hex: "#00B2A0" },
        { code: "PANTONE 303 C", name: "Lighter Teal", hex: "#00BCE3" },
        { code: "PANTONE 188 C", name: "Classic Red", hex: "#7C2935" },
        { code: "PANTONE 187 C", name: "Bright Red", hex: "#AC2B37" },
        { code: "PANTONE 2695 C", name: "Deep Violet", hex: "#502C82" },
        { code: "PANTONE 2685 C", name: "Violet", hex: "#3D1E76" },
        { code: "PANTONE 476 C", name: "Copper Brown", hex: "#5D4E47" },
        { code: "PANTONE 7589 C", name: "Bronze", hex: "#8B4F39" },
        { code: "PANTONE 282 C", name: "Classic Navy", hex: "#041E42" },
        { code: "PANTONE 288 C", name: "Royal Blue", hex: "#002F6C" },
        { code: "PANTONE 440 C", name: "Steel Green", hex: "#44693D" },
        { code: "PANTONE 431 C", name: "Slate Gray", hex: "#5B626B" },
        { code: "PANTONE 432 C", name: "Charcoal", hex: "#333F48" }
      ]
    },
    "vibrant-bold": {
      name: "Dynamic Deep",
      colors: [
        { code: "PANTONE 3292 C", name: "Deep Aqua", hex: "#00C7CE" },
        { code: "PANTONE 3282 C", name: "Aqua", hex: "#008C95" },
        { code: "PANTONE 235 C", name: "Deep Berry", hex: "#8B1E56" },
        { code: "PANTONE 234 C", name: "Berry", hex: "#A41A67" },
        { code: "PANTONE 2607 C", name: "Vibrant Purple", hex: "#8031A6" },
        { code: "PANTONE 2597 C", name: "Bright Purple", hex: "#5E0F8D" },
        { code: "PANTONE 174 C", name: "Vibrant Orange", hex: "#9C4124" },
        { code: "PANTONE 173 C", name: "Orange", hex: "#D7572B" },
        { code: "PANTONE 3015 C", name: "Ocean Blue", hex: "#004C97" },
        { code: "PANTONE 3005 C", name: "Bright Blue", hex: "#0072CE" },
        { code: "PANTONE 296 C", name: "Deep Navy", hex: "#051536" },
        { code: "PANTONE 187 C", name: "Bright Red", hex: "#AC2B37" }
      ]
    },
    "organic-warm": {
      name: "Earthen Rich",
      colors: [
        { code: "PANTONE 448 C", name: "Dark Olive", hex: "#4A412A" },
        { code: "PANTONE 7764 C", name: "Olive", hex: "#94843B" },
        { code: "PANTONE 7623 C", name: "Terracotta", hex: "#A9431E" },
        { code: "PANTONE 7595 C", name: "Spice", hex: "#94401A" },
        { code: "PANTONE 5115 C", name: "Aubergine", hex: "#602144" },
        { code: "PANTONE 5125 C", name: "Plum", hex: "#754C77" },
        { code: "PANTONE 4975 C", name: "Dark Chocolate", hex: "#441E19" },
        { code: "PANTONE 1817 C", name: "Sienna", hex: "#5C2C22" },
        { code: "PANTONE 357 C", name: "Forest Green", hex: "#215732" },
        { code: "PANTONE 349 C", name: "Pine Green", hex: "#00685B" },
        { code: "PANTONE 5467 C", name: "Midnight Blue", hex: "#19475F" },
        { code: "PANTONE 5477 C", name: "Teal Gray", hex: "#3D5E5C" }
      ]
    },
    "modern-luxury": {
      name: "Prestige Dark",
      colors: [
        { code: "PANTONE 209 C", name: "Wine Red", hex: "#77253C" },
        { code: "PANTONE 208 C", name: "Crimson", hex: "#8C2345" },
        { code: "PANTONE 2767 C", name: "Midnight Blue", hex: "#13294B" },
        { code: "PANTONE 534 C", name: "Navy Blue", hex: "#253C5C" },
        { code: "PANTONE Warm Gray 11 C", name: "Dark Taupe", hex: "#6E4F3E" },
        { code: "PANTONE Warm Gray 10 C", name: "Rich Brown", hex: "#796258" },
        { code: "PANTONE Black 6 C", name: "Jet Black", hex: "#101820" },
        { code: "PANTONE Cool Gray 11 C", name: "Charcoal", hex: "#53565A" }
      ]
    }
  }
  
  const blackTextPalettes = {
    "elevated-classics": {
      name: "Classic Light",
      colors: [
        { code: "PANTONE 3375 C", name: "Aqua Mint", hex: "#8EE5BD" },
        { code: "PANTONE 9443 C", name: "Pale Mint", hex: "#F0F8F4" },
        { code: "PANTONE 692 C", name: "Soft Pink", hex: "#E7BAC7" },
        { code: "PANTONE 9260 C", name: "Pale Pink", hex: "#FAE2EC" },
        { code: "PANTONE 652 C", name: "Cool Lilac", hex: "#DCE5F4" },
        { code: "PANTONE 651 C", name: "Pale Lilac", hex: "#E7E9F3" },
        { code: "PANTONE 7502 C", name: "Warm Sand", hex: "#EED9B6" },
        { code: "PANTONE 9163 C", name: "Ivory", hex: "#FFF8DC" },
        { code: "PANTONE 5513 C", name: "Sky Blue", hex: "#C8E9E9" },
        { code: "PANTONE 5523 C", name: "Pale Blue", hex: "#B5D6E1" },
        { code: "PANTONE Cool Gray 5 C", name: "Classic Gray", hex: "#B1B3B3" },
        { code: "PANTONE Cool Gray 3 C", name: "Light Gray", hex: "#C8C9C7" },
        { code: "PANTONE 7527 C", name: "Clean Stone", hex: "#D6CFC7" }
      ]
    },
    "vibrant-bold": {
      name: "Vibrant Pop",
      colors: [
        { code: "PANTONE 375 C", name: "Lime Green", hex: "#86DC3D" },
        { code: "PANTONE 373 C", name: "Pale Lime", hex: "#CEEA82" },
        { code: "PANTONE 219 C", name: "Hot Pink", hex: "#D73786" },
        { code: "PANTONE 218 C", name: "Bright Pink", hex: "#DD81AF" },
        { code: "PANTONE 2655 C", name: "Bright Lavender", hex: "#A982D8" },
        { code: "PANTONE 2582 C", name: "Lavender", hex: "#AA4FBE" },
        { code: "PANTONE 137 C", name: "Golden Yellow", hex: "#FDB71F" },
        { code: "PANTONE 1205 C", name: "Pale Yellow", hex: "#FDE79E" },
        { code: "PANTONE 306 C", name: "Vibrant Aqua", hex: "#00BFDF" },
        { code: "PANTONE 3105 C", name: "Light Aqua", hex: "#62D5CC" },
        { code: "PANTONE 291 C", name: "Ice Blue", hex: "#9FC9EB" },
        { code: "PANTONE 1777 C", name: "Coral Pink", hex: "#FC6F84" },
        { code: "PANTONE 108 C", name: "Bright Yellow", hex: "#FEDB00" }
      ]
    },
    "organic-warm": {
      name: "Natural Soft",
      colors: [
        { code: "PANTONE 5773 C", name: "Sage Green", hex: "#9FB9AD" },
        { code: "PANTONE 5793 C", name: "Pale Sage", hex: "#C7D6C1" },
        { code: "PANTONE 7514 C", name: "Warm Peach", hex: "#F7AA7D" },
        { code: "PANTONE 7506 C", name: "Light Peach", hex: "#FDCEB9" },
        { code: "PANTONE 245 C", name: "Warm Lilac", hex: "#C987B5" },
        { code: "PANTONE 243 C", name: "Pale Warm Lilac", hex: "#E3BBD4" },
        { code: "PANTONE 157 C", name: "Terracotta", hex: "#EBA344" },
        { code: "PANTONE 155 C", name: "Light Terracotta", hex: "#F5D7A5" },
        { code: "PANTONE 5855 C", name: "Warm Beige", hex: "#D5C4A1" },
        { code: "PANTONE 5875 C", name: "Golden Beige", hex: "#CEB888" },
        { code: "PANTONE 9161 C", name: "Warm Ivory", hex: "#F5EDE0" },
        { code: "PANTONE 9160 C", name: "Light Gold", hex: "#FAF4E8" }
      ]
    },
    "modern-luxury": {
      name: "Luxe Glow",
      colors: [
        { code: "PANTONE 488 C", name: "Blush Pink", hex: "#ECBBB3" },
        { code: "PANTONE 9282 C", name: "Rose Quartz", hex: "#F7DBD7" },
        { code: "PANTONE Warm Gray 3 C", name: "Warm Beige", hex: "#CAC0B6" },
        { code: "PANTONE Warm Gray 1 C", name: "Soft Beige", hex: "#DFD9D2" },
        { code: "PANTONE 9020 C", name: "Champagne", hex: "#F9EFE2" },
        { code: "PANTONE 9060 C", name: "Lighter Gold/Ivory", hex: "#FBF7F0" },
        { code: "PANTONE 7527 C", name: "Clean Stone", hex: "#D6CFC7" },
        { code: "White**", name: "Minimalist White", hex: "#FFFFFF" },
        { code: "PANTONE 7535 C", name: "Warm Stone Gray", hex: "#D1C8BB" }
      ]
    }
  }

  // Product order from ProductNamingStep configuration (exact questionnaire flow)
  const PRODUCT_ORDER = [
    // Slide 22 - No Yellow
    "No Yellow Shampoo", "no-yellow-shampoo", "noyellow-shampoo", "Anti-Yellow Shampoo", "Goodbye Yellow Shampoo", "Silver Shampoo", "Cool Blonde Shampoo",
    "No Yellow Conditioner", "no-yellow-conditioner", "noyellow-conditioner", "Anti-Yellow Conditioner", "Goodbye Yellow Conditioner", "Silver Conditioner", "Cool Blonde Conditioner",
    
    // Slide 23 - Repair
    "Repair Shampoo", "repair-shampoo", "Deep Care Shampoo", "Reconstruct Shampoo", "Moisturizing Shampoo", "Intense Hydrate Shampoo",
    "Repair Conditioner", "repair-conditioner", "Deep Care Conditioner", "Reconstruct Conditioner", "Moisturizing Conditioner", "Intense Hydrate Conditioner",
    "Repair Mask", "repair-mask", "Deep Care Mask", "Reconstruct Mask", "Moisturizing Mask", "Intense Hydrate Mask",
    
    // Slide 24 - Color
    "Color Shampoo", "color-shampoo", "Color Protect Shampoo", "Color Brilliance Shampoo", "Vibrant Color Shampoo", "Color Shine Shampoo",
    "Color Conditioner", "color-conditioner", "Color Protect Conditioner", "Color Brilliance Conditioner", "Vibrant Color Conditioner", "Color Shine Conditioner",
    "Color Mask", "color-mask", "Color Protect Mask", "Color Brilliance Mask", "Vibrant Color Mask", "Color Shine Mask",
    
    // Slide 25 - Curly Girl
    "Curly Girl Shampoo", "curly-shampoo", "curly-girl-shampoo", "Curly Care Shampoo", "Curly Balance Shampoo", "Curl Control Shampoo", "Curl Hydrate Shampoo",
    "Curly Girl Conditioner", "curly-conditioner", "curly-girl-conditioner", "Curly Care Conditioner", "Curly Balance Conditioner", "Curl Control Conditioner", "Curl Hydrate Conditioner",
    "Curly Girl Mask", "curly-mask", "curly-girl-mask", "Curly Care Mask", "Curly Balance Mask", "Curl Control Mask", "Curl Hydrate Mask",
    
    // Slide 26 - Men
    "Strong Men Shampoo", "men-shampoo", "mannen-shampoo", "Daily Men Shampoo", "Pure Men Shampoo", "Urban Men Shampoo", "Gentlemen's Shampoo", "Mannen Shampoo",
    
    // Slide 27 - Serum
    "Keratin Haarserum", "haarserum", "hair-serum", "Argan Haarserum", "Elixir Haarserum", "Silk & Shine Haarserum", "Crystal Care Haarserum", "Haarserum",
    
    // Slide 28 - Styling
    "Strong Hairspray", "hairspray", "haarlak", "Strong Fix Hairspray", "Extreme Hold Hairspray", "Fix It Spray", "Flexible Hold Hairspray", "Haarlak",
    "Volume Mousse", "volume-mousse", "mousse", "Full Body Mousse", "Natural Volume Mousse", "Styling Mousse", "Extreme Hold Mousse", "Mousse",
    "Dry Shampoo", "dry-shampoo", "droogshampoo", "Refreshing Dry Shampoo", "Bodifying Dry Shampoo", "Detox Dry Shampoo", "Fresh Volume Dry Shampoo", "Droogshampoo",
    "Volume Gel", "volume-gel", "gel", "Volume Boost Gel", "Strong Grip Gel", "Power Hold Gel", "Ultra Hold Gel", "Gel",
    "Matte Texture Paste", "clay-paste", "texture-paste", "Clay Paste", "Texture Boost Paste", "Urban Control Paste", "Flex Control Paste", "Ultra Flex Paste",
    "Shaping Fiber", "fiber-paste", "Fiber Paste", "Texture Control Fiber", "Matte Finish Fiber", "Ultimate Hold Fiber", "Flex Style Fiber",
    "Styling Cream", "control-cream", "Control Cream", "Smooth Control Cream", "Creative Styling Cream", "Flexible Style Cream", "Prestige Styling Cream"
  ]

  // Function to get selected palette info from designData
  const getSelectedPaletteInfo = () => {
    const textColor = designData.textColorChoice || 'white' // default to white
    const paletteKey = designData.colorPalette || designData.selectedPalette || designData.palette
    
    const palettes = textColor === 'black' ? blackTextPalettes : whiteTextPalettes
    const selectedPalette = palettes[paletteKey as keyof typeof palettes]
    
    return { textColor, paletteKey, selectedPalette, allPalettes: palettes }
  }

  // Function to normalize product names for consistent matching
  const normalizeProductName = (name: string): string => {
    return name
      .replace(/^\s*\d+\.\s*/, '') // Remove numeric prefixes like "1. ", "2. "
      .toLowerCase()
      .trim()
      .replace(/-/g, ' ')
      .replace(/\s+/g, ' ')
  }

  // Function to order product colors according to questionnaire sequence
  const getOrderedProductColors = () => {
    const productColorsData = designData.product_colors || designData['product_colors'] || designData.productColors || {}
    const productEntries = Object.entries(productColorsData)
    
    if (productEntries.length === 0) return []
    
    // Create index mapping for fast lookup with normalized keys
    const orderIndex: Record<string, number> = {}
    PRODUCT_ORDER.forEach((key, index) => {
      const normalizedKey = normalizeProductName(key)
      orderIndex[normalizedKey] = index
    })
    
    // Sort products according to questionnaire order
    return productEntries.sort(([productA], [productB]) => {
      const normalizedA = normalizeProductName(productA)
      const normalizedB = normalizeProductName(productB)
      
      const indexA = orderIndex[normalizedA] ?? 999
      const indexB = orderIndex[normalizedB] ?? 999
      
      if (indexA !== indexB) {
        return indexA - indexB
      }
      
      // Fallback to alphabetical for unknown products
      return productA.localeCompare(productB)
    })
  }

  const hasDesign = designResponse && designData && Object.keys(designData).length > 10
  const productInfo = getProductInfo()
  const currentStepData = timelineSteps[currentStep]
  const Icon = currentStepData.icon

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-gray-900 rounded-xl flex items-center justify-center">
                <Palette className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">SalonID Design</h1>
                <p className="text-sm text-gray-500">Klanten Dashboard</p>
              </div>
            </div>
            <Button
              onClick={handleLogout}
              variant="outline"
              className="gap-2 border-gray-300 hover:bg-gray-50"
            >
              <LogOut className="w-4 h-4" />
              Uitloggen
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Welkom terug, {clientData.firstName}!
          </h2>
          <p className="text-gray-600">
            Bekijk je ontwerp status en beheer je salon productlijn
          </p>
        </div>

        {/* Order Status Card (Like Slide 56) */}
        {checkingOrder ? (
          <Card className="mb-6 border-gray-200 shadow-sm">
            <CardContent className="py-20 text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-gray-200 rounded-full flex items-center justify-center animate-pulse">
                <Clock className="w-8 h-8 text-gray-400" />
              </div>
              <h2 className="text-xl font-semibold text-gray-700">Order status controleren...</h2>
            </CardContent>
          </Card>
        ) : orderStatus?.hasValidOrder ? (
          // Customer HAS valid order - Success variant
          <div className="mb-8">
            <Card className="border-green-200 bg-green-50 shadow-sm">
              <CardContent className="pt-6">
                <div className="text-center mb-6">
                  <div className="w-16 h-16 mx-auto mb-4 bg-green-600 rounded-full flex items-center justify-center animate-pulse-soft">
                    <CheckCircle className="w-10 h-10 text-white" strokeWidth={2} />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">
                    Wij gaan voor je aan de slag!
                  </h3>
                  <p className="text-green-600 font-semibold text-lg mb-1">
                    ✓ Bestelling ontvangen
                  </p>
                  {orderStatus.orderDetails && (
                    <p className="text-gray-600 text-sm">
                      Order #{orderStatus.orderDetails.order_number} - €{orderStatus.orderDetails.total_price}
                    </p>
                  )}
                </div>

                {/* Timeline Slider */}
                <div className="bg-white rounded-lg border-2 border-green-200 p-6">
                  <div className="flex justify-center gap-2 mb-4">
                    {timelineSteps.map((_, index) => (
                      <button
                        key={index}
                        onClick={() => goToStep(index)}
                        className={`w-2 h-2 rounded-full transition-all duration-300 ${
                          index === currentStep 
                            ? 'w-8 bg-green-600' 
                            : 'bg-gray-300 hover:bg-gray-400'
                        }`}
                      />
                    ))}
                  </div>

                  <div className="relative h-32 overflow-hidden">
                    <div className="flex items-center justify-between absolute inset-0">
                      <button
                        onClick={prevStep}
                        className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors z-10"
                      >
                        <ChevronLeft className="w-5 h-5 text-gray-700" />
                      </button>

                      <div className="flex-1 px-8 text-center">
                        <div className="flex justify-center items-center gap-3 mb-3">
                          <div className="w-12 h-12 rounded-full bg-green-600 flex items-center justify-center">
                            <span className="text-white font-bold text-lg">{currentStepData.number}</span>
                          </div>
                          <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                            <Icon className="w-5 h-5 text-green-700" />
                          </div>
                        </div>
                        <h4 className="font-semibold text-gray-900 text-lg mb-1">
                          {currentStepData.title}
                        </h4>
                        <p className="text-gray-600 text-sm">
                          {currentStepData.description}
                        </p>
                      </div>

                      <button
                        onClick={nextStep}
                        className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors z-10"
                      >
                        <ChevronRight className="w-5 h-5 text-gray-700" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 h-1 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-green-600 transition-all duration-300"
                      style={{ width: `${((currentStep + 1) / timelineSteps.length) * 100}%` }}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          // Customer has NO valid order - Package selection variant
          <div className="mb-8">
            <Card className="border-orange-200 bg-orange-50 shadow-sm mb-6">
              <CardContent className="pt-6">
                <div className="text-center mb-6">
                  <div className="w-16 h-16 mx-auto mb-4 bg-orange-500 rounded-full flex items-center justify-center animate-pulse">
                    <AlertCircle className="w-10 h-10 text-white" strokeWidth={2} />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">
                    Je design is klaar!
                  </h3>
                  <p className="text-orange-600 font-semibold text-lg mb-1">
                    ⚠️ Nog geen bestelling geplaatst
                  </p>
                  <p className="text-gray-600 text-sm">
                    Kies een pakket om je custom productlijn te bestellen
                  </p>
                </div>

                <div className="bg-white rounded-lg border border-orange-200 p-4 mb-6">
                  <div className="flex gap-3">
                    <ShoppingCart className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-gray-800 font-semibold mb-1">
                        Je ontwerp is opgeslagen, maar we wachten op je bestelling om te starten
                      </p>
                      <p className="text-gray-700 text-sm">
                        Zodra je een pakket hebt gekozen en besteld, gaan we direct aan de slag met je custom productlijn.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Package Selection */}
            <div className="mb-8">
              <h3 className="text-xl font-bold text-gray-900 mb-6 text-center">
                Kies je pakket
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {packages.map((pkg) => (
                  <div
                    key={pkg.id}
                    className={`
                      relative rounded-lg border-2 p-6 transition-all duration-200 bg-white
                      ${pkg.popular 
                        ? 'border-orange-500 shadow-lg transform scale-105' 
                        : 'border-gray-200 hover:border-orange-300 hover:shadow-md'
                      }
                    `}
                  >
                    {pkg.popular && (
                      <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                        <span className="bg-orange-500 text-white px-4 py-1 rounded-full text-sm font-semibold">
                          POPULAIR
                        </span>
                      </div>
                    )}
                    
                    <div className="text-center mb-4">
                      <h4 className="text-lg font-bold text-gray-900 mb-2">{pkg.name}</h4>
                      <p className="text-gray-600 text-sm mb-4">{pkg.description}</p>
                      <div className="text-3xl font-bold text-gray-900 mb-4">{pkg.price}</div>
                    </div>
                    
                    <ul className="space-y-2 mb-6">
                      {pkg.features.map((feature, index) => (
                        <li key={index} className="flex items-center text-sm text-gray-700">
                          <CheckCircle className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                    
                    <Button
                      onClick={() => handleSelectPackage(pkg.id)}
                      className={`
                        w-full py-3 rounded-lg font-semibold transition-all duration-200
                        ${pkg.popular
                          ? 'bg-orange-500 text-white hover:bg-orange-600'
                          : 'bg-gray-900 text-white hover:bg-gray-800'
                        }
                      `}
                    >
                      Kies dit pakket
                    </Button>
                  </div>
                ))}
              </div>
              
              <div className="text-center mt-6">
                <button
                  onClick={handleCustomPackage}
                  className="inline-flex items-center gap-2 text-gray-700 hover:text-gray-900 font-medium transition-colors"
                >
                  <span>Of stel zelf je pakket samen</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Design Details Card */}
        {hasDesign ? (
          <div className="grid gap-6 md:grid-cols-2">
            {/* Left Column - Basic Info & Contact */}
            <div className="space-y-6">
              {/* Style & Visual Choices */}
              <Card className="border-gray-200 shadow-sm">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Layers className="w-5 h-5 text-gray-700" />
                    Stijl & Visuele Keuzes
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between py-2 border-b border-gray-100">
                    <span className="text-sm text-gray-600">Template Stijl</span>
                    <span className="font-medium text-gray-900">{getStyleLabel()}</span>
                  </div>
                  
                  <div className="flex items-center justify-between py-2 border-b border-gray-100">
                    <span className="text-sm text-gray-600">Kleurmodus</span>
                    <span className="font-medium text-gray-900">{getColorMode()}</span>
                  </div>
                  
                  {designData.text_color && (
                    <div className="flex items-center justify-between py-2 border-b border-gray-100">
                      <span className="text-sm text-gray-600">Tekstkleur</span>
                      <span className="font-medium text-gray-900">
                        {designData.text_color === 'white' ? 'Wit' : 'Zwart'}
                      </span>
                    </div>
                  )}
                  
                  {(designData.colorPalette || designData.color_palette) && (
                    <div className="flex items-center justify-between py-2 border-b border-gray-100">
                      <span className="text-sm text-gray-600">Kleurenpalet</span>
                      <span className="font-medium text-gray-900 capitalize">
                        {(designData.colorPalette || designData.color_palette || '').replace(/-/g, ' ')}
                      </span>
                    </div>
                  )}

                  <div className="flex items-center justify-between py-2 border-b border-gray-100">
                    <span className="text-sm text-gray-600">Icoon</span>
                    <span className="font-medium text-gray-900">
                      {(designData.Icoon || designData.iconChoice) ? (designData.Icoon || designData.iconChoice) : 'Geen icoon'}
                    </span>
                  </div>

                </CardContent>
              </Card>

              {/* Contact Information */}
              <Card className="border-gray-200 shadow-sm">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Building className="w-5 h-5 text-gray-700" />
                    Bedrijfsgegevens
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-gray-500" />
                        <span className="text-gray-900">{clientData.email}</span>
                      </div>
                      
                      {(clientData.phone || shopifyCustomer?.phone || designData?.phone || designData?.shopifyRegistration?.phone) && (
                        <div className="flex items-center gap-2">
                          <Phone className="w-4 h-4 text-gray-500" />
                          <span className="text-gray-900">{clientData.phone || shopifyCustomer?.phone || designData?.phone || designData?.shopifyRegistration?.phone}</span>
                        </div>
                      )}
                      
                      {(clientData.company || shopifyCustomer?.company || designData?.shopifyRegistration?.company) && (
                        <div className="flex items-center gap-2">
                          <Building className="w-4 h-4 text-gray-500" />
                          <span className="text-gray-900">{clientData.company || shopifyCustomer?.company || designData?.shopifyRegistration?.company}</span>
                        </div>
                      )}
                    </div>
                    
                    <div className="space-y-3">
                      {(clientData.address || clientData.city || clientData.zip || shopifyCustomer?.address1 || designData?.shopifyRegistration?.address1) && (
                        <div className="flex items-start gap-2">
                          <MapPin className="w-4 h-4 text-gray-500 mt-0.5" />
                          <div className="text-gray-900">
                            {(clientData.address || shopifyCustomer?.address1 || designData?.shopifyRegistration?.address1) && <div>{clientData.address || shopifyCustomer?.address1 || designData?.shopifyRegistration?.address1}</div>}
                            {(clientData.zip || clientData.city || shopifyCustomer?.zip || shopifyCustomer?.city || designData?.shopifyRegistration?.zip) && (
                              <div>{clientData.zip || shopifyCustomer?.zip || designData?.shopifyRegistration?.zip} {clientData.city || shopifyCustomer?.city || designData?.shopifyRegistration?.city}</div>
                            )}
                            {(shopifyCustomer?.default_address?.province) && (
                              <div>{shopifyCustomer?.default_address?.province}</div>
                            )}
                            {(clientData.country || shopifyCustomer?.default_address?.country) && (
                              <div>{clientData.country || shopifyCustomer?.default_address?.country}</div>
                            )}
                          </div>
                        </div>
                      )}
                      
                      {(designData['kvknummertekst'] || designData.kvknummertekst || designData?.shopifyRegistration?.kvknummertekst || clientData.kvk_nummer || shopifyCustomer?.kvknummertekst) && (
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-gray-500" />
                          <span className="text-gray-900">
                            KVK: {designData['kvknummertekst'] || designData.kvknummertekst || designData?.shopifyRegistration?.kvknummertekst || clientData.kvk_nummer || shopifyCustomer?.kvknummertekst}
                          </span>
                        </div>
                      )}
                      
                      {(clientData.btw_nummer || shopifyCustomer?.tax_id || designData?.shopifyRegistration?.tax_id) && (
                        <div className="flex items-center gap-2">
                          <CreditCard className="w-4 h-4 text-gray-500" />
                          <span className="text-gray-900">BTW: {clientData.btw_nummer || shopifyCustomer?.tax_id || designData?.shopifyRegistration?.tax_id}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {clientData.shopify_customer_id && (
                    <div className="pt-3 border-t border-gray-100">
                      <div className="flex items-center gap-2 text-sm">
                        <ShoppingBag className="w-4 h-4 text-gray-500" />
                        <span className="text-gray-600">Shopify Klant ID: {clientData.shopify_customer_id}</span>
                      </div>
                      {clientData.accepts_marketing && (
                        <div className="flex items-center gap-2 mt-2 text-sm">
                          <CheckCircle2 className="w-4 h-4 text-green-500" />
                          <span className="text-gray-600">Accepteert marketing</span>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
              
              {/* Color Palette Display */}
              {(designData.colorPalette || designData.product_colors || designData['product_colors']) && (
                <Card className="border-gray-200 shadow-sm">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Palette className="w-5 h-5 text-gray-700" />
                      Kleurenpallet
                    </CardTitle>
                    <CardDescription>
                      Gekozen kleurthema voor je producten
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {designData.colorPalette && (
                        <div className="py-2 border-b border-gray-100">
                          <span className="text-sm text-gray-600">Pallet: </span>
                          <span className="font-medium text-gray-900 capitalize">
                            {designData.colorPalette.replace(/-/g, ' ')}
                          </span>
                        </div>
                      )}
                      {(designData.product_colors || designData['product_colors'] || designData.productColors) && (
                        <div className="mt-3">
                          <p className="text-sm text-gray-600 mb-3">Product kleuren:</p>
                          <div className="grid grid-cols-2 gap-2">
                            {getOrderedProductColors().map(([product, pantoneCode]: [string, any]) => {
                              const hexColor = getPantoneHexColor(pantoneCode as string)
                              return (
                                <div key={product} className="flex items-center gap-2 text-xs p-1">
                                  <div className="w-4 h-4 rounded border border-gray-300 flex-shrink-0" 
                                       style={{backgroundColor: hexColor}} />
                                  <span className="text-gray-700 truncate">
                                    {product.replace(/-/g, ' ')}
                                  </span>
                                </div>
                              )
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Right Column - Products */}
            <div className="space-y-6">
              {/* Product Information */}
              {productInfo.length > 0 && (
                <Card className="border-gray-200 shadow-sm">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Package className="w-5 h-5 text-gray-700" />
                      Productinfo
                    </CardTitle>
                    <CardDescription>
                      Naam, ingrediënt en claim per product
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4 max-h-[600px] overflow-y-auto">
                      {productInfo.map((product, index) => (
                        <div key={index} className="border-2 border-gray-200 rounded-lg p-3 hover:border-blue-200 hover:shadow-sm transition-shadow duration-200 will-change-transform">
                          <div className="font-semibold text-gray-900 mb-2">{product.name}</div>
                          <div className="space-y-1 text-sm">
                            {product.ingredient && (
                              <div className="flex items-start gap-2">
                                <Droplets className="w-3.5 h-3.5 text-blue-500 mt-0.5 flex-shrink-0" />
                                <span className="text-gray-700">{product.ingredient}</span>
                              </div>
                            )}
                            {product.claim && (
                              <div className="flex items-start gap-2">
                                <Star className="w-3.5 h-3.5 text-yellow-500 mt-0.5 flex-shrink-0" />
                                <span className="text-gray-700 italic">{product.claim}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Business Info */}
              <Card className="border-gray-200 shadow-sm">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Layers className="w-5 h-5 text-gray-700" />
                    Merkgegevens
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {(designData.Merknaam || designData.merknaam) && (
                    <div className="flex items-center justify-between py-2 border-b border-gray-100">
                      <span className="text-sm text-gray-600">Merknaam</span>
                      <span className="font-medium text-gray-900">{designData.Merknaam || designData.merknaam}</span>
                    </div>
                  )}
                  
                  <div className="flex items-center justify-between py-2 border-b border-gray-100">
                    <span className="text-sm text-gray-600">Verkoopland</span>
                    <span className="font-medium text-gray-900">{getSalesCountry()}</span>
                  </div>

                  {(designData.QRCode || designData.qrCode) && (
                    <div className="flex items-center justify-between py-2 border-b border-gray-100">
                      <span className="text-sm text-gray-600">QR Code</span>
                      <span className="font-medium text-gray-900">
                        {(() => {
                          // Check if user provided a custom QR code URL
                          const customQrCode = designData.qrCodeUrl || designData.qr_code_url || designData['qr-code-url']
                          if (customQrCode && customQrCode !== 'salonid.com') {
                            return customQrCode.startsWith('http') ? customQrCode : `www.${customQrCode}`
                          }
                          
                          // Fallback to default based on QR code selection
                          if (designData.QRCode === 'salonid.com' || designData.qrCode === 'ja' || designData.qrCode === 'salonid.com' || designData.qrCode === 'met-qr') {
                            return 'www.salonid.com'
                          }
                          
                          return 'Niet toegevoegd'
                        })()}
                      </span>
                    </div>
                  )}

                  {(designData.Quote || designData.quote) && (
                    <div className="mt-4 bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg p-4 border border-gray-200">
                      <p className="text-sm font-semibold text-gray-600 mb-2 flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-yellow-500" />
                        Slogan/Quote
                      </p>
                      <p className="font-medium text-gray-900 text-base italic leading-relaxed">
                        "{designData.Quote || designData.quote}"
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        ) : (
          /* No Design Yet */
          <Card className="border-gray-200 shadow-sm">
            <CardContent className="py-12 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FileText className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Nog geen ontwerp</h3>
              <p className="text-gray-600 mb-6">Start met het maken van je custom salon productlijn</p>
              <Link href="/">
                <Button className="bg-gray-900 text-white hover:bg-gray-800">
                  <Sparkles className="w-4 h-4 mr-2" />
                  Start Nieuw Ontwerp
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}

        {/* Actions */}
        {hasDesign && (
          <div className="mt-8">
            <Button 
              onClick={handleStartNewDesign}
              className="bg-gray-900 text-white hover:bg-gray-800"
            >
              <RefreshCw className="w-4 h-4 mr-2 text-white" />
              Opnieuw Beginnen
            </Button>
          </div>
        )}

        {/* Submission Date */}
        {designResponse && (
          <div className="mt-8 text-center text-sm text-gray-500">
            Laatst bijgewerkt: {formatDate(designResponse.updated_at)}
          </div>
        )}

        {/* Debug Panel for Development */}
        {isDev && (
          <div className="mt-8 border border-gray-300 rounded-lg bg-gray-50">
            <button
              onClick={() => setShowDebug(!showDebug)}
              className="w-full p-4 text-left font-medium text-gray-700 hover:bg-gray-100 transition-colors rounded-lg"
            >
              🐛 Debug Panel {showDebug ? '(Open)' : '(Gesloten)'}
            </button>
            
            {showDebug && (
              <div className="p-4 border-t border-gray-300 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Dashboard Status</h4>
                    <div className="text-sm space-y-1">
                      <p>Client ID: {clientData?.id}</p>
                      <p>Email: {clientData?.email}</p>
                      <p>Shopify Customer ID: {clientData?.shopify_customer_id || 'None'}</p>
                      <p>Design Response ID: {designResponse?.id || 'None'}</p>
                      <p>Order Status: {orderStatus?.hasValidOrder ? 'Valid Order' : 'No Order'}</p>
                      <p>Data Fields: {designData ? Object.keys(designData).length : 0}</p>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Test Data Actions</h4>
                    <div className="space-y-2">
                      <Button
                        onClick={fillTestData}
                        className="w-full bg-blue-600 text-white hover:bg-blue-700 text-sm"
                        disabled={!clientData}
                      >
                        🔄 Vul Test Data
                      </Button>
                      
                      <Button
                        onClick={() => {
                          window.location.href = window.location.href
                        }}
                        variant="outline"
                        className="w-full text-sm"
                      >
                        🔄 Herlaad Dashboard
                      </Button>
                      
                      <Button
                        onClick={() => {
                          console.log('Design Response Data:', designResponse?.data)
                        }}
                        variant="outline"
                        className="w-full text-sm"
                      >
                        📋 Log Data naar Console
                      </Button>
                    </div>
                  </div>
                </div>
                
                {/* Raw Data Display */}
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Raw Design Response Data</h4>
                  <div className="bg-gray-100 p-3 rounded text-xs overflow-auto max-h-60 border">
                    <pre>{JSON.stringify(designData, null, 2)}</pre>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}