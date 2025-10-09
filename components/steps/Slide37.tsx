"use client"
import { useState } from "react"
import { SlideContainer } from "@/components/ui/slide-container"
import { ResponsiveCarousel } from "@/components/ui/responsive-carousel"
import { getTypographyClasses } from "@/lib/typography"
import type { StepProps } from "@/lib/form/steps"

export default function Slide37({ formData, updateFormData, onNext, onBack, goToStep }: StepProps) {
  const [selectedClaim, setSelectedClaim] = useState<"Met claim" | "Zonder claim" | null>(
    formData.metZonderClaim || null
  )

  const handleClaimChoice = (choice: "Met claim" | "Zonder claim") => {
    setSelectedClaim(choice)
    
    // ATOMIC NAVIGATION: Update form data first, then navigate directly to correct step
    updateFormData({ metZonderClaim: choice })
    
    // Navigate directly to the appropriate step based on choice
    const targetStep = choice === "Met claim" ? "slide38" : "slide46"
    goToStep(targetStep)
  }

  return (
    <SlideContainer width="wide">
      <section>
        <div className="mb-8">
          <h2 className={getTypographyClasses("title", { alignment: "left" })}>
           Wil je een claim?
          </h2>
          <div className="max-w-2xl space-y-4">
            <p className={getTypographyClasses("paragraph", { alignment: "left" })}>
              Een productclaim is een korte, krachtige uitspraak die de unieke eigenschappen of voordelen van jouw product benadrukt. Het kan helpen om jouw product beter te onderscheiden op de markt en de klant te overtuigen van de meerwaarde.
            </p>
            <p className={getTypographyClasses("cardDescription", { alignment: "left" })}>
              Maak je keuze hieronder.
            </p>
          </div>
        </div>

        <ResponsiveCarousel
          items={[
            { 
              key: "Met claim", 
              label: "Met claim", 
              imageSrc: "/icon-with.png" 
            },
            { 
              key: "Zonder claim", 
              label: "Zonder claim", 
              imageSrc: "/icon-without.png" 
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