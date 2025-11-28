"use client"
import { useState, useEffect } from "react"
import { SlideContainer } from "@/components/ui/slide-container"
import { ResponsiveCarousel } from "@/components/ui/responsive-carousel"
import { getTypographyClasses } from "@/lib/typography"
import type { StepProps } from "@/lib/form/steps"

export default function Slide37({ formData, updateFormData, onNext, onBack }: StepProps) {
  const [selectedClaim, setSelectedClaim] = useState<"Met claim" | "Zonder claim" | null>(
    formData.metZonderClaim || null
  )

  // Initialize from formData when going back to this step
  useEffect(() => {
    if (formData.metZonderClaim && formData.metZonderClaim !== selectedClaim) {
      setSelectedClaim(formData.metZonderClaim)
    }
  }, [formData.metZonderClaim])

  const handleClaimChoice = (choice: "Met claim" | "Zonder claim") => {
    setSelectedClaim(choice)
    // Only update form data, navigation happens via Doorgaan button
    updateFormData({ metZonderClaim: choice })
  }

  return (
    <SlideContainer width="wide">
      <section>
        <div className="mb-8">
          <h2 className={getTypographyClasses("title", { alignment: "left" })}>
            Kies jouw claim voorkeur
          </h2>
          <div className="max-w-2xl space-y-4">
            <p className={getTypographyClasses("paragraph", { alignment: "left" })}>
              Nu is het tijd om te bepalen hoe je jouw productlijn wilt positioneren. Je kunt kiezen voor 
              producten met specifieke claims of juist voor producten zonder uitgesproken claims.
            </p>
            <p className={getTypographyClasses("paragraph", { alignment: "left" })}>
              <strong>Met claim:</strong> Producten met duidelijke beloftes en specifieke voordelen die 
              worden gecommuniceerd naar je klanten.
            </p>
            <p className={getTypographyClasses("paragraph", { alignment: "left" })}>
              <strong>Zonder claim:</strong> Neutrale producten zonder specifieke beloftes, gericht op 
              basis haarverzorging en styling.
            </p>
            <p className={getTypographyClasses("cardDescription", { alignment: "left" })}>
              Klik op <strong>Met claim</strong> of <strong>Zonder claim</strong> om je keuze te maken.
            </p>
          </div>
        </div>

        <ResponsiveCarousel
          items={[
            { 
              key: "Met claim", 
              label: "Met claim", 
              imageSrc: '/img/slide37/wel claim.webp'
            },
            { 
              key: "Zonder claim", 
              label: "Zonder claim", 
              imageSrc: '/img/slide37/geen claim.webp'
            }
          ]}
          selectedItem={selectedClaim}
          onItemClick={(choice) => handleClaimChoice(choice as "Met claim" | "Zonder claim")}
          columns={2}
        />
      </section>
    </SlideContainer>
  )
}