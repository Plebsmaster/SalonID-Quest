/**
 * Configuration-driven step definitions for consolidated slide components
 * This replaces hardcoded logic in individual slide components
 */

import type { FormData } from './schema'

// Type definitions for reusable component configurations
export interface StepConfig {
  id: string
  title: string
  subtitle?: string
  description?: string
}

export interface OptionConfig {
  key: string
  text: string
  dbValue?: string | null
  imageSrc?: string
  nextSlide?: string
  autoFillData?: Record<string, string>
}

export interface IconYesNoConfig extends StepConfig {
  type: 'icon-yes-no'
  dbColumn: string
  yesOption: {
    text: string
    dbValue: string
    nextSlide: string
    imageSrc?: string
  }
  noOption: {
    text: string
    dbValue: string
    nextSlide: string
    imageSrc?: string
  }
}

export interface IconGridConfig extends StepConfig {
  type: 'icon-grid'
  dbColumn: string
  nextSlide: string
  icons: Array<{
    key: string
    text: string
    dbValue: string
    imageSrc?: string
  }>
}

export interface ColorChoiceConfig extends StepConfig {
  type: 'color-choice'
  dbColumn: string
  contentType: 'warning' | 'simple'  // Controls content displayed
  nextSlide: string  // Auto-navigation target
  options: Array<{
    key: string
    text: string
    description?: string
    imageSrc: string
    alt?: string
  }>
}

export interface PantonePaletteConfig extends StepConfig {
  type: 'pantone-palette'
  styleContext: 'elegant' | 'modern'
  nextSlide: string
  productColumns: string[]
}

export type StepConfiguration = 
  | IconYesNoConfig 
  | IconGridConfig 
  | ColorChoiceConfig 
  | PantonePaletteConfig

