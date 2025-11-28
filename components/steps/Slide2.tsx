"use client"
import { useState, useEffect } from "react"
import { SlideContainer } from "@/components/ui/slide-container"
import { ChoiceCard } from "@/components/ui/choice-card"
import { ResponsiveCarousel } from "@/components/ui/responsive-carousel"
import { getTypographyClasses } from "@/lib/typography"
import { preloadImages } from "@/lib/utils/image-preloader"
import { getStepImages } from "@/lib/form/image-registry"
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

  useEffect(() => {
    const elegantImages = getStepImages('elegant-styles')
    const modernImages = getStepImages('modern-styles')
    const allImages = [...elegantImages, ...modernImages]
    
    if (allImages.length > 0) {
      preloadImages(allImages).catch(console.warn)
    }
  }, [])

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
          </div>
        </div>

        <ResponsiveCarousel
          items={[
            { 
              key: "elegant", 
              label: "Elegant", 
              imageSrc: "/img/slide2/E1.1.webp",
              images: [
                '/img/slide2/E1.1.webp',
                  '/img/slide2/E2.1.webp',
                  '/img/slide2/E3.webp',
                  '/img/slide2/E4.webp',
                  '/img/slide2/E5.webp'
              ]
            },
            { 
              key: "modern", 
              label: "Modern", 
              imageSrc: "/img/slide2/M1.1.webp",
              images: [
                '/img/slide2/M1.1.webp',
                  '/img/slide2/M2.1.webp',
                  '/img/slide2/M3.1.webp',
                  '/img/slide2/M4.webp',
                  '/img/slide2/M5.webp',
                  '/img/slide2/M6.1.webp'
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
