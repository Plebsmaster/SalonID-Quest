"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Download, Lock, Unlock, LogOut, RefreshCw, Users, X, Mail, Check, MessageSquare, Eraser, Trash2, AlertTriangle, Undo2, Info, Search, FileJson, Upload, ArrowRight, ArrowLeft, CheckCircle } from "lucide-react"
import { Input } from "@/components/ui/input"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { useRouter } from "next/navigation"

interface Submission {
  id: string
  first_name: string
  last_name: string
  email: string
  phone: string
  created_at: string
  updated_at?: string
  first_order_date?: string
  ingredients: any[]
  style: string
  text_color: string
  color_palette: string
  product_colors: any
  agree_terms: boolean
  subscribe_newsletter: boolean
  is_locked?: boolean
  shopify_customer_id?: string
  design_email_sent?: boolean
  design_status?: 'afwachten' | 'goedgekeurd' | 'afgekeurd' | 'pending_design' | 'approved' | 'rejected'
  design_feedback?: string
  has_uploaded_files?: boolean
}

interface Client {
  id: string
  first_name: string
  last_name: string
  email: string
  phone: string
  created_at: string
  is_locked?: boolean
  shopify_customer_id?: string
}

interface InactiveClient {
  first_name: string
  last_name: string
  email: string
  phone: string
  created_at: string
}

