"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Download, Lock, Unlock, LogOut, RefreshCw, Users, X } from "lucide-react"
import { useRouter } from "next/navigation"

interface Submission {
  id: string
  first_name: string
  last_name: string
  email: string
  phone: string
  created_at: string
  ingredients: any[]
  style: string
  text_color: string
  color_palette: string
  product_colors: any
  agree_terms: boolean
  subscribe_newsletter: boolean
  is_locked?: boolean
}

interface Client {
  id: string
  first_name: string
  last_name: string
  email: string
  phone: string
  created_at: string
  is_locked?: boolean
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
  const [showInactiveModal, setShowInactiveModal] = useState(false)
  const [inactiveClients, setInactiveClients] = useState<InactiveClient[]>([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const router = useRouter()
  const supabase = createClient()


  const fetchData = async () => {
    setLoading(true)
    console.log("[v0] AdminDashboard: Starting data fetch")

    try {
      const { data: ordersData } = await supabase
        .from("shopify_orders")
        .select("shopify_customer_id")

      const clientsWithOrdersSet = new Set<string>()
      ordersData?.forEach(order => {
        if (order.shopify_customer_id) {
          clientsWithOrdersSet.add(String(order.shopify_customer_id))
        }
      })
      setClientsWithOrders(clientsWithOrdersSet)
      console.log("[DEBUG] Unique shopify_customer_ids met orders:", Array.from(clientsWithOrdersSet))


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

      const filteredDesignsData = designsData?.filter(design => {
          const shopifyId = design.clients?.shopify_customer_id
          const shopifyIdString = shopifyId ? String(shopifyId) : null
          console.log("[DEBUG] Checking design for client:", design.clients?.email, "shopify_id:", shopifyIdString, "has orders:", clientsWithOrdersSet.has(shopifyIdString))
          return shopifyIdString && clientsWithOrdersSet.has(shopifyIdString)
      })

      const submissionsData = filteredDesignsData?.map((design: any) => ({
        id: design.id,
        created_at: design.created_at,
        updated_at: design.updated_at,
        email: design.clients?.email,
        first_name: design.clients?.first_name || design.data?.first_name,
        last_name: design.clients?.last_name || design.data?.last_name,
        phone: design.clients?.phone || design.data?.phone,
        style: design.data?.style || design.data?.Template,
        text_color: design.data?.text_color,
        color_palette: design.data?.color_palette,
        color_mode: design.data?.color_mode,
        ingredients: design.data?.ingredients || [],
        product_colors: design.data?.product_colors || {},
        is_locked: design.status === 'locked',
        agree_terms: design.data?.agree_terms || false,
        subscribe_newsletter: design.data?.subscribe_newsletter || false
      })) || []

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

  const toggleLockStatus = async (clientEmail: string, currentLockStatus: boolean) => {
    console.log("[DEBUG] toggleLockStatus called for:", clientEmail, "current status:", currentLockStatus)
    setActionLoading(clientEmail)
    try {
      const newLockStatus = !currentLockStatus
      console.log("[DEBUG] New lock status will be:", newLockStatus)

      const { error: clientError } = await supabase
        .from("clients")
        .update({ is_locked: newLockStatus })
        .eq("email", clientEmail)

      if (clientError) {
        console.error("[DEBUG] Client update error:", clientError)
        throw clientError
      }
      console.log("[DEBUG] Client update completed without error")

      const { data: verifyClient } = await supabase
        .from("clients")
        .select("email, is_locked")
        .eq("email", clientEmail)
        .single()

      console.log("[DEBUG] Verification - client is_locked is now:", verifyClient?.is_locked)

      const { data: client, error: clientFetchError } = await supabase
        .from("clients")
        .select("id")
        .eq("email", clientEmail)
        .single()

      if (clientFetchError) {
        console.error("[DEBUG] Client fetch error:", clientFetchError)
        throw clientFetchError
      }

      if (client) {
        const { error: designError } = await supabase
          .from("design_responses")
          .update({ status: newLockStatus ? 'locked' : 'editable' })
          .eq("client_id", client.id)

        if (designError) {
          console.error("[DEBUG] Design update error:", designError)
          throw designError
        }
        console.log("[DEBUG] Design update completed without error")

        const { data: verifyDesign } = await supabase
          .from("design_responses")
          .select("status")
          .eq("client_id", client.id)
          .single()

        console.log("[DEBUG] Verification - design status is now:", verifyDesign?.status)
      }

      console.log("[DEBUG] Updates successful, fetching fresh data")
      await fetchData()
    } catch (error) {
      console.error("[DEBUG] Error in toggleLockStatus:", error)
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

  const exportClientCSV = (clientEmail: string) => {
    const submission = submissions.find((s) => s.email === clientEmail)
    const client = clients.find((c) => c.email === clientEmail)

    if (!submission) return

    const csvData = [
      {
        "Client ID": client?.id || "",
        "First Name": submission.first_name,
        "Last Name": submission.last_name,
        Email: submission.email,
        Phone: submission.phone,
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
      },
    ]

    const headers = Object.keys(csvData[0])
    const csvContent = [
      headers.join(","),
      ...csvData.map((row) => headers.map((header) => `"${row[header as keyof typeof row]}"`).join(",")),
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute(
      "download",
      `salonid-client-${submission.first_name}-${submission.last_name}-${new Date().toISOString().split("T")[0]}.csv`,
    )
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
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-foreground mb-2">Dashboard</h2>
          <p className="text-muted-foreground">Manage client submissions and design responses</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Actieve Klanten</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{submissions.length}</div>
            </CardContent>
          </Card>
          <Card 
            className="cursor-pointer hover:bg-accent/50 transition-colors"
            onClick={showInactiveClientsModal}
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Ingevulde Vragenlijsten</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalDesignResponses}</div>
              <p className="text-xs text-muted-foreground mt-1">Klik voor inactieve klanten</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Locked Klanten</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {
                  submissions.filter((s) => {
                    const client = clients.find((c) => c.email === s.email)
                    return s.is_locked || client?.is_locked
                  }).length
                }
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Client Submissions</CardTitle>
            <CardDescription>View and manage all client registrations and design submissions</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Client</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Submitted</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {submissions.map((submission) => {
                  const client = clients.find((c) => c.email === submission.email)
                  const isLocked = submission.is_locked || client?.is_locked || false

                  return (
                    <TableRow key={submission.id}>
                      <TableCell className="font-medium">
                        {submission.first_name} {submission.last_name}
                      </TableCell>
                      <TableCell>{submission.email}</TableCell>
                      <TableCell>{submission.phone}</TableCell>
                      <TableCell>{new Date(submission.created_at).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Badge variant={isLocked ? "destructive" : "default"}>
                            {isLocked ? "Locked" : "Unlocked"}
                          </Badge>
                          {isLocked && <Lock className="h-4 w-4 text-destructive" />}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            onClick={() => exportClientCSV(submission.email)}
                            variant="outline"
                            size="sm"
                            className="flex items-center gap-1"
                          >
                            <Download className="h-3 w-3" />
                            CSV
                          </Button>
                          <Button
                            onClick={() => toggleLockStatus(submission.email, isLocked)}
                            disabled={actionLoading === submission.email}
                            variant={isLocked ? "outline" : "destructive"}
                            size="sm"
                            className="flex items-center gap-1"
                          >
                            {actionLoading === submission.email ? (
                              <RefreshCw className="h-3 w-3 animate-spin" />
                            ) : isLocked ? (
                              <Unlock className="h-3 w-3" />
                            ) : (
                              <Lock className="h-3 w-3" />
                            )}
                            {isLocked ? "Unlock" : "Lock"}
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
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
    </div>
  )
}