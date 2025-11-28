"use client"

import { useState, useMemo, useEffect } from "react"
import { SlideContainer } from "@/components/ui/slide-container"
import { ResponsiveCarousel } from "@/components/ui/responsive-carousel"
import { getTypographyClasses } from "@/lib/typography"
import { preloadImages } from "@/lib/utils/image-preloader"
import { getStepImages } from "@/lib/form/image-registry"
import type { StepProps } from "@/lib/form/steps"
import { useWizard } from "@/lib/form/wizard-context"
import { requiresVariantSelection, getNextSlideForStyle } from "@/lib/form/style-routing"
import { emitDebugSelection } from "@/lib/debug/debug-emitter"

type Props = StepProps & {
  selectedStyle?: string | null
  onSelectionChange?: (style: string | null) => void
}

export default function Slide3({ onBack, onNext, updateFormData: propsUpdateFormData, formData, selectedStyle: globalSelectedStyle, onSelectionChange }: Props) {
  const { goToStep, updateFormData } = useWizard()
  const [localSelectedStyle, setLocalSelectedStyle] = useState<string | null>(formData.elegantStyle || globalSelectedStyle || null)
  const selectedStyle = globalSelectedStyle !== undefined ? globalSelectedStyle : localSelectedStyle

  useEffect(() => {
    const variantImages = [
      ...getStepImages('elegant-variant1'),
      ...getStepImages('elegant-variant2'),
      ...getStepImages('color-scheme'),
    ]
    if (variantImages.length > 0) {
      preloadImages(variantImages).catch(console.warn)
    }
  }, [])

  const items = useMemo(
    () => [
      { 
        key: "elegant1", 
        label: "Elegant 1", 
        imageSrc: "/img/slide3/E1.1.webp",
        images: [
          '/img/slide3/E1.1.webp',
            '/img/slide3/E1.2.webp'
        ]
      },
      { 
        key: "elegant2", 
        label: "Elegant 2", 
        imageSrc: "/img/slide3/E2.1.webp",
        images: [
          '/img/slide3/E2.1.webp',
            '/img/slide3/E2.2.webp'
        ]
      },
      { 
        key: "elegant3", 
        label: "Elegant 3", 
        imageSrc: '/img/slide3/E3.webp',
        images: [
          '/img/slide3/E3.webp'
        ]
      },
      { 
        key: "elegant4", 
        label: "Elegant 4", 
        imageSrc: '/img/slide3/E4.webp',
        images: [
          '/img/slide3/E4.webp'
        ]
      },
      { 
        key: "elegant5", 
        label: "Elegant 5", 
        imageSrc: '/img/slide3/E5.webp',
        images: [
          '/img/slide3/E5.webp'
        ]
      },
    ],
    [],
  )

  const handleChoose = (key: string) => {
    const item = items.find(i => i.key === key)
    if (!item) return
    setLocalSelectedStyle(key)
    onSelectionChange?.(key)

    // Update form data with the selected elegant style in wizard context
    updateFormData({ elegantStyle: key })
    // Also update via props for backwards compatibility
    propsUpdateFormData({ elegantStyle: key })

    try {
      localStorage.setItem("salonid:styleChoice", key)
      localStorage.setItem("salonid:dateISO", new Date().toISOString())
    } catch {}

    // Emit debug information
    emitDebugSelection(
      item.label,
      'elegant_style',
      key,
      item.imageSrc
    )

    // Apply default values for styles that skip variants
    const { requiresVariantSelection, applyDefaultValuesForStyle } = require('@/lib/form/style-routing')
    if (!requiresVariantSelection(key)) {
      applyDefaultValuesForStyle(key, updateFormData)
    }

    // Use route table to determine navigation - let step registry handle routing logic
    setTimeout(() => {
      onNext() // Let the step registry nextStep function handle routing via route table
    }, 100)
  }

  return (
    <SlideContainer width="extraWide">
      <section>
        <div className="mb-8">
          <h2 className={getTypographyClasses("title", { alignment: "left" })}>Kies jouw elegante stijl</h2>
          <div className="max-w-2xl space-y-4">
            <p className={getTypographyClasses("paragraph", { alignment: "left" })}>
              Je hebt gekozen voor een klassieke en verfijnde uitstraling met sierlijke letters en een stijlvol design.
              Dit ontwerp straalt tijdloze klasse en finesse uit.
            </p>
            <p className={getTypographyClasses("paragraph", { alignment: "left" })}>
              Maak nu een keuze uit de onderstaande selectie. Indien een stijl meerdere varianten heeft, kun je na deze
              keuze de specifieke variant selecteren die het beste aansluit bij jouw visie.
            </p>
          </div>
        </div>

        <ResponsiveCarousel
          items={items}
          selectedItem={selectedStyle}
          onItemClick={handleChoose}
          columns={2}
        />
      </section>
    </SlideContainer>
  )
}
