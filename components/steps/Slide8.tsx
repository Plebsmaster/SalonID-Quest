"use client"

import React, { useState, useRef, useEffect } from "react"
import { SlideContainer } from "@/components/ui/slide-container"
import { useWizard } from "@/lib/form/wizard-context"

// Interfaces voor datastructuur
interface Color {
  code: string
  name: string
  hex: string
}
interface Product {
  id: string
  name: string
}
type ColorMode = "variation" | "uniform"

// Specific product IDs that are used in the color mapping
type ProductId = 
  | "repair-shampoo" | "repair-conditioner"
  | "color-shampoo" | "color-conditioner"
  | "no-yellow-shampoo" | "no-yellow-conditioner"
  | "curly-shampoo" | "curly-conditioner"
  | "haarserum" | "leave-in-conditioner"
  | "men-shampoo" | "hairspray" | "volume-mousse"
  | "dry-shampoo" | "volume-gel" | "fiber-paste"
  | "texture-paste" | "control-cream"

// Type for product color mappings (productId -> colorCode)
// Using Record instead of Partial to allow string indexing while maintaining type safety
type ProductColorMap = Record<string, string>

// Interface voor de props
interface Slide8Props {
  onBack: () => void
  onNext: () => void
}

const pairings: Record<string, string> = {
  "repair-conditioner": "repair-shampoo",
  "color-conditioner": "color-shampoo",
  "no-yellow-conditioner": "no-yellow-shampoo",
  "curly-conditioner": "curly-shampoo"
}
const maskPairings: Record<string, string> = {
  "repair-mask": "repair-conditioner",
  "color-mask": "color-conditioner", 
  "curly-mask": "curly-conditioner"
}

const paletteMapping = {
  "signature-intense": "elevated-classics",
  "dynamic-deep": "vibrant-bold",
  "earthen-rich": "organic-warm",
  "prestige-dark": "modern-luxury",
  "classic-light": "elevated-classics",
  "vibrant-pop": "vibrant-bold",
  "natural-soft": "organic-warm",
  "luxe-glow": "modern-luxury",
}

