// FormData is now defined in lib/form/schema.ts as a single source of truth
export type { FormData } from './form/schema'

export interface Submission {
  id: string
  first_name: string
  last_name: string
  email: string
  phone: string | null
  style: string | null
  text_color: string | null
  color_palette: string | null
  color_mode: string | null
  ingredients: string[]
  product_colors: Record<string, string>
  is_active: boolean
  is_locked: boolean
  created_at: string
  updated_at: string
}

export interface ClientData {
  id: string
  email: string
  firstName: string
  lastName: string
  phone?: string
  company?: string
  address?: string
  city?: string
  zip?: string
  country?: string
  province?: string
  kvk_nummer?: string
  btw_nummer?: string
  shopify_customer_id?: string
  accepts_marketing?: boolean
}

export interface ValidationErrors {
  firstName?: string
  lastName?: string
  email?: string
  phone?: string
}

export interface ValidationState {
  firstName: "idle" | "valid" | "invalid"
  lastName: "idle" | "valid" | "invalid"
  email: "idle" | "valid" | "invalid"
  phone: "idle" | "valid" | "invalid"
}

export interface ApiResponse<T = any> {
  success: boolean
  message?: string
  data?: T
  error?: string
}
