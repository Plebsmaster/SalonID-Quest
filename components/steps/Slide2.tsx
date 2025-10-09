"use client"
import { useState } from "react"
import { SlideContainer } from "@/components/ui/slide-container"
import { ChoiceCard } from "@/components/ui/choice-card"
import { ResponsiveCarousel } from "@/components/ui/responsive-carousel"
import { getTypographyClasses } from "@/lib/typography"
import type { FormData } from "@/lib/form/schema"

type Props = {
  formData: FormData
  updateFormData: (updates: Partial<FormData>) => void
  onNext: () => void
  onBack: () => void
  goToStep: (stepId: string) => void
}

export default function StyleSelectionStep({ formData, updateFormData, onNext, onBack, goToStep }: Props) {
  const [selectedStyle, setSelectedStyle] = useState<"elegant" | "modern" | null>(formData.style || null)

  const handleStyleChoice = (style: "elegant" | "modern") => {
    setSelectedStyle(style)
    
    // ATOMIC NAVIGATION: Update form data first, then navigate directly to correct step
    updateFormData({ style })
    
    // Navigate directly to the appropriate step based on choice
    const targetStep = style === "elegant" ? "elegant-styles" : "modern-styles"
    goToStep(targetStep)
  }

  return (
    <SlideContainer width="wide">
      <section>
        <div className="mb-8">
          <h2 className={getTypographyClasses("title", { alignment: "left" })}>Bepaal je stijl: elegant of modern</h2>
          <div className="max-w-2xl space-y-4">
            <p className={getTypographyClasses("paragraph", { alignment: "left" })}>
              Nu is het tijd om de uitstraling van je productlijn te bepalen. Om je te inspireren, bieden we twee
              stijlen met ieder hun eigen unieke charme:
            </p>
            <p className={getTypographyClasses("paragraph", { alignment: "left" })}>
              <strong>Elegant:</strong> Klassieke, verfijnde uitstraling met sierlijke letters en een stijlvol design. Dit ontwerp ademt tijdloze klasse en finesse.
            </p>
            <p className={getTypographyClasses("paragraph", { alignment: "left" })}>
              <strong>Modern:</strong> Strakke, eigentijdse look met rechte letters en een clean design. Dit ontwerp oogt modern en vooruitstrevend.
            </p>
            <p className={getTypographyClasses("paragraph", { alignment: "left" })}>
              Let op: Na het kiezen tussen elegant en modern krijg je op de volgende pagina toegang tot alle beschikbare ontwerpen.
            </p>
            <p className={getTypographyClasses("cardDescription", { alignment: "left" })}>
              Kies je favoriete stijl.
            </p>
          </div>
        </div>

        <ResponsiveCarousel
          items={[
            { 
              key: "elegant", 
              label: "Elegant", 
              imageSrc: "/img/slide2/elegant-cosmetic-product-mockup.jpg",
              images: [
                "/img/slide2/elegant-cosmetic-product-mockup.jpg",
                "/img/slide3/e1.jpg",
                "/img/slide3/e2.jpg",
                "/img/slide3/e3.jpg",
                "/img/slide3/e4.jpg"
              ]
            },
            { 
              key: "modern", 
              label: "Modern", 
              imageSrc: "/img/slide2/modern-cosmetic-product-mockup.jpg",
              images: [
                "/img/slide2/modern-cosmetic-product-mockup.jpg",
                "/img/slide11/e1.jpg",
                "/img/slide11/e2.jpg",
                "/img/slide11/e3.jpg",
                "/img/slide11/variant1.jpg"
              ]
            }
          ]}
          selectedItem={selectedStyle}
          onItemClick={(style) => handleStyleChoice(style as "elegant" | "modern")}
          columns={2}
        />
      </section>
    </SlideContainer>
  )
}
