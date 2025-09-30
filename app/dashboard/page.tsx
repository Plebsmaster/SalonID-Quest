"use client"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Palette,
  LogOut,
} from "lucide-react"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { ClientDashboard as ClientDashboardComponent } from "@/components/client/ClientDashboard"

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

export default function ClientDashboardPage() {
  const [clientData, setClientData] = useState<ClientData | null>(null)
  const [shopifyCustomer, setShopifyCustomer] = useState<ShopifyCustomer | null>(null)
  const [designResponse, setDesignResponse] = useState<DesignResponse | null>(null)
  const [orderStatus, setOrderStatus] = useState<OrderStatus | null>(null)
  const [loading, setLoading] = useState(true)
  const [checkingOrder, setCheckingOrder] = useState(false)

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
      console.error("Error fetching Shopify customer:", err)
    }
  }

  // Fetch design response
  const fetchDesignResponse = async (clientId: string) => {
    try {
      const response = await fetch(`/api/design-response?clientId=${clientId}`)
      if (response.ok) {
        const data = await response.json()
        setDesignResponse(data.data || null) // API returns { success: true, data: ... }
      }
    } catch (error) {
      console.error("Failed to fetch design response:", error)
    }
  }

  // Check order status via API
  const checkOrderStatus = async () => {
    setCheckingOrder(true)
    
    try {
      // The check-order-status API uses the session cookie to check orders
      const response = await fetch('/api/check-order-status')
      if (response.ok) {
        const data = await response.json()
        setOrderStatus(data)
      }
    } catch (error) {
      console.error("Error checking order status:", error)
    } finally {
      setCheckingOrder(false)
    }
  }

  // Handle logout
  const handleLogout = () => {
    document.cookie = "sid_client=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT"
    window.location.href = "/"
  }

  // Use loading state while fetching data
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#AB8FE9] mx-auto mb-4"></div>
          <p className="text-gray-600">Dashboard laden...</p>
        </div>
      </div>
    )
  }

  // Redirect if no client data
  if (!clientData) {
    return null
  }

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

        {/* Use the new ClientDashboard component with Slide56 design */}
        <ClientDashboardComponent 
          clientData={clientData} 
          orderStatus={orderStatus} 
          designResponse={designResponse} 
        />
      </main>
    </div>
  )
}