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

type Props = StepProps & {
  selectedStyle?: string | null
  onSelectionChange?: (style: string | null) => void
}

export default function Slide11({ onBack, onNext, updateFormData: propsUpdateFormData, formData, selectedStyle: globalSelectedStyle, onSelectionChange }: Props) {
  const { goToStep, updateFormData } = useWizard()
  const [localSelectedStyle, setLocalSelectedStyle] = useState<string | null>(formData.modernStyle || globalSelectedStyle || null)
  
  const selectedStyle = globalSelectedStyle !== undefined ? globalSelectedStyle : localSelectedStyle

  useEffect(() => {
    const variantImages = [
      ...getStepImages('modern1-variant'),
      ...getStepImages('modern2-variant'),
      ...getStepImages('modern3-variant'),
      ...getStepImages('modern6-variant'),
      ...getStepImages('color-scheme'),
    ]
    if (variantImages.length > 0) {
      preloadImages(variantImages).catch(console.warn)
    }
  }, [])

  const items = useMemo(
    () => [
      { 
        key: "modern1", 
        label: "Modern 1", 
        imageSrc: '/img/slide11/M1.1.webp',
        images: [
          '/img/slide11/M1.1.webp',
            '/img/slide11/M1.2.webp'
        ]
      },
      { 
        key: "modern2", 
        label: "Modern 2", 
        imageSrc: '/img/slide11/M2.1.webp',
        images: [
          '/img/slide11/M2.1.webp',
            '/img/slide11/M2.2.webp'
        ]
      },
      { 
        key: "modern3", 
        label: "Modern 3", 
        imageSrc: '/img/slide11/M3.1.webp',
        images: [
          '/img/slide11/M3.1.webp',
            '/img/slide11/M3.2.webp'
        ]
      },
      { 
        key: "modern4", 
        label: "Modern 4", 
        imageSrc:  '/img/slide11/M4.webp',
        images: [
          '/img/slide11/M4.webp'
        ]
      },
      { 
        key: "modern5", 
        label: "Modern 5", 
        imageSrc: '/img/slide11/M5.webp',
        images: [
          '/img/slide11/M5.webp'
        ]
      },
      { 
        key: "modern6", 
        label: "Modern 6", 
        imageSrc: '/img/slide11/M6.1.webp',
        images: [
          '/img/slide11/M6.1.webp',
            '/img/slide11/M6.2.webp'
        ]
      },
    ],
    [],
  )

  const handleChoose = (key: string) => {
    setLocalSelectedStyle(key)
    onSelectionChange?.(key)

    // Update form data with the selected modern style in wizard context
    updateFormData({ modernStyle: key as 'modern1' | 'modern2' | 'modern3' | 'modern4' | 'modern5' | 'modern6' })
    // Also update via props for backwards compatibility
    propsUpdateFormData({ modernStyle: key as 'modern1' | 'modern2' | 'modern3' | 'modern4' | 'modern5' | 'modern6' })

    try {
      localStorage.setItem("salonid:styleChoice", key)
      localStorage.setItem("salonid:dateISO", new Date().toISOString())
    } catch {}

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
        {/* Title */}
        <h2 className={getTypographyClasses("title", { alignment: "left" })}>Kies jouw moderne stijl</h2>

        {/* Intro copy */}
        <div className="max-w-[760px] space-y-4 mb-6">
          <p className={getTypographyClasses("paragraph", { alignment: "left" })}>
            Je hebt gekozen voor een frisse en eigentijdse uitstraling met strakke lijnen en een minimalistisch design.
            Dit ontwerp straalt moderniteit en innovatie uit.
          </p>
          <p className={getTypographyClasses("paragraph", { alignment: "left" })}>
            Maak nu een keuze uit de onderstaande selectie. Indien een stijl meerdere varianten heeft, kun je na deze
            keuze de specifieke variant selecteren die het beste aansluit bij jouw visie.
          </p>
        </div>

        {/* Responsive Carousel */}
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