// Configuration for context-aware steps
export const stepConfigurations: Record<string, StepConfiguration> = {
  // Icon Yes/No configurations  
  // Note: icon-choice is the registered step ID for Slide9 in Elegant path
  'icon-choice': {
    type: 'icon-yes-no',
    id: 'icon-choice',
    title: 'Wil je een icoon toevoegen?',
    subtitle: 'Kies of je een icoon wilt gebruiken voor je producten',
    dbColumn: 'Icoon ja/nee',  // Match original Slide9 field name
    yesOption: {
      text: 'Met icoon',
      dbValue: 'Met icoon',  // Match original Slide9 value
      nextSlide: 'icon-selection'  // Use correct step ID
    },
    noOption: {
      text: 'Zonder icoon',
      dbValue: 'Zonder icoon',  // Match original Slide9 value
      nextSlide: 'slide21'  // According to doc, should go to slide21 after icon choice
    }
  },
  
  // REMOVED: slide19 - consolidated into icon-choice-unified
  // Old config kept commented for reference
  // 'slide19': { ... },

  // Icon Grid configurations (context-dependent)
  // Note: icon-selection is the registered step ID for Slide10 in Elegant path
  'icon-selection': {
    type: 'icon-grid',
    id: 'icon-selection',
    title: 'Kies je icoon',
    subtitle: 'Selecteer een icoon voor de Elegant stijl',
    dbColumn: 'Icoon',
    nextSlide: 'slide21',  // According to doc, goes to slide21 after icon selection
    icons: [
      { key: 'icon16', text: 'Icoon 16', dbValue: 'Icoon 16' },
      { key: 'icon17', text: 'Icoon 17', dbValue: 'Icoon 17' },
      { key: 'icon18', text: 'Icoon 18', dbValue: 'Icoon 18' },
      { key: 'icon19', text: 'Icoon 19', dbValue: 'Icoon 19' },
      { key: 'icon20', text: 'Icoon 20', dbValue: 'Icoon 20' },
      { key: 'icon21', text: 'Icoon 21', dbValue: 'Icoon 21' },
      { key: 'icon22', text: 'Icoon 22', dbValue: 'Icoon 22' },
      { key: 'icon23', text: 'Icoon 23', dbValue: 'Icoon 23' }
    ]
  },

  // REMOVED: slide20 - consolidated into icon-selection-unified
  // Old config kept commented for reference
  // 'slide20': { ... },

  // Color Choice configurations - using step registry IDs
  'color-scheme': {
    type: 'color-choice',
    id: 'color-scheme',
    title: 'Kleur Selectie', // Generic title, actual title is hardcoded in UnifiedColorChoiceStep
    subtitle: 'Universele kleurselectie (smart Template 3 detection)',
    dbColumn: 'kleurZwartWit',
    contentType: 'warning',
    nextSlide: 'color-palette',
    options: [
      {
        key: 'Zwart',
        text: 'Zwart',
        description: 'Kies voor een krachtige en stijlvolle uitstraling met diepzwarte accenten. Perfect voor een moderne en strakke look.',
        imageSrc: '/img/slide6/E3-Black.webp'
      },
      {
        key: 'Kleur',
        text: 'Kleur',
        description: 'Voeg dynamiek toe met een volledig kleurenpalnet dat je ontwerp levendiger en opvallender maakt.',
        imageSrc: '/img/slide6/E3.webp'
      },
      {
        key: 'Wit',
        text: 'Wit', 
        description: 'Kies voor een frisse en verfijnde uitstraling met zuivere witte tinten. Deze optie straalt eenvoud en rust uit.',
        imageSrc: '/img/slide6/E3-White.webp'
      }
    ]
  },

  'final-color': {
    type: 'color-choice',
    id: 'final-color',
    title: 'Kleurselectie',
    subtitle: 'Maak je finale kleurkeuze',
    dbColumn: 'finalColorChoice',
    contentType: 'simple',
    nextSlide: 'color-palette',
    options: [
      {
        key: 'Zwart',
        text: 'Zwart',
        description: 'Kies voor een krachtige en stijlvolle uitstraling met diepzwarte accenten. Perfect voor een moderne en strakke look.',
        imageSrc: '/img/slide7/black.jpg',
        alt: 'Black color scheme'
      },
      {
        key: 'Wit',
        text: 'Wit',
        description: 'Kies voor een frisse en verfijnde uitstraling met zuivere witte tinten. Deze optie straalt eenvoud en rust uit.',
        imageSrc: '/img/slide7/white.jpg',
        alt: 'White color scheme'
      }
    ]
  },

  // REMOVED: slide16 - consolidated into color-scheme
  // Old config kept commented for reference
  // 'slide16': { ... },

  // REMOVED: slide17 - consolidated into color-scheme
  // Old config kept commented for reference
  // 'slide17': { ... },

  // Pantone Palette configurations (preserve existing design)
  'slide8': {
    type: 'pantone-palette',
    id: 'slide8',
    title: 'Kies je kleurenpalet',
    subtitle: 'Selecteer Pantone kleuren voor je producten',
    styleContext: 'elegant',
    nextSlide: 'slide9',
    productColumns: [
      'Kleur no Yellow shampoo',
      'Kleur Repair shampoo',
      'Kleur Repair conditioner',
      'Kleur Color shampoo',
      'Kleur Color conditioner',
      'Kleur Haarlak',
      'Kleur Mousse',
      'Kleur Droogshampoo',
      'Kleur No Yellow Conditioner',
      'Kleur Repair Mask',
      'Kleur Color Mask',
      'Kleur Curly Girl Shampoo',
      'Kleur Curly Girl Conditioner',
      'Kleur Curly Girl Mask',
      'Kleur Gel',
      'Kleur Texture Paste',
      'Kleur Fiber Paste',
      'Kleur Cream Paste',
      'Kleur Mannen Shampoo',
      'Kleur Haarserum'
    ]
  },

  // REMOVED: slide18 - consolidated into color-palette (slide8)
  // Old config kept commented for reference
  // 'slide18': { ... },

}

// Feature flag for gradual migration (removed duplicate, using the more comprehensive version below)

// Get configuration for a specific slide
export function getStepConfig(slideId: string): StepConfiguration | null {
  return stepConfigurations[slideId] || null
}

// Alias mapping for backward compatibility
const slideAliases: Record<string, string> = {
  'slide9': 'icon-choice',
  'slide10': 'icon-selection',
  'slide6': 'color-scheme',
  'slide7': 'color-scheme',
  'slide16': 'color-scheme',
  'slide17': 'color-scheme'
}

// Get configuration with alias support
export function getStepConfigWithAlias(slideId: string): StepConfiguration | null {
  const aliasedId = slideAliases[slideId] || slideId
  return stepConfigurations[aliasedId] || null
}

// Check if migration is enabled for a specific slide
export function isMigrationEnabled(slideId: string): boolean {
  const migratedSlides = process.env.NEXT_PUBLIC_MIGRATED_SLIDES?.split(',') || []
  const aliasedId = slideAliases[slideId] || slideId
  return migratedSlides.includes('*') || 
         migratedSlides.includes(slideId) || 
         migratedSlides.includes(aliasedId)
}

// Helper to determine if we should use the new consolidated component
export function shouldUseNewComponent(slideId: string): boolean {
  return isMigrationEnabled(slideId) && !!getStepConfig(slideId)
}