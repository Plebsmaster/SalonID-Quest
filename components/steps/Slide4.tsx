"use client"

import { useState, useMemo } from "react"
import { useWizard } from "@/lib/form/wizard-context"
import { SlideContainer } from "@/components/ui/slide-container"
import { ResponsiveCarousel } from "@/components/ui/responsive-carousel"
import { getTypographyClasses } from "@/lib/typography"

type Props = {
  onBack: () => void
  onNext: (selectedVariant?: string) => void
  selectedVariant?: string | null
  onSelectionChange?: (variant: string | null) => void
}

export default function Slide4({ onBack, onNext, selectedVariant: globalSelectedVariant, onSelectionChange }: Props) {
  const { goToStep, formData, updateFormData } = useWizard()
  const [localSelectedVariant, setLocalSelectedVariant] = useState<string | null>(globalSelectedVariant || null)
  const selectedVariant = globalSelectedVariant !== undefined ? globalSelectedVariant : localSelectedVariant

  const items = useMemo(
    () => [
      { key: "1", label: "Uitlijning links", imageSrc: "/img/slide4/variant1.jpg" },
      { key: "2", label: "Uitlijning midden", imageSrc: "/img/slide4/variant2.jpg" },
    ],
    [],
  )

  const handleChoose = (key: string) => {
    setLocalSelectedVariant(key)
    onSelectionChange?.(key)
    
    // Persist the variant selection like other variant slides
    const finalStyle = `${formData.elegantStyle}${key}`
    updateFormData({ styleVariant: finalStyle })
    
    try {
      localStorage.setItem("salonid:styleVariant", finalStyle)
      localStorage.setItem("salonid:dateISO", new Date().toISOString())
    } catch (error) {
      // Could not save variant to localStorage, continue silently
    }

    // Navigate directly to color-scheme as per step registry
    setTimeout(() => {
      goToStep('color-scheme')
    }, 100)
  }

  return (
    <SlideContainer width="extraWide">
      <section>
        <div className="mb-8">
          <h2 className={getTypographyClasses("title", { alignment: "left" })}>Selecteer jouw specifieke variant</h2>
          <div className="max-w-2xl space-y-4">
            <p className={getTypographyClasses("paragraph", { alignment: "left" })}>
              Je hebt gekozen voor een ontwerp met meerdere varianten. Selecteer nu de optie die het beste aansluit bij
              jouw visie. Elke variant heeft zijn eigen unieke kenmerken, waardoor jij de stijl kunt kiezen die perfect
              past bij jouw merk.
            </p>
          </div>
        </div>

        <ResponsiveCarousel
          items={items}
          selectedItem={selectedVariant}
          onItemClick={handleChoose}
          columns={2}
        />
      </section>
    </SlideContainer>
  )
}