export function AdminDashboard() {
  const [clients, setClients] = useState<Client[]>([])
  const [submissions, setSubmissions] = useState<Submission[]>([])
  const [totalDesignResponses, setTotalDesignResponses] = useState(0)
  const [allDesignsData, setAllDesignsData] = useState<any[]>([])
  const [clientsWithOrders, setClientsWithOrders] = useState<Set<string>>(new Set())
  const [clientsWithRealOrders, setClientsWithRealOrders] = useState<Set<string>>(new Set())
  const [showInactiveModal, setShowInactiveModal] = useState(false)
  const [inactiveClients, setInactiveClients] = useState<InactiveClient[]>([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState<'all' | 'locked' | 'unlocked'>('all')
  const [sectionFilter, setSectionFilter] = useState<'all' | 'pending' | 'rejected' | 'approved' | 'waiting'>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [emailLoading, setEmailLoading] = useState<string | null>(null)
  const [emailSent, setEmailSent] = useState<Set<string>>(new Set())
  const [resetLoading, setResetLoading] = useState<string | null>(null)
  const [deleteLoading, setDeleteLoading] = useState<string | null>(null)
  const [deleteConfirmClient, setDeleteConfirmClient] = useState<{email: string, name: string, shopifyCustomerId?: string} | null>(null)
  const [unlockConfirmClient, setUnlockConfirmClient] = useState<{email: string, name: string, shopifyCustomerId?: string} | null>(null)
  const [jsonAanpassenClient, setJsonAanpassenClient] = useState<{email: string, name: string} | null>(null)
  const [jsonAanpassenStep, setJsonAanpassenStep] = useState<'choice' | 'unlocking' | 'download' | 'upload' | 'submitting' | 'done'>('choice')
  const [jsonAanpassenMode, setJsonAanpassenMode] = useState<'approved' | 'pending'>('approved')
  const [jsonNewData, setJsonNewData] = useState<Record<string, unknown> | null>(null)
  const [jsonUploadError, setJsonUploadError] = useState<string | null>(null)
  const [hubspotSyncing, setHubspotSyncing] = useState(false)
  const [hubspotSyncResult, setHubspotSyncResult] = useState<{synced: number, failed: number, total: number} | null>(null)
  const router = useRouter()
  const supabase = createClient()

  const fetchData = async () => {
    setLoading(true)
    console.log("[v0] AdminDashboard: Starting data fetch")

    try {
      const { data: ordersData } = await supabase
        .from("shopify_orders")
        .select("shopify_customer_id, created_at, line_items")
        .order("created_at", { ascending: true })

      const isItemSample = (item: any): boolean => {
        const properties = item.properties || []
        return properties.some((prop: any) =>
          prop.name === '_sb_bundle_title' &&
          typeof prop.value === 'string' &&
          prop.value.toLowerCase().includes('sample')
        )
      }

      // An order counts as "real" if at least one line item is NOT a sample.
      // This correctly handles orders that mix sample + real products.
      // Empty or missing line_items are treated as real (cannot confirm sample-only).
      const hasRealItems = (lineItems: any[]): boolean => {
        if (!lineItems || !Array.isArray(lineItems) || lineItems.length === 0) return true
        return lineItems.some((item: any) => !isItemSample(item))
      }

      const clientsWithOrdersSet = new Set<string>()
      const clientsWithRealOrdersSet = new Set<string>()
      const firstOrderDateMap = new Map<string, string>()
      ordersData?.forEach(order => {
        if (order.shopify_customer_id) {
          const customerId = String(order.shopify_customer_id)
          clientsWithOrdersSet.add(customerId)
          if (!firstOrderDateMap.has(customerId)) {
            firstOrderDateMap.set(customerId, order.created_at)
          }
          if (hasRealItems(order.line_items || [])) {
            clientsWithRealOrdersSet.add(customerId)
          }
        }
      })
      setClientsWithOrders(clientsWithOrdersSet)
      setClientsWithRealOrders(clientsWithRealOrdersSet)

      const { data: clientsData, error: clientsError } = await supabase
        .from("clients")
        .select("*")
        .order("created_at", { ascending: false })

      if (clientsError) {
        console.log("[v0] AdminDashboard: Clients fetch error:", clientsError.message)
        throw clientsError
      }

      const { data: designsData, error: designsError } = await supabase
        .from("design_responses")
        .select("*, clients!client_id(email, phone, first_name, last_name, shopify_customer_id)")
        .order("created_at", { ascending: false })

      if (designsError) {
        console.log("[v0] AdminDashboard: Designs fetch error:", designsError.message)
        throw designsError
      }

      setAllDesignsData(designsData || [])
      setTotalDesignResponses(designsData?.length || 0)

      // Create lookup map for shopify_customer_id fallback
      const clientEmailToShopifyId = new Map<string, string>()
      clientsData?.forEach((client: any) => {
        if (client.email && client.shopify_customer_id) {
          clientEmailToShopifyId.set(client.email, client.shopify_customer_id)
        }
      })

      const submissionsData = designsData?.map((design: any) => {
        const email = design.clients?.email
        // Use join value first, fallback to clients table lookup
        const shopifyId = design.clients?.shopify_customer_id || 
          (email ? clientEmailToShopifyId.get(email) : undefined)
        
        if (email && !design.clients?.shopify_customer_id && shopifyId) {
          console.log("[Admin] Used fallback shopify_customer_id for", email, ":", shopifyId)
        }

        const firstOrderDate = shopifyId ? firstOrderDateMap.get(String(shopifyId)) : undefined
        
        return {
          id: design.id,
          created_at: design.created_at,
          updated_at: design.updated_at,
          first_order_date: firstOrderDate,
          email,
          first_name: design.clients?.first_name || design.data?.first_name,
          last_name: design.clients?.last_name || design.data?.last_name,
          phone: design.clients?.phone || design.data?.phone,
          shopify_customer_id: shopifyId,
          style: design.data?.style || design.data?.Template,
          text_color: design.data?.text_color,
          color_palette: design.data?.color_palette,
          color_mode: design.data?.color_mode,
          ingredients: design.data?.ingredients || [],
          product_colors: design.data?.product_colors || {},
          is_locked: design.status === 'locked',
          agree_terms: design.data?.agree_terms || false,
          subscribe_newsletter: design.data?.subscribe_newsletter || false,
          design_email_sent: design.design_email_sent || false,
          design_status: design.design_status || 'afwachten',
          design_feedback: design.design_feedback || null,
          has_uploaded_files: false
        }
      }) || []

      for (const submission of submissionsData) {
        if (submission.email && submission.shopify_customer_id) {
          try {
            console.log("[Admin] Checking files for", submission.email, "with shopify_id", submission.shopify_customer_id)
            const response = await fetch(`/api/admin/check-uploaded-files?email=${encodeURIComponent(submission.email)}&shopify_id=${encodeURIComponent(submission.shopify_customer_id)}`)
            if (response.ok) {
              const data = await response.json()
              submission.has_uploaded_files = data.hasFiles || false
              console.log("[Admin] File check result for", submission.email, ":", data.hasFiles)
            }
          } catch (err) {
            console.log("[Admin] Could not check files for", submission.email)
          }
        } else if (submission.email) {
          console.log("[Admin] Skipping file check for", submission.email, "- no shopify_customer_id")
        }
      }

      const alreadySentEmails = new Set<string>()
      submissionsData.forEach(sub => {
        if (sub.design_email_sent && sub.email) {
          alreadySentEmails.add(sub.email)
        }
      })
      setEmailSent(alreadySentEmails)

      console.log(
        "[v0] AdminDashboard: Data fetched successfully - clients:",
        clientsData?.length,
        "submissions:",
        submissionsData?.length,
      )
      setClients(clientsData || [])
      setSubmissions(submissionsData || [])
    } catch (error) {
      console.error("[v0] AdminDashboard: Error fetching data:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleLogout = async () => {
    console.log("[v0] AdminDashboard: Logging out admin user")
    await supabase.auth.signOut()
    router.push("/admin/login")
  }

  const showInactiveClientsModal = () => {
    const inactive = allDesignsData?.filter(design => {
      const shopifyId = design.clients?.shopify_customer_id
      const shopifyIdString = shopifyId ? String(shopifyId) : null
      return !shopifyIdString || !clientsWithOrders.has(shopifyIdString)
    }).map((design: any) => ({
      first_name: design.clients?.first_name || design.data?.first_name,
      last_name: design.clients?.last_name || design.data?.last_name,
      email: design.clients?.email,
      phone: design.clients?.phone,
      created_at: design.created_at
    }))

    setInactiveClients(inactive || [])
    setShowInactiveModal(true)
  }

  // Filter submissions based on lock status
  const filteredSubmissions = submissions.filter((submission) => {
    const client = clients.find((c) => c.email === submission.email)
    const isLocked = submission.is_locked || client?.is_locked || false

    if (statusFilter === 'locked' && !isLocked) return false
    if (statusFilter === 'unlocked' && isLocked) return false
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      const fullName = `${submission.first_name || ''} ${submission.last_name || ''}`.toLowerCase()
      const email = submission.email.toLowerCase()
      if (!fullName.includes(query) && !email.includes(query)) return false
    }
    
    return true
  })

  // Split submissions by design status (support both Dutch and English status values)
  // Pending: must have design_response + shopify_customer_id + order in shopify_orders
  const pendingSubmissions = filteredSubmissions.filter(s => {
    const isPendingStatus = s.design_status === 'afwachten' || 
      s.design_status === 'pending_design' || 
      !s.design_status
    const hasShopifyId = !!s.shopify_customer_id
    const hasRealOrder = hasShopifyId && clientsWithRealOrders.has(String(s.shopify_customer_id))
    return isPendingStatus && hasShopifyId && hasRealOrder
  })
  // Rejected: must have design_response + shopify_customer_id + real (non-sample) order
  const rejectedSubmissions = filteredSubmissions.filter(s => {
    const isRejectedStatus = s.design_status === 'afgekeurd' || s.design_status === 'rejected'
    const hasShopifyId = !!s.shopify_customer_id
    const hasRealOrder = hasShopifyId && clientsWithRealOrders.has(String(s.shopify_customer_id))
    return isRejectedStatus && hasShopifyId && hasRealOrder
  })
  // Approved: must have design_response + shopify_customer_id + real (non-sample) order
  const approvedSubmissions = filteredSubmissions.filter(s => {
    const isApprovedStatus = s.design_status === 'goedgekeurd' || s.design_status === 'approved'
    const hasShopifyId = !!s.shopify_customer_id
    const hasRealOrder = hasShopifyId && clientsWithRealOrders.has(String(s.shopify_customer_id))
    return isApprovedStatus && hasShopifyId && hasRealOrder
  })
  
  // Waiting for order: clients with a Shopify ID but no real (non-sample) order yet,
  // OR clients without a Shopify ID at all (incomplete registration).
  const waitingForOrderSubmissions = filteredSubmissions.filter(s => {
    const shopifyId = s.shopify_customer_id
    if (!shopifyId) return true // no shopify link → always show here
    return !clientsWithRealOrders.has(String(shopifyId))
  })

  // Clients who have at least one order but only sample orders (no real orders)
  const clientsWithOnlySampleOrders = new Set<string>(
    [...clientsWithOrders].filter(id => !clientsWithRealOrders.has(id))
  )

  const emailClient = async (submission: Submission) => {
    const email = submission.email
    const clientName = `${submission.first_name || ''} ${submission.last_name || ''}`.trim()
    
    setEmailLoading(email)
    
    try {
      const response = await fetch('/api/admin/send-design-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          clientEmail: email,
          clientName: clientName
        })
      })
      
      if (!response.ok) {
        const error = await response.json()
        alert(`Fout bij verzenden email: ${error.error || 'Onbekende fout'}`)
        return
      }
      
      const result = await response.json()
      
      if (result.dbUpdateSuccess) {
        setEmailSent(prev => new Set(prev).add(email))
      } else {
        alert('Email is verzonden, maar status kon niet worden opgeslagen. Controleer of de design_email_sent kolom bestaat in de database.')
        setEmailSent(prev => new Set(prev).add(email))
      }
    } catch (error) {
      console.error('Email send error:', error)
      alert('Fout bij verzenden email')
    } finally {
      setEmailLoading(null)
    }
  }

  const resetDesignStatus = async (submission: Submission, resetToStatus: 'pending_design' | 'afwachten' = 'pending_design') => {
    const email = submission.email
    
    setResetLoading(email)
    
    try {
      const response = await fetch('/api/admin/reset-design-status', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          clientEmail: email,
          resetToStatus: resetToStatus
        })
      })
      
      if (!response.ok) {
        const error = await response.json()
        alert(`Fout bij resetten status: ${error.error || 'Onbekende fout'}`)
        return
      }
      
      setEmailSent(prev => {
        const newSet = new Set(prev)
        newSet.delete(email)
        return newSet
      })
      
      await fetchData()
    } catch (error) {
      console.error('Reset status error:', error)
      alert('Fout bij resetten status')
    } finally {
      setResetLoading(null)
    }
  }

  const unlockApprovedClient = async (email: string) => {
    setActionLoading(email)

    try {
      const response = await fetch('/api/admin/unlock-approved-client', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ clientEmail: email })
      })

      const result = await response.json()

      if (!response.ok) {
        alert(`Fout bij JSON aanpassen: ${result.error || 'Onbekende fout'}`)
        return
      }

      alert('Klant is ontgrendeld voor JSON aanpassing. Design status blijft goedgekeurd.')
      fetchData()
    } catch (error) {
      console.error('Error unlocking approved client:', error)
      alert('Fout bij ontgrendelen voor JSON aanpassing')
    } finally {
      setActionLoading(null)
    }
  }

  const openJsonAanpassen = async (submission: Submission, mode: 'approved' | 'pending' = 'approved') => {
    const clientRecord = clients.find(c => c.email === submission.email)
    const isLocked = submission.is_locked || clientRecord?.is_locked || false
    const name = `${submission.first_name} ${submission.last_name}`

    setJsonAanpassenClient({ email: submission.email, name })
    setJsonAanpassenMode(mode)
    setJsonNewData(null)
    setJsonUploadError(null)

    if (mode === 'pending' && isLocked) {
      setJsonAanpassenStep('unlocking')
      try {
        const response = await fetch('/api/admin/unlock-client', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ clientEmail: submission.email, shopifyCustomerId: submission.shopify_customer_id })
        })
        const result = await response.json()
        if (!response.ok) {
          alert(`Fout bij ontgrendelen: ${result.error || 'Onbekende fout'}`)
          setJsonAanpassenClient(null)
          setJsonAanpassenStep('choice')
          setJsonAanpassenMode('approved')
          return
        }
        fetchData()
        setJsonAanpassenStep('download')
      } catch (error) {
        console.error('Error auto-unlocking:', error)
        alert('Fout bij ontgrendelen.')
        setJsonAanpassenClient(null)
        setJsonAanpassenStep('choice')
        setJsonAanpassenMode('approved')
      }
    } else {
      setJsonAanpassenStep(mode === 'pending' ? 'download' : 'choice')
    }
  }

  const closeJsonModal = () => {
    setJsonAanpassenClient(null)
    setJsonAanpassenStep('choice')
    setJsonAanpassenMode('approved')
    setJsonNewData(null)
    setJsonUploadError(null)
  }

  const SEP = ';'

  const csvEscapeValue = (val: unknown): string => {
    if (val === null || val === undefined) return 'null'
    if (typeof val === 'number') return "'" + String(val)
    if (typeof val === 'boolean') return String(val)
    const str = typeof val === 'object' ? JSON.stringify(val) : String(val)
    if (str.includes(SEP) || str.includes('\n') || str.includes('"')) {
      return '"' + str.replace(/"/g, '""') + '"'
    }
    return str
  }

  const parseCsvRow = (line: string): [string, string] => {
    const idx = line.indexOf(SEP)
    if (idx === -1) return [line.trim(), '']
    const key = line.slice(0, idx).trim()
    let rawVal = line.slice(idx + 1).trim()
    if (rawVal.startsWith('"') && rawVal.endsWith('"')) {
      rawVal = rawVal.slice(1, -1).replace(/""/g, '"')
    }
    if (rawVal.startsWith("'")) {
      rawVal = rawVal.slice(1)
    }
    return [key, rawVal]
  }

  const downloadDesignJson = () => {
    if (!jsonAanpassenClient) return
    const design = allDesignsData.find((d: any) => d.clients?.email === jsonAanpassenClient.email)
    if (!design?.data) {
      alert('Geen data gevonden voor deze klant.')
      return
    }
    const rows = [`Veld${SEP}Waarde`]
    for (const [key, val] of Object.entries(design.data as Record<string, unknown>)) {
      rows.push(`${csvEscapeValue(key)}${SEP}${csvEscapeValue(val)}`)
    }
    const csv = rows.join('\n')
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `design-${jsonAanpassenClient.email}-${new Date().toISOString().slice(0, 10)}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const handleJsonFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setJsonUploadError(null)
    setJsonNewData(null)
    const file = e.target.files?.[0]
    if (!file) return
    const isCsv = file.name.endsWith('.csv')
    const isJson = file.name.endsWith('.json')
    if (!isCsv && !isJson) {
      setJsonUploadError('Alleen .csv of .json bestanden zijn toegestaan.')
      return
    }
    const reader = new FileReader()
    reader.onload = (ev) => {
      try {
        const content = (ev.target?.result as string).replace(/^\uFEFF/, '')
        if (isJson) {
          const parsed = JSON.parse(content)
          if (typeof parsed !== 'object' || Array.isArray(parsed)) {
            setJsonUploadError('Ongeldig formaat: het JSON bestand moet een object zijn.')
            return
          }
          setJsonNewData(parsed)
        } else {
          const lines = content.split('\n').filter(l => l.trim())
          if (lines.length < 2) {
            setJsonUploadError('Het CSV bestand is leeg of heeft geen datarijen.')
            return
          }
          const result: Record<string, unknown> = {}
          for (const line of lines.slice(1)) {
            const [key, rawVal] = parseCsvRow(line)
            if (!key) continue
            try {
              result[key] = JSON.parse(rawVal)
            } catch {
              result[key] = rawVal
            }
          }
          if (Object.keys(result).length === 0) {
            setJsonUploadError('Geen velden gevonden in het CSV bestand.')
            return
          }
          setJsonNewData(result)
        }
      } catch {
        setJsonUploadError('Kon het bestand niet verwerken. Controleer het formaat.')
      }
    }
    reader.readAsText(file, 'utf-8')
  }

  const unlockForOption1 = async () => {
    if (!jsonAanpassenClient) return
    setJsonAanpassenStep('unlocking')
    try {
      const response = await fetch('/api/admin/unlock-approved-client', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientEmail: jsonAanpassenClient.email })
      })
      const result = await response.json()
      if (!response.ok) {
        alert(`Fout: ${result.error || 'Onbekende fout'}`)
        setJsonAanpassenStep('choice')
        return
      }
      fetchData()
      setJsonAanpassenStep('done')
    } catch (error) {
      console.error('Error unlocking:', error)
      alert('Fout bij vrijmaken.')
      setJsonAanpassenStep('choice')
    }
  }

  const submitJsonUpdate = async () => {
    if (!jsonAanpassenClient || !jsonNewData) return
    setJsonAanpassenStep('submitting')
    try {
      const response = await fetch('/api/admin/update-design-data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientEmail: jsonAanpassenClient.email, newData: jsonNewData, mode: jsonAanpassenMode })
      })
      const result = await response.json()
      if (!response.ok) {
        alert(`Fout: ${result.error || 'Onbekende fout'}`)
        setJsonAanpassenStep('upload')
        return
      }
      fetchData()
      setJsonAanpassenStep('done')
    } catch (error) {
      console.error('Error updating design data:', error)
      alert('Fout bij bijwerken van JSON.')
      setJsonAanpassenStep('upload')
    }
  }

  const lockFromModal = async () => {
    if (!jsonAanpassenClient) return
    const email = jsonAanpassenClient.email
    closeJsonModal()
    await toggleLockStatus(email, false)
  }

  const rejectApproved = async (submission: Submission) => {
    const email = submission.email
    
    if (!confirm(`Weet je zeker dat je ${email} wilt terugzetten naar afgekeurd? De bestanden worden uit de Approved map verwijderd.`)) {
      return
    }
    
    setActionLoading(email)
    
    try {
      const response = await fetch('/api/admin/reject-approved', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          clientEmail: email
        })
      })
      
      const result = await response.json()
      
      if (!response.ok) {
        alert(`Fout bij terugzetten: ${result.error || 'Onbekende fout'}`)
        return
      }
      
      if (result.deleteSuccess) {
        alert(`Status teruggedraaid. ${result.filesDeleted.length} bestand(en) verwijderd uit Approved.`)
      } else if (result.deleteError) {
        alert(`Status teruggedraaid, maar kon bestanden niet verwijderen: ${result.deleteError}`)
      } else {
        alert('Status teruggedraaid naar afgekeurd.')
      }
      
      fetchData()
    } catch (error) {
      console.error('Error rejecting approved:', error)
      alert('Fout bij terugzetten status')
    } finally {
      setActionLoading(null)
    }
  }

  const deleteClient = async () => {
    if (!deleteConfirmClient) return
    
    const { email, shopifyCustomerId } = deleteConfirmClient
    setDeleteLoading(email)
    setDeleteConfirmClient(null)
    
    try {
      const response = await fetch('/api/admin/delete-client', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          clientEmail: email,
          shopifyCustomerId: shopifyCustomerId
        })
      })
      
      if (!response.ok) {
        const error = await response.json()
        alert(`Fout bij verwijderen klant: ${error.error || 'Onbekende fout'}`)
        return
      }
      
      const result = await response.json()
      console.log('[AdminDashboard] Client deleted:', result)
      
      await fetchData()
      alert('Klant succesvol verwijderd')
    } catch (error) {
      console.error('Delete client error:', error)
      alert('Fout bij verwijderen klant')
    } finally {
      setDeleteLoading(null)
    }
  }

  const downloadClientFolder = async (submission: Submission) => {
    if (!submission.shopify_customer_id) {
      alert("Geen Shopify Customer ID gevonden voor deze klant")
      return
    }

    try {
      setActionLoading(submission.email)
      const { data: { session } } = await supabase.auth.getSession()

      const response = await fetch(
        `https://zdkonenupofjvqijcdvc.supabase.co/functions/v1/download-client-folder`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session?.access_token}`
          },
          body: JSON.stringify({
            email: submission.email,
            shopify_customer_id: submission.shopify_customer_id
          })
        }
      )

      if (!response.ok) {
        const error = await response.json()
        alert(`Fout: ${error.error || 'Map niet gevonden'}`)
        return
      }

      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = `salonid-${submission.first_name}-${submission.last_name}.zip`
      link.click()
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error("Download error:", error)
      alert("Er is een fout opgetreden bij het downloaden")
    } finally {
      setActionLoading(null)
    }
  }

  const uploadClientFiles = async (submission: Submission) => {
    if (!submission.shopify_customer_id) {
      alert("Geen Shopify Customer ID gevonden")
      return
    }

    // Maak een lokale const zodat TypeScript weet dat het niet undefined is
    const shopifyCustomerId = submission.shopify_customer_id

    const input = document.createElement('input')
    input.type = 'file'
    input.multiple = true
    input.accept = '*/*'

    input.onchange = async (e) => {
      const files = (e.target as HTMLInputElement).files
      if (!files || files.length === 0) return

      try {
        setActionLoading(submission.email)
        const { data: { session } } = await supabase.auth.getSession()

        let successCount = 0
        let errorCount = 0

        for (let i = 0; i < files.length; i++) {
          const file = files[i]
          const formData = new FormData()
          formData.append('email', submission.email)
          formData.append('shopify_customer_id', shopifyCustomerId)  // ← Gebruik de lokale const
          formData.append('file', file)

          try {
            const response = await fetch(
              `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/upload-client-files`,
              {
                method: 'POST',
                headers: {
                  'Authorization': `Bearer ${session?.access_token}`
                },
                body: formData
              }
            )

            if (response.ok) {
              successCount++
            } else {
              errorCount++
            }
          } catch (err) {
            console.error('Upload error:', err)
            errorCount++
          }
        }

        alert(`Upload voltooid: ${successCount} succesvol, ${errorCount} gefaald`)
        await fetchData()
      } catch (error) {
        console.error("Upload error:", error)
        alert("Er is een fout opgetreden bij het uploaden")
      } finally {
        setActionLoading(null)
      }
    }

    input.click()
  }

  const toggleLockStatus = async (clientEmail: string, currentLockStatus: boolean, shopifyCustomerId?: string) => {
    setActionLoading(clientEmail)
    try {
      const newLockStatus = !currentLockStatus

      if (newLockStatus) {
        const { error: clientError } = await supabase
          .from("clients")
          .update({ is_locked: true })
          .eq("email", clientEmail)

        if (clientError) throw clientError

        const { data: client } = await supabase
          .from("clients")
          .select("id")
          .eq("email", clientEmail)
          .single()

        if (client) {
          const { error: designError } = await supabase
            .from("design_responses")
            .update({ status: 'locked' })
            .eq("client_id", client.id)

          if (designError) throw designError
        }
      } else {
        const response = await fetch('/api/admin/unlock-client', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ clientEmail, shopifyCustomerId })
        })

        if (!response.ok) {
          const errorData = await response.json()
          throw new Error(errorData.error || 'Failed to unlock client')
        }
      }

      await fetchData()
    } catch (error) {
      console.error("Error updating lock status:", error)
    } finally {
      setActionLoading(null)
    }
  }
  const exportToCSV = () => {
    const csvData = submissions.map((submission) => {
      const client = clients.find((c) => c.email === submission.email)

      return {
        "Client ID": client?.id || "",
        "First Name": submission.first_name,
        "Last Name": submission.last_name,
        Email: submission.email,
        Phone: submission.phone,
        "Shopify Customer ID": submission.shopify_customer_id || "",
        "Registration Date": client ? new Date(client.created_at).toLocaleDateString() : "",
        "Submission Date": new Date(submission.created_at).toLocaleDateString(),
        "Lock Status": submission.is_locked || client?.is_locked ? "Locked" : "Unlocked",
        Ingredients: submission.ingredients ? JSON.stringify(submission.ingredients) : "",
        Style: submission.style || "",
        "Text Color": submission.text_color || "",
        "Color Palette": submission.color_palette || "",
        "Product Colors": submission.product_colors ? JSON.stringify(submission.product_colors) : "",
        "Agrees to Terms": submission.agree_terms || false,
        "Newsletter Subscription": submission.subscribe_newsletter || false,
      }
    })

    const headers = Object.keys(csvData[0] || {})
    const csvContent = [
      headers.join(","),
      ...csvData.map((row) => headers.map((header) => `"${row[header as keyof typeof row]}"`).join(",")),
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", `salonid-all-clients-${new Date().toISOString().split("T")[0]}.csv`)
    link.style.visibility = "hidden"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  const handleHubspotSync = async () => {
    setHubspotSyncing(true)
    setHubspotSyncResult(null)
    try {
      const res = await fetch('/api/admin/sync-hubspot-all', { method: 'POST' })
      const data = await res.json()
      if (data.success) {
        setHubspotSyncResult({ synced: data.synced, failed: data.failed, total: data.total })
      }
    } catch (e) {
      console.error('[HubSpot Sync]', e)
    } finally {
      setHubspotSyncing(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-foreground">SalonID Admin</h1>
            </div>
            <div className="flex items-center gap-4">
              <Button
                onClick={() => router.push("/admin/manage")}
                variant="outline"
                className="flex items-center gap-2 bg-transparent"
              >
                <Users className="h-4 w-4" />
                Manage Admins
              </Button>
              <div className="flex items-center gap-2">
                <Button
                  onClick={handleHubspotSync}
                  variant="outline"
                  className="flex items-center gap-2 bg-transparent"
                  disabled={hubspotSyncing}
                  title="Zet heyflow_vragenlijst_ontwerp_ingevuld op Yes voor alle klanten die de vragenlijst hebben ingevuld"
                >
                  {hubspotSyncing ? (
                    <RefreshCw className="h-4 w-4 animate-spin" />
                  ) : (
                    <Check className="h-4 w-4" />
                  )}
                  {hubspotSyncing ? 'HubSpot syncing...' : 'HubSpot sync'}
                </Button>
                {hubspotSyncResult && (
                  <span className="text-xs text-muted-foreground">
                    ✓ {hubspotSyncResult.synced}/{hubspotSyncResult.total}
                    {hubspotSyncResult.failed > 0 && ` (${hubspotSyncResult.failed} mislukt)`}
                  </span>
                )}
              </div>
              <Button onClick={exportToCSV} variant="outline" className="flex items-center gap-2 bg-transparent">
                <Download className="h-4 w-4" />
                Export All CSV
              </Button>
              <Button onClick={handleLogout} variant="outline" className="flex items-center gap-2 bg-transparent">
                <LogOut className="h-4 w-4" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h2 className="text-3xl font-bold text-foreground mb-2">Dashboard</h2>
          <p className="text-muted-foreground">Manage client submissions and design responses</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex flex-wrap gap-2">
            <Button
              variant={sectionFilter === 'all' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSectionFilter('all')}
            >
              Alle
            </Button>
            <Button
              variant={sectionFilter === 'pending' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSectionFilter('pending')}
              className={sectionFilter === 'pending' ? '' : 'border-gray-400 text-gray-600'}
            >
              <div className="w-2 h-2 rounded-full bg-gray-400 mr-2"></div>
              Pending ({pendingSubmissions.length})
            </Button>
            <Button
              variant={sectionFilter === 'rejected' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSectionFilter('rejected')}
              className={sectionFilter === 'rejected' ? 'bg-red-600 hover:bg-red-700' : 'border-red-400 text-red-600'}
            >
              <div className="w-2 h-2 rounded-full bg-red-500 mr-2"></div>
              Rejected ({rejectedSubmissions.length})
            </Button>
            <Button
              variant={sectionFilter === 'approved' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSectionFilter('approved')}
              className={sectionFilter === 'approved' ? 'bg-green-600 hover:bg-green-700' : 'border-green-400 text-green-600'}
            >
              <div className="w-2 h-2 rounded-full bg-green-500 mr-2"></div>
              Approved ({approvedSubmissions.length})
            </Button>
            <Button
              variant={sectionFilter === 'waiting' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSectionFilter('waiting')}
              className={sectionFilter === 'waiting' ? 'bg-yellow-600 hover:bg-yellow-700' : 'border-yellow-400 text-yellow-600'}
            >
              <div className="w-2 h-2 rounded-full bg-yellow-500 mr-2"></div>
              Waiting ({waitingForOrderSubmissions.length})
            </Button>
          </div>
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Zoek op naam of e-mail..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
          <Card className="py-2">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 pt-2 px-4">
              <CardTitle className="text-xs font-medium text-muted-foreground">Actief</CardTitle>
            </CardHeader>
            <CardContent className="pb-2 px-4">
              <div className="text-xl font-bold">{pendingSubmissions.length + rejectedSubmissions.length + approvedSubmissions.length}</div>
            </CardContent>
          </Card>
          <Card 
            className="py-2 cursor-pointer hover:bg-accent/50 transition-colors"
            onClick={showInactiveClientsModal}
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 pt-2 px-4">
              <CardTitle className="text-xs font-medium text-muted-foreground">Vragenlijsten</CardTitle>
            </CardHeader>
            <CardContent className="pb-2 px-4">
              <div className="text-xl font-bold">{totalDesignResponses}</div>
              <p className="text-[10px] text-muted-foreground mt-1">klik voor niet-actieve klanten</p>
            </CardContent>
          </Card>
          <Card className="py-2">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 pt-2 px-4">
              <CardTitle className="text-xs font-medium text-muted-foreground">Locked</CardTitle>
            </CardHeader>
            <CardContent className="pb-2 px-4">
              <div className="text-xl font-bold">
                {submissions.filter((s) => {
                  const client = clients.find((c) => c.email === s.email)
                  return s.is_locked || client?.is_locked
                }).length}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex gap-2 mb-6">
          <Button
            onClick={() => setStatusFilter('all')}
            variant={statusFilter === 'all' ? 'default' : 'outline'}
            size="sm"
          >
            Alle ({submissions.length})
          </Button>
          <Button
            onClick={() => setStatusFilter('locked')}
            variant={statusFilter === 'locked' ? 'default' : 'outline'}
            size="sm"
          >
            <Lock className="h-3 w-3 mr-1" />
            Locked ({submissions.filter(s => {
              const c = clients.find(cl => cl.email === s.email)
              return s.is_locked || c?.is_locked
            }).length})
          </Button>
          <Button
            onClick={() => setStatusFilter('unlocked')}
            variant={statusFilter === 'unlocked' ? 'default' : 'outline'}
            size="sm"
          >
            <Unlock className="h-3 w-3 mr-1" />
            Unlocked ({submissions.filter(s => {
              const c = clients.find(cl => cl.email === s.email)
              return !(s.is_locked || c?.is_locked)
            }).length})
          </Button>
        </div>

        {/* Pending Section */}
        {(sectionFilter === 'all' || sectionFilter === 'pending') && (
        <Card className="mb-6">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-gray-400"></div>
                <CardTitle className="text-lg">Pending</CardTitle>
                <Badge variant="secondary" className="ml-2">{pendingSubmissions.length}</Badge>
                <div className="relative group">
                  <Info className="h-4 w-4 text-muted-foreground cursor-help" />
                  <div className="absolute left-0 top-6 z-50 hidden group-hover:block w-80 p-3 bg-popover border rounded-md shadow-lg text-sm">
                    <p className="font-semibold mb-2">Nieuwe klant heeft vragenlijst ingevuld:</p>
                    <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
                      <li>Upload de design bestanden</li>
                      <li>Stuur e-mail naar klant dat design klaar staat</li>
                    </ol>
                    <p className="mt-2 text-xs text-muted-foreground italic">E-mail opnieuw sturen? Klik eerst op het gummetje, dan op e-mail.</p>
                    <p className="mt-1 text-xs text-muted-foreground italic">Klant wilt opnieuw beginnen? Klik op Ontgrendelen, dan kan de klant de vragenlijst opnieuw invullen. Door op deze knop te drukken verwijder je niet direct de oude vragenlijst data. Deze wordt pas overschreven als de klant hem opnieuw heeft ingevuld.</p>
                    <p className="mt-1 text-xs text-muted-foreground italic">Klant helemaal verwijderen? Klik op de prullenbak. Alles wordt verwijderd. </p>
                  </div>
                </div>
              </div>
              <Button
                onClick={() => fetchData()}
                variant="ghost"
                size="sm"
                disabled={loading}
                title="Ververs bestandsstatus"
              >
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {pendingSubmissions.length === 0 ? (
              <p className="text-muted-foreground text-sm py-4">Geen pending submissions</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Company</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>First Order Date</TableHead>
                    <TableHead>Questionnaire Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Status design</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pendingSubmissions.map((submission) => {
                    const client = clients.find((c) => c.email === submission.email)
                    const isLocked = submission.is_locked || client?.is_locked || false

                    return (
                      <TableRow key={submission.id} className="bg-gray-50/50 dark:bg-gray-900/20 hover:bg-gray-100/70 dark:hover:bg-gray-800/30">
                        <TableCell className="font-medium">
                          {submission.first_name} {submission.last_name}
                        </TableCell>
                        <TableCell>{submission.email}</TableCell>
                        <TableCell>{submission.first_order_date ? new Date(submission.first_order_date).toLocaleDateString() : '-'}</TableCell>
                        <TableCell>{new Date(submission.created_at).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <Badge variant={isLocked ? "default" : "outline"}>{isLocked ? "Locked" : "Unlocked"}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">pending_design</Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button
                              onClick={() => emailClient(submission)}
                              variant={emailSent.has(submission.email) ? "default" : "outline"}
                              size="sm"
                              className={`flex items-center gap-1 ${emailSent.has(submission.email) ? 'bg-green-600 hover:bg-green-700 text-white' : ''}`}
                              disabled={!isLocked || emailLoading === submission.email}
                              title="Email versturen"
                            >
                              {emailLoading === submission.email ? (
                                <RefreshCw className="h-3 w-3 animate-spin" />
                              ) : emailSent.has(submission.email) ? (
                                <Check className="h-3 w-3" />
                              ) : (
                                <Mail className="h-3 w-3" />
                              )}
                            </Button>
                            <Button
                              onClick={() => resetDesignStatus(submission, 'pending_design')}
                              variant="outline"
                              size="sm"
                              title="Reset design status"
                              disabled={!isLocked || resetLoading === submission.email}
                            >
                              {resetLoading === submission.email ? (
                                <RefreshCw className="h-3 w-3 animate-spin" />
                              ) : (
                                <Eraser className="h-3 w-3" />
                              )}
                            </Button>
                            <Button
                              onClick={() => downloadClientFolder(submission)}
                              variant="outline"
                              size="sm"
                              disabled={actionLoading === submission.email}
                              title="Bestanden downloaden"
                            >
                              <Download className="h-3 w-3" />
                            </Button>
                            <Button
                              onClick={() => uploadClientFiles(submission)}
                              variant="outline"
                              size="sm"
                              disabled={actionLoading === submission.email}
                              title="Bestanden uploaden"
                            >
                              <Download className="h-3 w-3 rotate-180" />
                            </Button>
                            <Button
                              onClick={() => isLocked 
                                ? setUnlockConfirmClient({ email: submission.email, name: `${submission.first_name} ${submission.last_name}`, shopifyCustomerId: submission.shopify_customer_id })
                                : toggleLockStatus(submission.email, isLocked, submission.shopify_customer_id)
                              }
                              disabled={actionLoading === submission.email}
                              variant={isLocked ? "outline" : "destructive"}
                              size="sm"
                              title={isLocked ? "Ontgrendelen" : "Vergrendelen"}
                            >
                              {isLocked ? <Unlock className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
                            </Button>
                            <Button
                              onClick={() => openJsonAanpassen(submission, 'pending')}
                              disabled={actionLoading === submission.email}
                              variant="outline"
                              size="sm"
                              className="text-green-700 border-green-600 hover:bg-green-50"
                              title="JSON aanpassen"
                            >
                              <FileJson className="h-3 w-3 mr-1" />
                              JSON aanpassen
                            </Button>
                            <Button
                              onClick={() => setDeleteConfirmClient({
                                email: submission.email,
                                name: `${submission.first_name} ${submission.last_name}`,
                                shopifyCustomerId: submission.shopify_customer_id
                              })}
                              variant="destructive"
                              size="sm"
                              title="Klant verwijderen"
                              disabled={deleteLoading === submission.email}
                            >
                              {deleteLoading === submission.email ? (
                                <RefreshCw className="h-3 w-3 animate-spin" />
                              ) : (
                                <Trash2 className="h-3 w-3" />
                              )}
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
        )}

        {/* Rejected Section */}
        {(sectionFilter === 'all' || sectionFilter === 'rejected') && (
        <Card className="mb-6">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <CardTitle className="text-lg">Rejected</CardTitle>
              <Badge variant="destructive" className="ml-2">{rejectedSubmissions.length}</Badge>
              <div className="relative group">
                <Info className="h-4 w-4 text-muted-foreground cursor-help" />
                <div className="absolute left-0 top-6 z-50 hidden group-hover:block w-80 p-3 bg-popover border rounded-md shadow-lg text-sm">
                  <p className="font-semibold mb-2">Klant heeft feedback gegeven:</p>
                  <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
                    <li>Pas het design aan op basis van feedback</li>
                    <li>Upload de nieuwe/aangepaste bestanden, de oude worden automatisch overschreven</li>
                    <li>Stuur e-mail dat het nieuwe design klaar staat, na het sturen van de e-mail gaat de klant weer naar Pending.</li>
                  </ol>
                  <p className="mt-2 text-xs text-muted-foreground italic">Klant bekijkt opnieuw en keurt goed of af.</p>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {rejectedSubmissions.length === 0 ? (
              <p className="text-muted-foreground text-sm py-4">Geen rejected submissions</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Company</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>First Order Date</TableHead>
                    <TableHead>Questionnaire Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Status design</TableHead>
                    <TableHead>Feedback</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rejectedSubmissions.map((submission) => {
                    const client = clients.find((c) => c.email === submission.email)
                    const isLocked = submission.is_locked || client?.is_locked || false

                    return (
                      <TableRow key={submission.id} className="bg-red-50/50 dark:bg-red-900/10 hover:bg-red-100/70 dark:hover:bg-red-800/20">
                        <TableCell className="font-medium">
                          {submission.first_name} {submission.last_name}
                        </TableCell>
                        <TableCell>{submission.email}</TableCell>
                        <TableCell>{submission.first_order_date ? new Date(submission.first_order_date).toLocaleDateString() : '-'}</TableCell>
                        <TableCell>{new Date(submission.created_at).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <Badge variant={isLocked ? "default" : "outline"}>{isLocked ? "Locked" : "Unlocked"}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="destructive">Afgekeurd</Badge>
                        </TableCell>
                        <TableCell>
                          {submission.design_feedback ? (
                            <Dialog>
                              <DialogTrigger asChild>
                                <button className="text-sm text-red-600 max-w-[200px] truncate block text-left hover:underline cursor-pointer">
                                  {submission.design_feedback}
                                </button>
                              </DialogTrigger>
                              <DialogContent>
                                <DialogHeader>
                                  <DialogTitle className="flex items-center gap-2">
                                    <MessageSquare className="h-5 w-5 text-red-600" />
                                    Feedback van {submission.first_name} {submission.last_name}
                                  </DialogTitle>
                                </DialogHeader>
                                <div className="mt-4 p-4 bg-red-50 rounded-lg border border-red-200">
                                  <p className="text-red-800 whitespace-pre-wrap">{submission.design_feedback}</p>
                                </div>
                              </DialogContent>
                            </Dialog>
                          ) : (
                            <span className="text-sm text-muted-foreground">-</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button
                              onClick={() => emailClient(submission)}
                              variant={emailSent.has(submission.email) ? "default" : "outline"}
                              size="sm"
                              className={`flex items-center gap-1 ${emailSent.has(submission.email) ? 'bg-green-600 hover:bg-green-700 text-white' : ''}`}
                              disabled={!isLocked || emailLoading === submission.email}
                              title="Email versturen"
                            >
                              {emailLoading === submission.email ? (
                                <RefreshCw className="h-3 w-3 animate-spin" />
                              ) : emailSent.has(submission.email) ? (
                                <Check className="h-3 w-3" />
                              ) : (
                                <Mail className="h-3 w-3" />
                              )}
                            </Button>
                            <Button
                              onClick={() => resetDesignStatus(submission, 'pending_design')}
                              variant="outline"
                              size="sm"
                              title="Reset design status"
                              disabled={!isLocked || resetLoading === submission.email}
                            >
                              {resetLoading === submission.email ? (
                                <RefreshCw className="h-3 w-3 animate-spin" />
                              ) : (
                                <Eraser className="h-3 w-3" />
                              )}
                            </Button>
                            <Button
                              onClick={() => downloadClientFolder(submission)}
                              variant="outline"
                              size="sm"
                              disabled={actionLoading === submission.email}
                              title="Bestanden downloaden"
                            >
                              <Download className="h-3 w-3" />
                            </Button>
                            <Button
                              onClick={() => uploadClientFiles(submission)}
                              variant="outline"
                              size="sm"
                              disabled={actionLoading === submission.email}
                              title="Bestanden uploaden"
                            >
                              <Download className="h-3 w-3 rotate-180" />
                            </Button>
                            <Button
                              onClick={() => openJsonAanpassen(submission, 'pending')}
                              disabled={actionLoading === submission.email}
                              variant="outline"
                              size="sm"
                              className="text-green-700 border-green-600 hover:bg-green-50"
                              title="JSON aanpassen"
                            >
                              <FileJson className="h-3 w-3 mr-1" />
                              JSON aanpassen
                            </Button>
                            <Button
                              onClick={() => setDeleteConfirmClient({
                                email: submission.email,
                                name: `${submission.first_name} ${submission.last_name}`,
                                shopifyCustomerId: submission.shopify_customer_id
                              })}
                              variant="destructive"
                              size="sm"
                              title="Klant verwijderen"
                              disabled={deleteLoading === submission.email}
                            >
                              {deleteLoading === submission.email ? (
                                <RefreshCw className="h-3 w-3 animate-spin" />
                              ) : (
                                <Trash2 className="h-3 w-3" />
                              )}
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
        )}

        {/* Waiting for Order Section */}
        {(sectionFilter === 'all' || sectionFilter === 'waiting') && (
        <Card className="mb-6">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
              <CardTitle className="text-lg">Waiting for Order</CardTitle>
              <Badge className="ml-2 bg-orange-500">{waitingForOrderSubmissions.length}</Badge>
            </div>
          </CardHeader>
          <CardContent>
            {waitingForOrderSubmissions.length === 0 ? (
              <p className="text-muted-foreground text-sm py-4">Geen klanten wachten op bestelling</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Company</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Questionnaire Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Design Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {waitingForOrderSubmissions.map((submission) => {
                    const client = clients.find((c) => c.email === submission.email)
                    const isLocked = submission.is_locked || client?.is_locked || false
                    const designStatus = submission.design_status || 'pending_design'

                    return (
                      <TableRow key={submission.id} className="bg-yellow-50/50 dark:bg-yellow-900/10 hover:bg-yellow-100/70 dark:hover:bg-yellow-800/20">
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            <span>{submission.first_name} {submission.last_name}</span>
                            {submission.shopify_customer_id && clientsWithOnlySampleOrders.has(String(submission.shopify_customer_id)) && (
                              <Badge className="bg-blue-500 text-white text-xs">Sample besteld</Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>{submission.email}</TableCell>
                        <TableCell>{new Date(submission.created_at).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <Badge variant={isLocked ? "default" : "outline"}>{isLocked ? "Locked" : "Unlocked"}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">{designStatus}</Badge>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
        )}

        {/* Approved Section */}
        {(sectionFilter === 'all' || sectionFilter === 'approved') && (
        <Card className="mb-6">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
              <CardTitle className="text-lg">Approved</CardTitle>
              <Badge className="ml-2 bg-green-600">{approvedSubmissions.length}</Badge>
              <div className="relative group">
                <Info className="h-4 w-4 text-muted-foreground cursor-help" />
                <div className="absolute left-0 top-6 z-50 hidden group-hover:block w-80 p-3 bg-popover border rounded-md shadow-lg text-sm">
                  <p className="font-semibold mb-2">Design is goedgekeurd:</p>
                  <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                    <li>Bestanden staan in de Approved map</li>
                    <li>Klaar voor productie!</li>
                  </ul>
                  <p className="mt-2 text-xs text-muted-foreground italic">Klant wil toch wijzigingen? Klik op Terugzetten naar afgekeurd.</p>
                  <p className="mt-1 text-xs text-muted-foreground italic">De klant verhuist dan naar Rejected en dan volg je weer dat proces.</p>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {approvedSubmissions.length === 0 ? (
              <p className="text-muted-foreground text-sm py-4">Geen approved submissions</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Company</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>First Order Date</TableHead>
                    <TableHead>Questionnaire Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Status design</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {approvedSubmissions.map((submission) => {
                    const client = clients.find((c) => c.email === submission.email)
                    const isLocked = submission.is_locked || client?.is_locked || false

                    return (
                      <TableRow key={submission.id} className="bg-green-50/50 dark:bg-green-900/10 hover:bg-green-100/70 dark:hover:bg-green-800/20">
                        <TableCell className="font-medium">
                          {submission.first_name} {submission.last_name}
                        </TableCell>
                        <TableCell>{submission.email}</TableCell>
                        <TableCell>{submission.first_order_date ? new Date(submission.first_order_date).toLocaleDateString() : '-'}</TableCell>
                        <TableCell>{new Date(submission.created_at).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <Badge variant={isLocked ? "default" : "outline"}>{isLocked ? "Locked" : "Unlocked"}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className="bg-green-600">Goedgekeurd</Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button
                              onClick={() => downloadClientFolder(submission)}
                              variant="outline"
                              size="sm"
                              disabled={actionLoading === submission.email}
                              title="Bestanden downloaden"
                            >
                              <Download className="h-3 w-3" />
                            </Button>
                            <Button
                              onClick={() => uploadClientFiles(submission)}
                              variant="outline"
                              size="sm"
                              disabled={actionLoading === submission.email}
                              title="Bestanden uploaden"
                            >
                              <Download className="h-3 w-3 rotate-180" />
                            </Button>
                            <Button
                              onClick={() => rejectApproved(submission)}
                              disabled={actionLoading === submission.email}
                              variant="outline"
                              size="sm"
                              title="Terugzetten naar afgekeurd"
                            >
                              <Undo2 className="h-3 w-3" />
                            </Button>
                            <Button
                              onClick={() => openJsonAanpassen(submission)}
                              disabled={actionLoading === submission.email}
                              variant="outline"
                              size="sm"
                              className="text-green-700 border-green-600 hover:bg-green-50"
                              title="JSON aanpassen"
                            >
                              <FileJson className="h-3 w-3 mr-1" />
                              JSON aanpassen
                            </Button>
                            {!isLocked && (
                              <Button
                                onClick={() => toggleLockStatus(submission.email, false)}
                                disabled={actionLoading === submission.email}
                                variant="outline"
                                size="sm"
                                className="text-orange-700 border-orange-500 hover:bg-orange-50"
                                title="Klant vergrendelen"
                              >
                                <Lock className="h-3 w-3 mr-1" />
                                Vergrendelen
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
        )}
      </main>

      {showInactiveModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowInactiveModal(false)}>
          <div className="bg-background rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <div>
                <h2 className="text-2xl font-bold">Inactieve Klanten</h2>
                <p className="text-muted-foreground text-sm mt-1">
                  Klanten die de vragenlijst hebben ingevuld maar nog geen order hebben geplaatst ({inactiveClients.length} totaal)
                </p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setShowInactiveModal(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Naam</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Telefoon</TableHead>
                  <TableHead>Ingevuld op</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {inactiveClients.map((client, index) => (
                  <TableRow key={index}>
                    <TableCell className="font-medium">
                      {client.first_name} {client.last_name}
                    </TableCell>
                    <TableCell>{client.email}</TableCell>
                    <TableCell>{client.phone}</TableCell>
                    <TableCell>{new Date(client.created_at).toLocaleDateString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {/* Unlock Confirmation Dialog */}
      <AlertDialog open={!!unlockConfirmClient} onOpenChange={(open) => !open && setUnlockConfirmClient(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-orange-600">
              <Unlock className="h-5 w-5" />
              Klant Ontgrendelen
            </AlertDialogTitle>
            <AlertDialogDescription className="text-base">
              <span className="block mb-2">
                Weet je zeker dat je <strong className="text-foreground">{unlockConfirmClient?.name}</strong> ({unlockConfirmClient?.email}) wilt ontgrendelen?
              </span>
              <span className="block text-orange-600 font-medium">
                Dit reset de klant volledig:
              </span>
              <ul className="list-disc list-inside mt-2 space-y-1 text-muted-foreground">
                <li>Reset de status van de vragenlijst, waardoor de klant in het dashboard de vragenlijst eventueel opnieuw kan invullen</li>
                <li>De oude design_responses blijven dus behouden tot de klant zelf klikt op "Opnieuw invullen"</li>
                <li>Verwijdert de data uit closed, barcodes en klantenbestand</li>
                <li>Verwijdert de WebDAV folder en eventuele approved files (indien nodig)</li>
              </ul>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuleren</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (unlockConfirmClient) {
                  toggleLockStatus(unlockConfirmClient.email, true, unlockConfirmClient.shopifyCustomerId)
                  setUnlockConfirmClient(null)
                }
              }}
              className="bg-orange-600 hover:bg-orange-700 text-white"
            >
              <Unlock className="h-4 w-4 mr-2" />
              Ontgrendelen
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* JSON Aanpassen Multi-step Dialog */}
      <Dialog open={!!jsonAanpassenClient} onOpenChange={(open) => { if (!open) closeJsonModal() }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-green-700">
              <FileJson className="h-5 w-5" />
              JSON Aanpassen — {jsonAanpassenClient?.name}
            </DialogTitle>
          </DialogHeader>

          {/* Stap: choice */}
          {jsonAanpassenStep === 'choice' && (
            <div className="space-y-4 pt-2">
              <p className="text-sm text-muted-foreground">
                Kies wat je wilt doen voor <strong className="text-foreground">{jsonAanpassenClient?.email}</strong>:
              </p>
              <p className="text-xs text-muted-foreground border-l-2 border-green-300 pl-3">
                Design status blijft <strong>goedgekeurd</strong>. Barcodes en bestanden blijven ongewijzigd.
              </p>
              <div className="grid gap-3">
                <button
                  onClick={unlockForOption1}
                  className="flex items-start gap-3 rounded-lg border border-border p-4 text-left hover:bg-muted/50 transition-colors"
                >
                  <Unlock className="h-5 w-5 mt-0.5 text-muted-foreground shrink-0" />
                  <div>
                    <p className="font-medium text-sm">Klant opnieuw draaien zonder JSON aanpassing</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Klant vrijmaken zonder de data te wijzigen. De huidige gegevens blijven intact.
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0 ml-auto" />
                </button>
                <button
                  onClick={() => setJsonAanpassenStep('download')}
                  className="flex items-start gap-3 rounded-lg border border-green-600 p-4 text-left hover:bg-green-50 transition-colors"
                >
                  <FileJson className="h-5 w-5 mt-0.5 text-green-700 shrink-0" />
                  <div>
                    <p className="font-medium text-sm text-green-800">JSON aanpassen + vrijmaken</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Download de huidige JSON, pas hem aan en upload hem terug. Daarna lock je de klant opnieuw en wordt het bestand opnieuw aangemaakt op de server. Let op dit duurt altijd even!
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 mt-0.5 text-green-700 shrink-0 ml-auto" />
                </button>
              </div>
              <div className="flex justify-end pt-2">
                <Button variant="ghost" size="sm" onClick={closeJsonModal}>Annuleren</Button>
              </div>
            </div>
          )}

          {/* Stap: unlocking */}
          {jsonAanpassenStep === 'unlocking' && (
            <div className="flex flex-col items-center justify-center py-8 gap-3">
              <RefreshCw className="h-6 w-6 animate-spin text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                {jsonAanpassenMode === 'pending' ? 'Klant wordt ontgrendeld...' : 'Klant wordt vrijgemaakt...'}
              </p>
            </div>
          )}

          {/* Stap: download */}
          {jsonAanpassenStep === 'download' && (
            <div className="space-y-4 pt-2">
              <div className="text-sm text-muted-foreground space-y-1">
                <p className="font-medium text-foreground">
                  Stap 1 van {jsonAanpassenMode === 'pending' ? '2' : '3'} — Download de huidige data
                </p>
                <p>Download het CSV bestand, open het in Excel, pas de waardes aan in de <strong className="text-foreground">Waarde</strong> kolom, en ga daarna naar de volgende stap om het te uploaden.</p>
                <p className="text-xs">Verwijder geen rijen en wijzig de veldnamen in de eerste kolom niet.</p>
              </div>
              <Button
                onClick={downloadDesignJson}
                className="w-full"
                variant="outline"
              >
                <Download className="h-4 w-4 mr-2" />
                Download als CSV (Excel)
              </Button>
              <div className="flex justify-between pt-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => jsonAanpassenMode === 'pending' ? closeJsonModal() : setJsonAanpassenStep('choice')}
                >
                  <ArrowLeft className="h-4 w-4 mr-1" /> {jsonAanpassenMode === 'pending' ? 'Annuleren' : 'Terug'}
                </Button>
                <Button onClick={() => setJsonAanpassenStep('upload')} size="sm">
                  Volgende stap <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </div>
          )}

          {/* Stap: upload */}
          {jsonAanpassenStep === 'upload' && (
            <div className="space-y-4 pt-2">
              <div className="text-sm text-muted-foreground space-y-1">
                <p className="font-medium text-foreground">
                  Stap 2 van {jsonAanpassenMode === 'pending' ? '2' : '3'} — Upload het aangepaste bestand
                </p>
                <p>Selecteer het gewijzigde .csv bestand (of .json). Controleer de preview en bevestig de upload.</p>
              </div>
              <div className="flex items-center gap-2">
                <label className="flex-1">
                  <div className="flex items-center gap-2 cursor-pointer rounded-md border border-dashed border-border px-4 py-3 hover:bg-muted/50 transition-colors">
                    <Upload className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">Kies .csv bestand (of .json)...</span>
                  </div>
                  <input
                    type="file"
                    accept=".csv,.json"
                    className="hidden"
                    onChange={handleJsonFileUpload}
                  />
                </label>
              </div>
              {jsonUploadError && (
                <p className="text-xs text-red-600 flex items-center gap-1">
                  <AlertTriangle className="h-3 w-3" /> {jsonUploadError}
                </p>
              )}
              {jsonNewData && (
                <div className="space-y-2">
                  <p className="text-xs text-green-700 flex items-center gap-1">
                    <CheckCircle className="h-3 w-3" /> Bestand geladen — {Object.keys(jsonNewData).length} velden
                  </p>
                  <pre className="max-h-48 overflow-y-auto rounded-md bg-muted p-3 text-xs leading-relaxed whitespace-pre-wrap break-all">
                    {JSON.stringify(jsonNewData, null, 2)}
                  </pre>
                </div>
              )}
              <div className="flex justify-between pt-2">
                <Button variant="ghost" size="sm" onClick={() => setJsonAanpassenStep('download')}>
                  <ArrowLeft className="h-4 w-4 mr-1" /> Terug
                </Button>
                <Button
                  onClick={submitJsonUpdate}
                  disabled={!jsonNewData}
                  className="bg-green-700 hover:bg-green-800 text-white"
                  size="sm"
                >
                  <CheckCircle className="h-4 w-4 mr-1" />
                  {jsonAanpassenMode === 'pending' ? 'Bevestig en opslaan' : 'Bevestig en vrijmaken'}
                </Button>
              </div>
            </div>
          )}

          {/* Stap: submitting */}
          {jsonAanpassenStep === 'submitting' && (
            <div className="flex flex-col items-center justify-center py-8 gap-3">
              <RefreshCw className="h-6 w-6 animate-spin text-green-700" />
              <p className="text-sm text-muted-foreground">
                {jsonAanpassenMode === 'pending'
                  ? 'JSON wordt bijgewerkt...'
                  : 'JSON wordt bijgewerkt en klant wordt vrijgemaakt...'}
              </p>
            </div>
          )}

          {/* Stap: done */}
          {jsonAanpassenStep === 'done' && (
            <div className="space-y-4 pt-2">
              <div className="flex items-start gap-3 rounded-lg bg-green-50 border border-green-200 p-4">
                <CheckCircle className="h-5 w-5 text-green-700 shrink-0 mt-0.5" />
                <div>
                  {jsonAanpassenMode === 'pending' ? (
                    <>
                      <p className="font-medium text-sm text-green-800">JSON is bijgewerkt</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        De formulierdata is opgeslagen. Vergrendel de klant wanneer je klaar bent.
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="font-medium text-sm text-green-800">Klant is vrijgemaakt</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Design status blijft <strong>goedgekeurd</strong>. Barcodes en bestanden zijn ongewijzigd.
                      </p>
                    </>
                  )}
                </div>
              </div>
              {jsonAanpassenMode === 'approved' && (
                <p className="text-sm text-muted-foreground">
                  Vergrendel de klant wanneer je klaar bent met de aanpassingen.
                </p>
              )}
              <div className="flex justify-between pt-2">
                <Button variant="ghost" size="sm" onClick={closeJsonModal}>
                  Sluiten
                </Button>
                <Button
                  onClick={lockFromModal}
                  className="bg-orange-600 hover:bg-orange-700 text-white"
                  size="sm"
                >
                  <Lock className="h-4 w-4 mr-1" /> Vergrendelen
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteConfirmClient} onOpenChange={(open) => !open && setDeleteConfirmClient(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="h-5 w-5" />
              Klant Volledig Verwijderen
            </AlertDialogTitle>
            <AlertDialogDescription className="text-base">
              <span className="block mb-2">
                Weet je zeker dat je <strong className="text-foreground">{deleteConfirmClient?.name}</strong> ({deleteConfirmClient?.email}) volledig wilt verwijderen?
              </span>
              <span className="block text-red-600 font-medium">
                Dit verwijdert alle gegevens inclusief:
              </span>
              <ul className="list-disc list-inside mt-2 space-y-1 text-muted-foreground">
                <li>Formuliergegevens en design instellingen</li>
                <li>Klantenbestand records</li>
                <li>Barcodes en labels</li>
                <li>WebDAV bestanden en mappen</li>
              </ul>
              <span className="block mt-3 font-semibold text-red-600">
                Deze actie kan niet ongedaan worden gemaakt!
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuleren</AlertDialogCancel>
            <AlertDialogAction
              onClick={deleteClient}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Definitief Verwijderen
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}