export default function Slide8({ onBack, onNext }: Slide8Props) {
  // === STATE MANAGEMENT ===
  const [selectedPalette, setSelectedPalette] = useState<string | null>(null)
  const [productColors, setProductColors] = useState<ProductColorMap>({})
  const [variationColors, setVariationColors] = useState<ProductColorMap>({})
  const [expandedProduct, setExpandedProduct] = useState<string | null>(null)
  const [colorMode, setColorMode] = useState<ColorMode>("variation")
  const [isMobile, setIsMobile] = useState(false)
  const pickerRef = useRef<HTMLDivElement | null>(null)
  const step2Ref = useRef<HTMLDivElement | null>(null)
  
  // === TEMPLATE 3 STATE ===
  const [textColorChoice, setTextColorChoice] = useState<'white' | 'black' | null>(null)

  const { formData, updateFormData } = useWizard()
  
  // === TEMPLATE 3 DETECTION ===
  const isTemplate3 = formData.elegantStyle === 'elegant3' || formData.modernStyle === 'modern3'
  
  // === MOBILE DETECTION ===
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768) // md breakpoint
    }
    
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])
  
  // === INITIALIZE STATE FROM FORMDATA ===
  useEffect(() => {
    // Initialize selectedPalette from formData when component mounts
    if (formData.colorPalette && formData.colorPalette !== selectedPalette) {
      setSelectedPalette(formData.colorPalette)
    }
    
    // Initialize productColors from formData
    if (formData.productColors && Object.keys(formData.productColors).length > 0) {
      setProductColors(formData.productColors)
      setVariationColors(formData.productColors)
    }
    
    // Initialize textColorChoice for Template 3
    if (isTemplate3 && formData.textColor) {
      setTextColorChoice(formData.textColor as 'white' | 'black')
    }
  }, []) // Empty deps - only run on mount
  
  // === SYNC STATE TO FORMDATA ===
  // This ensures formData is always in sync with local state for schema validation
  useEffect(() => {
    const updates: Record<string, any> = {}
    
    // Sync selectedPalette to formData.colorPalette
    if (selectedPalette && formData.colorPalette !== selectedPalette) {
      updates.colorPalette = selectedPalette
    }
    
    // Sync textColorChoice to formData.textColor for Template 3
    if (isTemplate3 && textColorChoice && formData.textColor !== textColorChoice) {
      updates.textColor = textColorChoice
    }
    
    // Sync productColors to formData.productColors
    if (Object.keys(productColors).length > 0 && 
        JSON.stringify(formData.productColors) !== JSON.stringify(productColors)) {
      updates.productColors = productColors
    }
    
    // Only update if there are actual changes
    if (Object.keys(updates).length > 0) {
      updateFormData(updates as Partial<FormData>)
    }
  }, [selectedPalette, textColorChoice, productColors, isTemplate3])
  
  // 🚀 PHASE 3: Enhanced Validation & UX State  
  const isStep1Complete = isTemplate3 ? textColorChoice !== null : true
  const isStep2Complete = selectedPalette !== null
  const canProceedToNext = !isTemplate3 || (isStep1Complete && isStep2Complete)

  // === DATA DEFINITIONS ===
  const whiteTextPalettes = {
    "elevated-classics": {
      name: "Signature Intense",
      colors: [
        { code: "PANTONE 316 C", name: "Rich Teal", hex: "#004751" },
        { code: "PANTONE 303 C", name: "Lighter Teal", hex: "#00293a" },
        { code: "PANTONE 188 C", name: "Classic Red", hex: "#78252f" },
        { code: "PANTONE 187 C", name: "Bright Red", hex: "#a9202e" },
        { code: "PANTONE 2695 C", name: "Deep Violet", hex: "#2c1b47" },
        { code: "PANTONE 2685 C", name: "Violet", hex: "#35256c" },
        { code: "PANTONE 476 C", name: "Copper Brown", hex: "#50362a" },
        { code: "PANTONE 7589 C", name: "Bronze", hex: "#5d4739" },
        { code: "PANTONE 282 C", name: "Classic Navy", hex: "#071f41" },
        { code: "PANTONE 288 C", name: "Royal Blue", hex: "#1b376c" },
        { code: "PANTONE 440 C", name: "Steel Green", hex: "#362e2d" },
        { code: "PANTONE 431 C", name: "Slate Gray", hex: "#596670" },
        { code: "PANTONE 432 C", name: "Charcoal", hex: "#323f49" },
      ],
    },
    "vibrant-bold": {
      name: "Dynamic Deep",
      colors: [
        { code: "PANTONE 3292 C", name: "Deep Aqua", hex: "#005851" },
        { code: "PANTONE 3282 C", name: "Aqua", hex: "#00847b" },
        { code: "PANTONE 235 C", name: "Deep Berry", hex: "#851d56" },
        { code: "PANTONE 234 C", name: "Berry", hex: "#a32168" },
        { code: "PANTONE 2607 C", name: "Vibrant Purple", hex: "#4f2874" },
        { code: "PANTONE 2597 C", name: "Bright Purple", hex: "#5a2c85" },
        { code: "PANTONE 174 C", name: "Vibrant Orange", hex: "#983a22" },
        { code: "PANTONE 173 C", name: "Orange", hex: "#d04828" },
        { code: "PANTONE 3015 C", name: "Ocean Blue", hex: "#006394" },
        { code: "PANTONE 3005 C", name: "Bright Blue", hex: "#0076bb" },
        { code: "PANTONE 296 C", name: "Deep Navy", hex: "#071c2b" },
        { code: "PANTONE 187 C", name: "Bright Red", hex: "#a9202e" },  
      ],
    },
    "organic-warm": {
      name: "Earthen Rich",
      colors: [
        { code: "PANTONE 448 C", name: "Dark Olive", hex: "#4b412b" },
        { code: "PANTONE 7764 C", name: "Olive", hex: "#535236" },
        { code: "PANTONE 7623 C", name: "Terracotta", hex: "#8e2a2c" },
        { code: "PANTONE 7595 C", name: "Spice", hex: "#6d3d30" },
        { code: "PANTONE 5115 C", name: "Aubergine", hex: "#522a44" },
        { code: "PANTONE 5125 C", name: "Plum", hex: "#6b3c5f" },
        { code: "PANTONE 4975 C", name: "Dark Chocolate", hex: "#3f2020" },
        { code: "PANTONE 1817 C", name: "Sienna", hex: "#653435" },
        { code: "PANTONE 357 C", name: "Forest Green", hex: "#1a5734" },
        { code: "PANTONE 349 C", name: "Rich Green", hex: "#006939" },
        { code: "PANTONE 476 C", name: "Copper Brown", hex: "#50362a" },
      ],
    },
    "modern-luxury": {
      name: "Prestige Dark",
      colors: [
        { code: "PANTONE 5467 C", name: "Slate Green", hex: "#183330" },
        { code: "PANTONE 5477 C", name: "Muted Slate", hex: "#3d5c59" },
        { code: "PANTONE 209 C", name: "Wine Red", hex: "#71273d" },
        { code: "PANTONE 208 C", name: "Muted Wine", hex: "#891f42" },
        { code: "PANTONE 2767 C", name: "Midnight Blue", hex: "#0e284b" },
        { code: "PANTONE 534 C", name: "Indigo Gray", hex: "#18355e" },
        { code: "PANTONE Warm Gray 11 C", name: "Dark Taupe", hex: "#6d625a" },
        { code: "PANTONE Warm Gray 10 C", name: "Taupe", hex: "#786d66" },
        { code: "PANTONE 432 C", name: "Charcoal Gray", hex: "#323f49" },
        { code: "PANTONE 431 C", name: "Slate Gray", hex: "#596670" },
        { code: "PANTONE Black 6 C", name: "Matte Black", hex: "#101922" },
        { code: "PANTONE Cool Gray 11 C", name: "Gunmetal", hex: "#52565b" },
      ],
    },
  };

  const blackTextPalettes = {
    "elevated-classics": {
      name: "Classic Light",
      colors: [
        { code: "PANTONE 3375 C", name: "Aqua Mint", hex: "#7fccb7" },
        { code: "PANTONE 9443 C", name: "Pale Mint", hex: "#b5d3de" },
        { code: "PANTONE 692 C", name: "Soft Pink", hex: "#e1bdc1" },
        { code: "PANTONE 9260 C", name: "Pale Pink", hex: "#f3dcd9" },
        { code: "PANTONE 652 C", name: "Cool Lilac", hex: "#7a9ac0" },
        { code: "PANTONE 651 C", name: "Pale Lilac", hex: "#a4bad5" },
        { code: "PANTONE 7502 C", name: "Warm Sand", hex: "#ceb787" },
        { code: "PANTONE 9163 C", name: "Ivory", hex: "#d6ceba" },
        { code: "PANTONE 5513 C", name: "Sky Blue", hex: "#a6c5c9" },
        { code: "PANTONE 5523 C", name: "Pale Blue", hex: "#b2cccf" },
        { code: "PANTONE Cool Gray 5 C", name: "Classic Gray", hex: "#afb2b3" },
        { code: "PANTONE Cool Gray 3 C", name: "Light Gray", hex: "#c6c7c7" },
        { code: "PANTONE 7527 C", name: "Clean Stone", hex: "#d4d1c4" },
      ],
    },
    "vibrant-bold": {
      name: "Vibrant Pop",
      colors: [
        { code: "PANTONE 375 C", name: "Lime Green", hex: "#92c83e" },
        { code: "PANTONE 373 C", name: "Pale Lime", hex: "#cadf82" },
        { code: "PANTONE 219 C", name: "Hot Pink", hex: "#de1983" },
        { code: "PANTONE 218 C", name: "Bright Pink", hex: "#e36da9" },
        { code: "PANTONE 2655 C", name: "Bright Lavender", hex: "#8f78b7" },
        { code: "PANTONE 2582 C", name: "Lavender", hex: "#9b58a3" },
        { code: "PANTONE 137 C", name: "Golden Yellow", hex: "#f8a11d" },
        { code: "PANTONE 1205 C", name: "Pale Yellow", hex: "#f6de8d" },
        { code: "PANTONE 306 C", name: "Vibrant Aqua", hex: "#00b1e2" },
        { code: "PANTONE 3105 C", name: "Light Aqua", hex: "#65cadb" },
        { code: "PANTONE 291 C", name: "Ice Blue", hex: "#96c9ea" },
        { code: "PANTONE 1777 C", name: "Coral Pink", hex: "#ef637d" },
        { code: "PANTONE 108 C", name: "Bright Yellow", hex: "#fbd903" },
      ],
    },
    "organic-warm": {
      name: "Natural Soft",
      colors: [
        { code: "PANTONE 5773 C", name: "Sage Green", hex: "#888f65" },
        { code: "PANTONE 5793 C", name: "Pale Sage", hex: "#b1b796" },
        { code: "PANTONE 7514 C", name: "Warm Peach", hex: "#d4a286" },
        { code: "PANTONE 7506 C", name: "Light Peach", hex: "#eed9b2" },
        { code: "PANTONE 245 C", name: "Warm Lilac", hex: "#cd82b7" },
        { code: "PANTONE 243 C", name: "Pale Warm Lilac", hex: "#e3b7d5" },
        { code: "PANTONE 157 C", name: "Terracotta", hex: "#ee9f54" },
        { code: "PANTONE 155 C", name: "Light Terracotta", hex: "#f0d09f" },
        { code: "PANTONE 5855 C", name: "Soft Olive", hex: "#beba87" },
        { code: "PANTONE 5875 C", name: "Pale Olive", hex: "#d0cc9e" },
      ],
    },
    "modern-luxury": {
      name: "Luxe Glow",
      colors: [
        { code: "PANTONE 9161 C", name: "Champagne", hex: "#e6d9b9" },
        { code: "PANTONE 9160 C", name: "Light Champagne", hex: "#f2e2c0" },
        { code: "PANTONE 488 C", name: "Rose Gold Sim.", hex: "#ecb8a8" },
        { code: "PANTONE 9282 C", name: "Pale Rose Gold", hex: "#edd9da" },
        { code: "PANTONE Warm Gray 3 C", name: "Warm Taupe", hex: "#bdb6af" },
        { code: "PANTONE Warm Gray 1 C", name: "Light Taupe", hex: "#d5d1cb" },
        { code: "PANTONE 9020 C", name: "Pale Gold Sim.", hex: "#ebebc7" },
        { code: "PANTONE 9060 C", name: "Lighter Gold/Ivory", hex: "#eeeed8" },
        { code: "PANTONE 7527 C", name: "Clean Stone", hex: "#d4d1c4" },
        { code: "White**", name: "Minimalist White", hex: "#fffbfd" },
        { code: "PANTONE 7535 C", name: "Warm Stone Gray", hex: "#b5af9c" },
      ],
    },
  }
  const allColorPalettes: Record<string, { name: string; colors: Color[] }> = {
    "signature-intense": whiteTextPalettes["elevated-classics"],
    "dynamic-deep": whiteTextPalettes["vibrant-bold"],
    "earthen-rich": whiteTextPalettes["organic-warm"],
    "prestige-dark": whiteTextPalettes["modern-luxury"],
    "classic-light": blackTextPalettes["elevated-classics"],
    "vibrant-pop": blackTextPalettes["vibrant-bold"],
    "natural-soft": blackTextPalettes["organic-warm"],
    "luxe-glow": blackTextPalettes["modern-luxury"],
  }
  const whiteTextDefaults = {
    "elevated-classics": {
      "repair-shampoo": "PANTONE 316 C",
      "repair-conditioner": "PANTONE 303 C",
      "repair-mask": "PANTONE 303 C",
      "color-shampoo": "PANTONE 188 C",
      "color-conditioner": "PANTONE 187 C",
      "color-mask": "PANTONE 187 C",
      "no-yellow-shampoo": "PANTONE 2695 C",
      "no-yellow-conditioner": "PANTONE 2685 C",
      "curly-shampoo": "PANTONE 476 C",
      "curly-conditioner": "PANTONE 7589 C",
      "curly-mask": "PANTONE 7589 C",
      "haarserum": "PANTONE 282 C",
      "leave-in-conditioner": "PANTONE 288 C",
      "men-shampoo": "PANTONE 440 C",
      "hairspray": "PANTONE 431 C",
      "volume-mousse": "PANTONE 288 C",
      "dry-shampoo": "PANTONE 2685 C",
      "volume-gel": "PANTONE 303 C",
      "fiber-paste": "PANTONE 432 C",
      "texture-paste": "PANTONE 282 C",
      "control-cream": "PANTONE 187 C",
    },
    "vibrant-bold": {
      "repair-shampoo": "PANTONE 3292 C",
      "repair-conditioner": "PANTONE 3282 C",
      "repair-mask": "PANTONE 3282 C",
      "color-shampoo": "PANTONE 235 C",
      "color-conditioner": "PANTONE 234 C",
      "color-mask": "PANTONE 234 C",
      "no-yellow-shampoo": "PANTONE 2607 C",
      "no-yellow-conditioner": "PANTONE 2597 C",
      "curly-shampoo": "PANTONE 174 C",
      "curly-conditioner": "PANTONE 173 C",
      "curly-mask": "PANTONE 173 C",
      "haarserum": "PANTONE 3015 C",
      "leave-in-conditioner": "PANTONE 3005 C",
      "men-shampoo": "PANTONE 296 C",
        "hairspray": "PANTONE 187 C",
      "volume-mousse": "PANTONE 3005 C",
      "dry-shampoo": "PANTONE 3282 C",
      "volume-gel": "PANTONE 234 C",
      "fiber-paste": "PANTONE 174 C",
      "texture-paste": "PANTONE 2607 C",
      "control-cream": "PANTONE 3015 C",
    },
    "organic-warm": {
      "repair-shampoo": "PANTONE 448 C",
      "repair-conditioner": "PANTONE 7764 C",
      "repair-mask": "PANTONE 7764 C",
      "color-shampoo": "PANTONE 7623 C",
      "color-conditioner": "PANTONE 7595 C",
      "color-mask": "PANTONE 7595 C",
      "no-yellow-shampoo": "PANTONE 5115 C",
      "no-yellow-conditioner": "PANTONE 5125 C",
      "curly-shampoo": "PANTONE 4975 C",
      "curly-conditioner": "PANTONE 1817 C",
      "curly-mask": "PANTONE 1817 C",
      "haarserum": "PANTONE 357 C",
      "leave-in-conditioner": "PANTONE 349 C",
      "men-shampoo": "PANTONE 4975 C",
        "hairspray": "PANTONE 1817 C",
      "volume-mousse": "PANTONE 7595 C",
      "dry-shampoo": "PANTONE 7764 C",
      "volume-gel": "PANTONE 349 C",
      "fiber-paste": "PANTONE 476 C",
      "texture-paste": "PANTONE 448 C",
      "control-cream": "PANTONE 7623 C",
    },
    "modern-luxury": {
      "repair-shampoo": "PANTONE 5467 C",
      "repair-conditioner": "PANTONE 5477 C",
      "repair-mask": "PANTONE 5477 C",
      "color-shampoo": "PANTONE 209 C",
      "color-conditioner": "PANTONE 208 C",
      "color-mask": "PANTONE 208 C",
      "no-yellow-shampoo": "PANTONE 2767 C",
      "no-yellow-conditioner": "PANTONE 534 C",
      "curly-shampoo": "PANTONE Warm Gray 11 C",
      "curly-conditioner": "PANTONE Warm Gray 10 C",
      "curly-mask": "PANTONE Warm Gray 10 C",
      "haarserum": "PANTONE 432 C",
      "leave-in-conditioner": "PANTONE 431 C",
      "men-shampoo": "PANTONE Black 6 C",
        "hairspray": "PANTONE Black 6 C",
      "volume-mousse": "PANTONE Warm Gray 10 C",
      "dry-shampoo": "PANTONE 432 C",
      "volume-gel": "PANTONE 5477 C",
      "fiber-paste": "PANTONE Cool Gray 11 C",
      "texture-paste": "PANTONE Black 6 C",
      "control-cream": "PANTONE 209 C",
    },
  }
  const blackTextDefaults = {
    "elevated-classics": {
      "repair-shampoo": "PANTONE 3375 C",
      "repair-conditioner": "PANTONE 9443 C",
      "repair-mask": "PANTONE 9443 C",
      "color-shampoo": "PANTONE 692 C",
      "color-conditioner": "PANTONE 9260 C",
      "color-mask": "PANTONE 9260 C",
      "no-yellow-shampoo": "PANTONE 652 C",
      "no-yellow-conditioner": "PANTONE 651 C",
      "curly-shampoo": "PANTONE 7502 C",
      "curly-conditioner": "PANTONE 9163 C",
      "curly-mask": "PANTONE 9163 C",
      "haarserum": "PANTONE 5513 C",
      "leave-in-conditioner": "PANTONE 5523 C",
      "men-shampoo": "PANTONE Cool Gray 5 C",
        "hairspray": "PANTONE Cool Gray 3 C",
      "volume-mousse": "PANTONE 5513 C",
      "dry-shampoo": "PANTONE 651 C",
      "volume-gel": "PANTONE 3375 C",
      "fiber-paste": "PANTONE Cool Gray 5 C",
      "texture-paste": "PANTONE 7527 C",
      "control-cream": "PANTONE 692 C",
    },
    "vibrant-bold": {
      "repair-shampoo": "PANTONE 375 C",
      "repair-conditioner": "PANTONE 373 C",
      "repair-mask": "PANTONE 373 C",
      "color-shampoo": "PANTONE 219 C",
      "color-conditioner": "PANTONE 218 C",
      "color-mask": "PANTONE 218 C",
      "no-yellow-shampoo": "PANTONE 2655 C",
      "no-yellow-conditioner": "PANTONE 2582 C",
      "curly-shampoo": "PANTONE 137 C",
      "curly-conditioner": "PANTONE 1205 C",
      "curly-mask": "PANTONE 1205 C",
      "haarserum": "PANTONE 306 C",
      "leave-in-conditioner": "PANTONE 3105 C",
      "men-shampoo": "PANTONE 291 C",
        "hairspray": "PANTONE 1777 C",
      "volume-mousse": "PANTONE 306 C",
      "dry-shampoo": "PANTONE 108 C",
      "volume-gel": "PANTONE 375 C",
      "fiber-paste": "PANTONE 137 C",
      "texture-paste": "PANTONE 2655 C",
      "control-cream": "PANTONE 218 C",
    },
    "organic-warm": {
      "repair-shampoo": "PANTONE 5773 C",
      "repair-conditioner": "PANTONE 5793 C",
      "repair-mask": "PANTONE 5793 C",
      "color-shampoo": "PANTONE 7514 C",
      "color-conditioner": "PANTONE 7506 C",
      "color-mask": "PANTONE 7506 C",
      "no-yellow-shampoo": "PANTONE 245 C",
      "no-yellow-conditioner": "PANTONE 243 C",
      "curly-shampoo": "PANTONE 157 C",
      "curly-conditioner": "PANTONE 155 C",
      "curly-mask": "PANTONE 155 C",
      "haarserum": "PANTONE 5855 C",
      "leave-in-conditioner": "PANTONE 5875 C",
      "men-shampoo": "PANTONE 7502 C",
        "hairspray": "PANTONE 157 C",
      "volume-mousse": "PANTONE 7514 C",
      "dry-shampoo": "PANTONE 5793 C",
      "volume-gel": "PANTONE 5773 C",
      "fiber-paste": "PANTONE 7502 C",
      "texture-paste": "PANTONE 155 C",
      "control-cream": "PANTONE 5855 C",
    },
    "modern-luxury": {
      "repair-shampoo": "PANTONE 9161 C",
      "repair-conditioner": "PANTONE 9160 C",
      "repair-mask": "PANTONE 9160 C",
      "color-shampoo": "PANTONE 488 C",
      "color-conditioner": "PANTONE 9282 C",
      "color-mask": "PANTONE 9282 C",
      "no-yellow-shampoo": "PANTONE Warm Gray 3 C",
      "no-yellow-conditioner": "PANTONE Warm Gray 1 C",
      "curly-shampoo": "PANTONE 9020 C",
      "curly-conditioner": "PANTONE 9060 C",
      "curly-mask": "PANTONE 9060 C",
      "haarserum": "PANTONE 7527 C",
      "leave-in-conditioner": "White**",
      "men-shampoo": "PANTONE 7535 C",
        "hairspray": "White**",
      "volume-mousse": "PANTONE Warm Gray 1 C",
      "dry-shampoo": "PANTONE 9161 C",
      "volume-gel": "PANTONE 7527 C",
      "fiber-paste": "PANTONE 9020 C",
      "texture-paste": "PANTONE Warm Gray 3 C",
      "control-cream": "PANTONE 488 C",
    },
  }
  const productCategories: { name: string; products: Product[] }[] = [
    {
      name: "Shampoo",
      products: [
        { id: "repair-shampoo", name: "Repair Shampoo" },
        { id: "color-shampoo", name: "Color Shampoo" },
        { id: "no-yellow-shampoo", name: "No Yellow Shampoo" },
        { id: "curly-shampoo", name: "Curly Shampoo" },
        { id: "men-shampoo", name: "Men Shampoo" },
      ],
    },
    {
      name: "Conditioner / Mask",
      products: [
        { id: "repair-conditioner", name: "Repair Conditioner / Mask" },
        { id: "color-conditioner", name: "Color Conditioner / Mask" },
        { id: "no-yellow-conditioner", name: "No Yellow Conditioner / Mask" },
        { id: "curly-conditioner", name: "Curly Conditioner / Mask" },
        { id: "haarserum", name: "Haarserum" },
        { id: "leave-in-conditioner", name: "Leave-in Conditioner" },
      ],
    },
    {
      name: "Styling Aerosol",
      products: [
        { id: "hairspray", name: "Hairspray" },
        { id: "volume-mousse", name: "Volume Mousse" },
        { id: "dry-shampoo", name: "Dry Shampoo" },
      ],
    },
    {
      name: "Styling",
      products: [
        { id: "volume-gel", name: "Volume Gel" },
        { id: "fiber-paste", name: "Fiber Paste" },
        { id: "texture-paste", name: "Texture Paste" },
        { id: "control-cream", name: "Control Cream" },
      ],
    },
  ]

  // === HELPER FUNCTIES ===
  
  // 🚀 PHASE 1: Automatic Text Color Inference
  const inferTextColorFromPalette = (paletteId: string): 'white' | 'black' => {
    // White text palettes (dark backgrounds)
    const whiteTextPalettes = ['signature-intense', 'dynamic-deep', 'earthen-rich', 'prestige-dark']
    // Black text palettes (light backgrounds) 
    const blackTextPalettes = ['classic-light', 'vibrant-pop', 'natural-soft', 'luxe-glow']
    
    if (whiteTextPalettes.includes(paletteId)) {
      return 'white'
    } else if (blackTextPalettes.includes(paletteId)) {
      return 'black'
    }
    // Fallback (shouldn't happen with valid palettes)
    return 'white'
  }
  
  const isPaletteCompatibleWithTextColor = (paletteId: string, textColor: 'white' | 'black'): boolean => {
    const inferredColor = inferTextColorFromPalette(paletteId)
    return inferredColor === textColor
  }

  const getProductColor = (productId: string): Color | null => {
    const colorCode = productColors[productId]
    if (!colorCode) return null
    for (const palette of Object.values(allColorPalettes)) {
      const color = palette.colors.find((c) => c.code === colorCode)
      if (color) return color
    }
    return null
  }

  const syncUniformColors = (currentColors: ProductColorMap): ProductColorMap => {
    const syncedColors = { ...currentColors }
    Object.entries(pairings).forEach(([conditionerId, shampooId]) => {
      const shampooColor = syncedColors[shampooId]
      if (shampooColor) {
        syncedColors[conditionerId] = shampooColor
      }
    })
    Object.entries(maskPairings).forEach(([maskId, conditionerId]) => {
      const conditionerColor = syncedColors[conditionerId]
      if (conditionerColor) {
        syncedColors[maskId] = conditionerColor
      }
    })
    return syncedColors
  }

  // === HANDLERS ===
  const handlePaletteSelect = (paletteId: string) => {
    setSelectedPalette(paletteId)
    setExpandedProduct(null)

    // 🚀 PHASE 1: Auto-infer text color for Template 3 if not selected
    if (isTemplate3 && !textColorChoice) {
      const inferredTextColor = inferTextColorFromPalette(paletteId)
      setTextColorChoice(inferredTextColor)
      // Save the inferred text color to formData so it persists
      updateFormData({ textColor: inferredTextColor })
      console.log(`[Smart UX] Auto-inferred text color: ${inferredTextColor} for palette: ${paletteId}`)
    }

    const mappingKey = paletteMapping[paletteId as keyof typeof paletteMapping]
    if (!mappingKey) {
      return
    }
    const isLightPalette = ["classic-light", "vibrant-pop", "natural-soft", "luxe-glow"].includes(paletteId)
    const defaults = isLightPalette
      ? blackTextDefaults[mappingKey as keyof typeof blackTextDefaults]
      : whiteTextDefaults[mappingKey as keyof typeof whiteTextDefaults]

    if (defaults) {
      // Convert to ProductColorMap to ensure type compatibility
      let finalDefaults: ProductColorMap = { ...defaults }
      if (colorMode === "uniform") {
        finalDefaults = syncUniformColors(finalDefaults)
      }
      // Set both states to the new palette's defaults
      setProductColors(finalDefaults)
      setVariationColors({ ...defaults }) // Store the clean, original variation

      updateFormData({
        colorPalette: paletteId,
        productColors: finalDefaults,
      })
    } else {
      setProductColors({})
      setVariationColors({})
      updateFormData({
        colorPalette: paletteId,
        productColors: {},
      })
    }
    
    // 🚀 AUTO-SCROLL: Scroll to Step 2 products section after palette selection
    // Use requestAnimationFrame to ensure DOM is fully updated
    requestAnimationFrame(() => {
      setTimeout(() => {
        if (step2Ref.current) {
          if (isMobile) {
            // Mobile: Direct scroll to start
            step2Ref.current.scrollIntoView({ 
              behavior: 'smooth', 
              block: 'start' 
            })
          } else {
            // Desktop: Always provide gentle guidance to Step 2
            const rect = step2Ref.current.getBoundingClientRect()
            const currentScrollY = window.scrollY || document.documentElement.scrollTop
            const targetPosition = currentScrollY + rect.top - 80 // 80px breathing room
            
            window.scrollTo({
              top: Math.max(0, targetPosition),
              behavior: 'smooth'
            })
          }
        }
      }, 100) // Short delay for state updates
    })
  }

  const handleColorModeChange = (mode: ColorMode) => {
    if (mode === colorMode) return
    setColorMode(mode)
    setExpandedProduct(null)

    if (mode === "uniform") {
      // 1. Save the current colors as the 'variation' snapshot
      setVariationColors(productColors)
      // 2. Apply the uniform logic to the displayed colors
      setProductColors((currentColors: ProductColorMap) => syncUniformColors(currentColors))
    } else {
      // Switching back to 'variation'
      // 1. Restore the displayed colors from our snapshot
      setProductColors(variationColors)
    }
  }

  const handleProductClick = (productId: string) => {
    const isLocked = colorMode === "uniform" && pairings.hasOwnProperty(productId)
    if (isLocked) return
    
    const wasExpanded = expandedProduct === productId
    setExpandedProduct((current) => (current === productId ? null : productId))
    
    // 🚀 AUTO-SCROLL: Scroll to inline color picker on mobile when product is selected
    if (!wasExpanded && isMobile) {
      setTimeout(() => {
        // Find the inline color picker for this specific product
        const productElement = document.querySelector(`[data-product-id="${productId}"]`)
        if (productElement) {
          const pickerElement = productElement.parentElement?.querySelector('[data-mobile-picker="true"]')
          if (pickerElement) {
            pickerElement.scrollIntoView({ 
              behavior: 'smooth', 
              block: 'start',
              inline: 'nearest'
            })
          }
        }
      }, 100) // Small delay for DOM updates
    }
  }

  const handleColorChange = (productId: string, colorCode: string) => {
    const newProductColors = { ...productColors, [productId]: colorCode }

    if (colorMode === "uniform") {
      const correspondingConditioner = Object.keys(pairings).find((key) => pairings[key] === productId)
      if (correspondingConditioner) {
        newProductColors[correspondingConditioner] = colorCode
      }
    }

    Object.entries(maskPairings).forEach(([maskId, conditionerId]) => {
      if (productId === conditionerId) {
        newProductColors[maskId] = colorCode
      }
    })
    // Set the displayed colors
    setProductColors(newProductColors)

    updateFormData({ productColors: newProductColors })

    // If we are in variation mode, we MUST also update our snapshot.
    if (colorMode === "variation") {
      setVariationColors(newProductColors)
    }

    setExpandedProduct(null)
    
    // 🚀 AUTO-SCROLL: Scroll back to updated product after color selection
    setTimeout(() => {
      const productElement = document.querySelector(`[data-product-id="${productId}"]`)
      if (productElement) {
        if (isMobile) {
          // Mobile: Center the updated product for clear focus
          productElement.scrollIntoView({ 
            behavior: 'smooth', 
            block: 'center',
            inline: 'nearest'
          })
        } else {
          // Desktop: Calculate gentle scroll position with breathing room
          const rect = productElement.getBoundingClientRect()
          const targetPosition = window.scrollY + rect.top - 100 // 100px from top for comfortable viewing
          window.scrollTo({
            top: Math.max(0, targetPosition), // Ensure we don't scroll above page top
            behavior: 'smooth'
          })
        }
      }
    }, 100) // Small delay for DOM updates and color changes to reflect
  }

  // 🚀 RESET TO DEFAULTS FUNCTIONALITY
  const handleResetToDefaults = () => {
    if (!selectedPalette) return

    const mappingKey = paletteMapping[selectedPalette as keyof typeof paletteMapping]
    if (!mappingKey) return

    const isLightPalette = ["classic-light", "vibrant-pop", "natural-soft", "luxe-glow"].includes(selectedPalette)
    const defaults = isLightPalette
      ? blackTextDefaults[mappingKey as keyof typeof blackTextDefaults]
      : whiteTextDefaults[mappingKey as keyof typeof whiteTextDefaults]

    if (defaults) {
      // Convert to ProductColorMap to ensure type compatibility
      let resetDefaults: ProductColorMap = { ...defaults }
      
      if (colorMode === "uniform") {
        resetDefaults = syncUniformColors(resetDefaults)
      }

      // Reset both states to the palette's defaults
      setProductColors(resetDefaults)
      setVariationColors({ ...defaults }) // Store the clean, original variation

      updateFormData({
        productColors: resetDefaults,
      })

      console.log(`[Reset] Restored default colors for palette: ${selectedPalette}, mode: ${colorMode}`)
    }
  }

  // === TEMPLATE 3 HANDLERS ===
  const handleTextColorChoice = (choice: 'white' | 'black') => {
    setTextColorChoice(choice)
    
    // Save text color choice to formData
    updateFormData({ textColor: choice })
    
    // 🚀 PHASE 2: Smart State Preservation - Only clear incompatible selections
    if (selectedPalette) {
      const isCompatible = isPaletteCompatibleWithTextColor(selectedPalette, choice)
      
      if (isCompatible) {
        // ✅ Current palette is compatible with new text color - PRESERVE all selections
        console.log(`[Smart UX] Preserving compatible palette: ${selectedPalette} with text color: ${choice}`)
      } else {
        // ❌ Current palette is incompatible - only clear palette-related state
        console.log(`[Smart UX] Clearing incompatible palette: ${selectedPalette} for text color: ${choice}`)
        setSelectedPalette(null)
        setProductColors({})
        setVariationColors({})
        updateFormData({ 
          colorPalette: undefined,
          productColors: {},
          textColor: choice // Keep the text color even when clearing palette
        })
      }
    }
    // If no palette selected, just update text choice - no clearing needed
    
    // 🚀 NEW: Auto-scroll to step 2 on mobile after text color choice
    if (isMobile) {
      setTimeout(() => {
        if (step2Ref.current) {
          step2Ref.current.scrollIntoView({ 
            behavior: 'smooth', 
            block: 'start' 
          })
        } else {
          // If step2 isn't rendered yet (no palette selected), scroll to palette section
          const paletteSection = document.querySelector('[data-section="palette-selection"]')
          if (paletteSection) {
            paletteSection.scrollIntoView({ 
              behavior: 'smooth', 
              block: 'start' 
            })
          }
        }
      }, 300) // Small delay for state updates and palette filtering
    }
    
    // Note: textColorChoice is stored locally for Template 3 flow
    // The actual palette selection will be saved to form data as usual
  }

  const getFilteredPalettes = () => {
    if (!isTemplate3) {
      return allColorPalettes // Show all palettes for regular flow
    }
    
    // For Template 3: Show all palettes initially, then filter after text color choice
    if (!textColorChoice) {
      return allColorPalettes  // Show all 8 palettes initially for Template 3
    }
    
    // For Template 3, show only 4 palettes based on text color choice
    const paletteKeys = textColorChoice === 'white' 
      ? ['signature-intense', 'dynamic-deep', 'earthen-rich', 'prestige-dark'] // Dark palettes for white text
      : ['classic-light', 'vibrant-pop', 'natural-soft', 'luxe-glow'] // Light palettes for black text
    
    const filtered: Record<string, typeof allColorPalettes[keyof typeof allColorPalettes]> = {}
    paletteKeys.forEach(key => {
      if (allColorPalettes[key]) {
        filtered[key] = allColorPalettes[key]
      }
    })
    
    return filtered
  }

  // === RENDER FUNCTIES ===
  const ColorPicker = ({ productId }: { productId: string }) => {
    if (!selectedPalette) return null
    const availableColors = allColorPalettes[selectedPalette]?.colors || []
    const productName = productCategories.flatMap((cat) => cat.products).find((p) => p.id === productId)?.name || ""
    const useDarkText = ["classic-light", "vibrant-pop", "natural-soft", "luxe-glow"].includes(selectedPalette!)

    return (
      <div className="p-4 sm:p-5 bg-white rounded-xl shadow-2xl border border-gray-200 z-20">
        <div className="flex justify-between items-center mb-4">
          <h4 className="font-semibold text-gray-800 text-sm sm:text-base">
            Kies een kleur voor <span className="font-bold">{productName}</span>
          </h4>
          <button
            onClick={() => setExpandedProduct(null)}
            className="p-1.5 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
            title="Sluiten"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {availableColors.map((color) => {
            const isSelected = productColors[productId] === color.code
            const textColor = useDarkText ? "text-gray-800" : "text-white"
            return (
              <button
                key={color.code}
                onClick={() => handleColorChange(productId, color.code)}
                className={`relative flex flex-col justify-center items-center p-3 rounded-lg border-2 transition-all duration-200 transform hover:scale-105 min-h-[80px] ${isSelected ? "border-gray-800 ring-2 ring-gray-800 ring-offset-1 shadow-lg" : "border-gray-200 hover:border-gray-400"}`}
                style={{ backgroundColor: color.hex }}
                title={color.name}
              >
                <span className={`font-medium text-sm text-center ${textColor}`}>{color.name}</span>
                {isSelected && (
                  <div className="absolute top-2 right-2">
                    <div
                      className={`flex items-center justify-center w-5 h-5 rounded-full border-2 ${textColor === "text-gray-800" ? "border-gray-800" : "border-white"}`}
                    >
                      <div
                        className={`w-2.5 h-2.5 rounded-full ${textColor === "text-gray-800" ? "bg-gray-800" : "bg-white"}`}
                      ></div>
                    </div>
                  </div>
                )}
              </button>
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <SlideContainer width="ultraWide">
      <section>
        {/* === TEMPLATE 3 TEXT COLOR CHOICE === */}
        {isTemplate3 && (
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-6">
              <span className={`rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold transition-all ${
                isStep1Complete 
                  ? 'bg-green-600 text-white' 
                  : 'bg-gray-900 text-white'
              }`}>
                {isStep1Complete ? '✓' : '1'}
              </span>
              <h2 className={`font-semibold text-xl transition-colors ${
                isStep1Complete ? 'text-green-700' : 'text-gray-900'
              }`}>
                Kies jouw tekstkleur
                {isStep1Complete && (
                  <span className="ml-2 text-sm font-normal text-green-600">
                    ✓ Voltooid
                  </span>
                )}
                {!isStep1Complete && (
                  <span className="ml-2 text-sm font-normal text-red-600">
                    ⚠ Verplicht
                  </span>
                )}
              </h2>
            </div>
            <div className="max-w-2xl mb-8">
              <p className="text-gray-600 leading-relaxed">
                Omdat je template een gekleurde achtergrond heeft, is het belangrijk om de juiste tekstkleur te kiezen 
                voor optimale leesbaarheid. Kies tussen zwarte of witte tekst.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl mb-12">
              <button
                onClick={() => handleTextColorChoice('black')}
                className={`group relative overflow-hidden rounded-2xl p-8 bg-gradient-to-br from-gray-50 to-white border-2 transition-all duration-300 ${
                  textColorChoice === 'black' 
                    ? 'border-gray-900 ring-2 ring-gray-900 ring-offset-2' 
                    : 'border-gray-200 hover:border-gray-900 hover:shadow-lg'
                }`}
              >
                <div className="text-center">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-white border-2 border-gray-900 flex items-center justify-center">
                    <span className="text-2xl font-bold text-gray-900">Aa</span>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Zwarte tekst</h3>
                  <p className="text-sm text-gray-600">Voor lichte achtergronden</p>
                </div>
                {textColorChoice === 'black' && (
                  <div className="absolute top-3 right-3">
                    <div className="flex items-center justify-center w-6 h-6 rounded-full border-2 border-gray-900">
                      <div className="w-3 h-3 rounded-full bg-gray-900"></div>
                    </div>
                  </div>
                )}
              </button>
              
              <button
                onClick={() => handleTextColorChoice('white')}
                className={`group relative overflow-hidden rounded-2xl p-8 bg-gradient-to-br from-gray-800 to-gray-900 border-2 transition-all duration-300 ${
                  textColorChoice === 'white' 
                    ? 'border-white ring-2 ring-white ring-offset-2' 
                    : 'border-gray-700 hover:border-gray-500 hover:shadow-lg'
                }`}
              >
                <div className="text-center">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-900 border-2 border-white flex items-center justify-center">
                    <span className="text-2xl font-bold text-white">Aa</span>
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">Witte tekst</h3>
                  <p className="text-sm text-gray-300">Voor donkere achtergronden</p>
                </div>
                {textColorChoice === 'white' && (
                  <div className="absolute top-3 right-3">
                    <div className="flex items-center justify-center w-6 h-6 rounded-full border-2 border-white">
                      <div className="w-3 h-3 rounded-full bg-white"></div>
                    </div>
                  </div>
                )}
              </button>
            </div>
          </div>
        )}
        
        {/* === TEMPLATE 3 VALIDATION ALERT === */}
        {isTemplate3 && !canProceedToNext && (isStep1Complete || isStep2Complete) && (
          <div className="mb-8 p-4 bg-amber-50 border border-amber-200 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-5 h-5 text-amber-600">
                <svg fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <h3 className="text-amber-800 font-semibold">Voltooi beide stappen</h3>
            </div>
            <p className="text-amber-700 text-sm">
              {!isStep1Complete && !isStep2Complete && "Selecteer eerst een tekstkleur (stap 1) en daarna een kleurenpalet (stap 2) om door te gaan."}
              {!isStep1Complete && isStep2Complete && "Selecteer een tekstkleur (stap 1) om door te gaan."}
              {isStep1Complete && !isStep2Complete && "Selecteer een kleurenpalet (stap 2) om door te gaan."}
            </p>
          </div>
        )}
        
        {/* === PALETTE SELECTION === */}
        <div data-section="palette-selection" className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <span className={`rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold transition-all ${
                isStep2Complete 
                  ? 'bg-green-600 text-white' 
                  : (isTemplate3 && !isStep1Complete) 
                    ? 'bg-gray-400 text-white' 
                    : 'bg-gray-900 text-white'
              }`}>
                {isStep2Complete ? '✓' : (isTemplate3 ? '2' : '1')}
              </span>
              <h2 className={`font-semibold text-base leading-tight mb-1 transition-colors ${
                isStep2Complete 
                  ? 'text-green-700' 
                  : (isTemplate3 && !isStep1Complete) 
                    ? 'text-gray-400' 
                    : 'text-gray-900'
              }`}>
                {isTemplate3 ? 'Kies een Kleurenpalet' : 'Kies een Kleurenpalet'}
                {isStep2Complete && (
                  <span className="ml-2 text-sm font-normal text-green-600">
                    ✓ Voltooid
                  </span>
                )}
                {isTemplate3 && textColorChoice && !isStep2Complete && (
                  <span className="ml-2 text-sm font-normal text-gray-600">
                    ({textColorChoice === 'white' ? 'Witte tekst' : 'Zwarte tekst'} gekozen)
                  </span>
                )}
                {isTemplate3 && !isStep1Complete && (
                  <span className="ml-2 text-sm font-normal text-gray-400">
                    (Voltooi eerst stap 1)
                  </span>
                )}
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {Object.entries(getFilteredPalettes()).map(([paletteId, palette]) => {
              const isSelected = selectedPalette === paletteId
              const isLightPalette = ["classic-light", "vibrant-pop", "natural-soft", "luxe-glow"].includes(paletteId)
              // Keep palette-first auto-inference UX - no disabling needed
              return (
                <div
                  key={paletteId}
                  onClick={() => handlePaletteSelect(paletteId)}
                  className={`relative p-6 rounded-xl border cursor-pointer transition-all ${isSelected ? (isLightPalette ? "bg-white border-gray-900 ring-2 ring-gray-900" : "bg-gray-900 border-gray-900 text-white") : "bg-white border-gray-200 text-gray-800 hover:border-gray-400"}`}
                >
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="font-semibold text-base leading-tight mb-1">{palette.name}</h3>
                    {isSelected && (
                      <div className="flex items-center justify-center w-6 h-6 rounded-full border-2 border-current">
                        <div className="w-3 h-3 rounded-full bg-current"></div>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col items-center gap-4">
                    <div className="flex gap-2">
                      {palette.colors.slice(0, 5).map((c) => (
                        <div
                          key={c.hex}
                          className="w-7 h-7 rounded border"
                          style={{
                            backgroundColor: c.hex,
                            borderColor: isSelected ? (isLightPalette ? "#000" : "#4b5563") : "#f3f4f6",
                          }}
                        />
                      ))}
                    </div>
                    {isTemplate3 && (
                      <div
                        className={`py-1 px-3 rounded-full text-sm leading-tight ${isLightPalette ? "bg-gray-100 text-gray-800" : "bg-white text-gray-800"}`}
                      >
                        {isLightPalette ? "Zwarte tekst" : "Witte tekst"}
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* --- STAP 2: PAS PRODUCTEN AAN --- */}
        {selectedPalette && (
          <div ref={step2Ref} className="mt-16 pt-8 border-t border-gray-100">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6">
              <div className="flex items-center gap-2">
                <span className="bg-gray-900 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold">
                  2
                </span>
                <h2 className="font-semibold text-base leading-tight mb-1">Pas Producten aan (Optioneel)</h2>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center bg-gray-100 rounded-full p-1 shadow-inner">
                  <button
                    onClick={() => handleColorModeChange("variation")}
                    className={`px-4 py-1.5 text-sm leading-tight rounded-full ${colorMode === "variation" ? "bg-white text-black shadow" : "text-gray-500"}`}
                  >
                    Variatie
                  </button>
                  <button
                    onClick={() => handleColorModeChange("uniform")}
                    className={`px-4 py-1.5 text-sm leading-tight rounded-full ${colorMode === "uniform" ? "bg-white text-black shadow" : "text-gray-500"}`}
                  >
                    Uniform
                  </button>
                </div>
                <button
                  onClick={handleResetToDefaults}
                  className="px-4 py-1.5 text-sm leading-tight rounded-full bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 hover:border-blue-300 transition-colors"
                  title="Herstel standaard kleuren voor dit palet"
                >
                  Reset
                </button>
              </div>
            </div>

            <div className="bg-gray-50 text-black rounded-lg p-4 text-center mb-8 flex items-center justify-center gap-2">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                  clipRule="evenodd"
                />
              </svg>
              <p className="text-sm leading-tight">
                {colorMode === "variation"
                  ? "Standaardkleuren zijn toegepast. Klik op een product als je de kleur wilt wijzigen."
                  : "Standaardkleuren zijn toegepast. In Uniform modus nemen conditioners de kleur van de shampoo over (vergrendeld)."}
              </p>
            </div>

            {productCategories.map((category) => (
              <div key={category.name} className="mb-10">
                <div className="flex items-center gap-3 mb-4">
                  <h3 className="uppercase tracking-wider text-sm leading-tight"> {category.name}</h3>
                  <span className={`bg-gray-200 text-gray-600 text-sm leading-tight px-2 py-0.5 rounded-full`}>
                    {category.products.length} PRODUCTEN
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
                  {category.products.map((product) => {
                    const color = getProductColor(product.id)
                    const isLocked = colorMode === "uniform" && pairings.hasOwnProperty(product.id)
                    const isWhiteTextPalette = [
                      "signature-intense",
                      "dynamic-deep",
                      "earthen-rich",
                      "prestige-dark",
                    ].includes(selectedPalette!)

                    const textColorClass = isWhiteTextPalette ? "text-white" : "text-black"
                    const gearIconColorClass = isWhiteTextPalette ? "text-black" : "text-white"
                    const gearCircleColorClass = isWhiteTextPalette ? "bg-white" : "bg-black"
                    const lockIconColorClass = isWhiteTextPalette ? "text-black" : "text-white"
                    const lockCircleColorClass = isWhiteTextPalette ? "bg-white" : "bg-black"

                    return (
                      <React.Fragment key={product.id}>
                        <div className="relative" data-product-id={product.id}>
                          <div
                            onClick={() => handleProductClick(product.id)}
                            className={`min-h-[180px] w-full rounded-xl flex items-center justify-center p-5 shadow-lg transition-all transform relative ${
                              isLocked ? "cursor-not-allowed opacity-80" : "cursor-pointer hover:scale-105"
                            }`}
                            style={{ backgroundColor: color?.hex || "#e5e7eb" }}
                          >
                            <div className="absolute top-3 right-3">
                              {isLocked ? (
                                <div className={`p-1.5 rounded-full ${lockCircleColorClass}`}>
                                  <svg
                                    className={`w-4 h-4 ${lockIconColorClass}`}
                                    fill="currentColor"
                                    viewBox="0 0 20 20"
                                  >
                                    <path
                                      fillRule="evenodd"
                                      d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z"
                                      clipRule="evenodd"
                                    />
                                  </svg>
                                </div>
                              ) : (
                                <div className={`p-1.5 rounded-full ${gearCircleColorClass}`}>
                                  <svg
                                    className={`w-4 h-4 ${gearIconColorClass}`}
                                    fill="currentColor"
                                    viewBox="0 0 20 20"
                                  >
                                    <path
                                      fillRule="evenodd"
                                      d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372-.836 2.942.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z"
                                      clipRule="evenodd"
                                    />
                                  </svg>
                                </div>
                              )}
                            </div>

                            <div className="text-center">
                              <h4 className={`font-semibold text-base leading-tight mb-1 ${textColorClass}`}>
                                {product.name}
                              </h4>
                              <p className={`text-sm leading-tight ${textColorClass}`}>{color?.name || "Geen kleur"}</p>
                            </div>
                          </div>
                        </div>
                        
                        {/* 🚀 MOBILE: Inline ColorPicker after selected product */}
                        {isMobile && expandedProduct === product.id && (
                          <div className="col-span-2 sm:col-span-3 md:col-span-4 mt-4" data-mobile-picker="true">
                            <ColorPicker productId={product.id} />
                          </div>
                        )}
                      </React.Fragment>
                    )
                  })}
                </div>

                {/* 🚀 DESKTOP: ColorPicker after entire category (original behavior) */}
                {!isMobile && expandedProduct && category.products.some((p) => p.id === expandedProduct) && (
                  <div className="mt-6 col-span-full" ref={pickerRef}>
                    <ColorPicker productId={expandedProduct} />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </SlideContainer>
  )
}
