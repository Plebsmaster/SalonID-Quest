"use client"

import { useState, useRef, useEffect } from "react"
import { SlideContainer } from "@/components/ui/slide-container"
import { Upload, CheckCircle, AlertCircle, Info, FileImage } from "lucide-react"
import type { StepProps } from "@/lib/form/steps"

type LogoMeta = {
  name: string
  sizeBytes: number
  dataURL: string
  ext: ".pdf" | ".ai" | ".eps"
}

const ACCEPT_EXTS = [".pdf", ".ai", ".eps"] as const
const ACCEPT_STRING = ACCEPT_EXTS.join(",")
const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB (safe for localStorage)

function getExt(name: string): string {
  const dot = name.lastIndexOf(".")
  return dot >= 0 ? name.slice(dot).toLowerCase() : ""
}

function isValidFileType(file: File): boolean {
  const ext = getExt(file.name)
  // Accept any file with a valid extension, regardless of MIME type
  // This handles AI/EPS files that browsers may not recognize or set unknown MIME types for
  return (ACCEPT_EXTS as readonly string[]).includes(ext)
}

export default function Slide53({ updateFormData, formData, onNext, onBack }: StepProps) {
  const initialLogo = formData?.naamLogo ? {
    name: formData.naamLogo as string,
    sizeBytes: 0,
    dataURL: formData.afbeeldingsURL as string,
    ext: getExt(formData.naamLogo as string) as LogoMeta["ext"]
  } : null
  
  const [uploadedFile, setUploadedFile] = useState<LogoMeta | null>(initialLogo)
  const [isDragOver, setIsDragOver] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    // Keep global form state in sync
    if (uploadedFile) {
      updateFormData({ 
        naamLogo: uploadedFile.name,
        afbeeldingsURL: uploadedFile.dataURL
      })
      try {
        // Only store filename, not the large data URL to avoid localStorage quota issues
        localStorage.setItem("salonid:logoFile", uploadedFile.name)
        localStorage.setItem("salonid:dateISO", new Date().toISOString())
      } catch (e) {
        console.warn('Failed to save to localStorage:', e)
      }
    } else {
      updateFormData({ naamLogo: '', afbeeldingsURL: '' })
      // Clear localStorage when file is removed
      try {
        localStorage.removeItem("salonid:logoFile")
        localStorage.removeItem("salonid:dateISO")
      } catch {}
    }
  }, [uploadedFile, updateFormData])

  const handleFileSelect = async (file: File) => {
    setError(null) // Clear previous errors
    
    // Validate file type
    if (!isValidFileType(file)) {
      setError("Alleen vectorbestanden (AI, EPS, PDF) zijn toegestaan voor professionele drukkwaliteit.")
      return
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      setError(`Bestand is te groot. Maximale grootte is ${MAX_FILE_SIZE / 1024 / 1024}MB.`)
      return
    }

    setIsUploading(true)
    
    try {
      // Prepare upload data
      const uploadData = {
        email: formData?.email || '',
        shopifyCustomerId: formData?.shopifyCustomerId || '',
        isShopifyCustomer: formData?.isShopifyCustomer || false,
        shopifyRegistrationComplete: formData?.shopifyRegistrationComplete || false
      }

      // Create form data for upload
      const uploadFormData = new FormData()
      uploadFormData.append('file', file)
      uploadFormData.append('data', JSON.stringify(uploadData))

      console.log('[Logo Upload] Uploading to Supabase storage:', {
        fileName: file.name,
        fileSize: file.size,
        ...uploadData
      })

      // Upload to Supabase storage via API
      const response = await fetch('/api/upload-logo', {
        method: 'POST',
        body: uploadFormData
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Upload failed')
      }

      const result = await response.json()

      if (!result.success) {
        throw new Error(result.error || 'Upload failed')
      }

      console.log('[Logo Upload] Upload successful:', result.data)

      // Update file state with Supabase URL
      setUploadedFile({
        name: result.data.fileName,
        sizeBytes: result.data.fileSize,
        dataURL: result.data.url, // Now contains the Supabase storage URL
        ext: getExt(result.data.fileName) as LogoMeta["ext"],
      })

      setIsUploading(false)
      setError(null)

      // Store folder information for potential migration later
      if (result.data.isTemporary) {
        try {
          localStorage.setItem("salonid:tempFolderName", result.data.folderName)
        } catch (e) {
          console.warn('Failed to save temp folder info:', e)
        }
      }

    } catch (error: any) {
      console.error('[Logo Upload] Upload error:', error)
      setError(`Upload fout: ${error.message}`)
      setIsUploading(false)
    }
  }

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    const files = e.dataTransfer.files
    if (files && files.length > 0) handleFileSelect(files[0])
  }

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }

  const onDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
  }

  const onClickPicker = () => fileInputRef.current?.click()

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (f) handleFileSelect(f)
  }

  const removeFile = () => {
    setUploadedFile(null)
  }

  return (
    <SlideContainer width="wide">
      <section>
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 text-left mb-6">
            Upload jouw logo voor de verpakking
          </h2>

          <div className="max-w-[760px] space-y-4">
            <p className="text-gray-700 text-left leading-relaxed">
              Je logo is het gezicht van jouw merk. Upload hier een vectorbestand van je logo 
              voor professionele resultaten op al jouw producten.
            </p>
            <p className="text-gray-700 text-left leading-relaxed">
              <span className="font-semibold">Alleen vectorbestanden</span> (AI, EPS, PDF) worden geaccepteerd 
              om de hoogste drukkwaliteit te garanderen op alle verpakkingsformaten.
            </p>
          </div>
        </div>

        {/* Upload area */}
        <div className="mb-8">
          <div
            className={`border-3 border-dashed rounded-2xl p-16 text-center cursor-pointer transition-all duration-300 ${
              isDragOver
                ? "border-black bg-gradient-to-r from-gray-50 to-gray-100 scale-105 shadow-xl"
                : uploadedFile
                ? "border-green-500 bg-gradient-to-r from-green-50 to-green-100"
                : "border-gray-300 hover:border-gray-500 hover:bg-gradient-to-r hover:from-gray-50 hover:to-gray-100 hover:shadow-lg"
            }`}
            onDrop={onDrop}
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onClick={onClickPicker}
            role="button"
            aria-label="Upload je logo (AI, EPS, PDF)"
            tabIndex={0}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onClickPicker()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept={ACCEPT_STRING}
              onChange={onInputChange}
              className="hidden"
            />

            {isUploading ? (
              <div className="space-y-4">
                <div className="w-20 h-20 mx-auto bg-black rounded-full flex items-center justify-center animate-pulse">
                  <Upload className="w-10 h-10 text-white animate-bounce" />
                </div>
                <p className="text-lg font-semibold text-gray-900">Bestand wordt geüpload...</p>
                <div className="w-48 h-2 bg-gray-200 rounded-full mx-auto overflow-hidden">
                  <div className="h-full bg-black rounded-full animate-pulse" style={{ width: '70%' }} />
                </div>
              </div>
            ) : uploadedFile ? (
              <div className="space-y-4">
                <div className="w-20 h-20 mx-auto bg-green-600 rounded-full flex items-center justify-center">
                  <CheckCircle className="w-12 h-12 text-white" />
                </div>
                <div>
                  <p className="text-xl font-bold text-gray-900 mb-2">{uploadedFile.name}</p>
                  <p className="text-sm text-gray-600">
                    Bestandsgrootte: {(uploadedFile.sizeBytes / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
                <div className="flex items-center justify-center space-x-1 text-green-600">
                  <span className="text-2xl">✓</span>
                  <p className="font-semibold">Logo succesvol geüpload!</p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    removeFile()
                  }}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-semibold"
                >
                  Verwijder bestand
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="w-20 h-20 mx-auto bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center">
                  <FileImage className="w-10 h-10 text-gray-600" />
                </div>
                <div>
                  <p className="text-xl font-bold text-gray-900 mb-3">
                    Sleep je logo hierheen
                  </p>
                  <p className="text-gray-600 mb-4">of</p>
                  <button className="px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors font-semibold">
                    Kies bestand van je computer
                  </button>
                </div>
                <div className="pt-4 border-t border-gray-200">
                  <p className="text-sm text-gray-500 font-medium">Ondersteunde formaten:</p>
                  <div className="flex flex-wrap justify-center gap-2 mt-2">
                    {ACCEPT_EXTS.map(ext => (
                      <span key={ext} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-semibold uppercase">
                        {ext.slice(1)}
                      </span>
                    ))}
                  </div>
                  <p className="text-xs text-gray-500 mt-2">Maximale bestandsgrootte: 5MB</p>
                </div>
              </div>
            )}
          </div>
          
          {error && (
            <div className="mt-4 p-4 bg-red-50 border-2 border-red-200 rounded-xl flex items-start">
              <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 mr-3 flex-shrink-0" />
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}
        </div>

        {/* Required upload notice */}
        {!uploadedFile && (
          <div className="mb-6 p-4 bg-blue-50 border-2 border-blue-200 rounded-xl flex items-start">
            <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 mr-3 flex-shrink-0" />
            <p className="text-sm text-blue-800 font-medium">
              <strong>Let op:</strong> Je moet een logo uploaden om verder te gaan met de vragenlijst. 
              Kies een vectorbestand (AI, EPS of PDF) voor de beste kwaliteit.
            </p>
          </div>
        )}

        {/* Information box */}
        <div className="bg-gradient-to-r from-gray-50 to-gray-100 p-6 rounded-xl border border-gray-200">
          <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
            <div className="w-8 h-8 bg-black rounded-full flex items-center justify-center mr-3">
              <Info className="w-5 h-5 text-white" />
            </div>
            Tips voor het beste resultaat
          </h3>
          <ul className="space-y-2 text-sm text-gray-700">
            <li className="flex items-start">
              <span className="mr-2 mt-0.5">•</span>
              <span><strong>Vectorbestanden</strong> zijn vereist voor scherpe resultaten op elke verpakkingsgrootte</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2 mt-0.5">•</span>
              <span>Zorg dat je logo in <strong>CMYK kleurmodus</strong> is voor accurate kleuren bij het drukken</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2 mt-0.5">•</span>
              <span>Bewaar je logo met een <strong>transparante achtergrond</strong> als het geen rechthoekige vorm heeft</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2 mt-0.5">•</span>
              <span>Zorg dat alle <strong>fonts zijn omgezet naar outlines</strong> in vectorbestanden</span>
            </li>
          </ul>
        </div>
      </section>
    </SlideContainer>
  )
}