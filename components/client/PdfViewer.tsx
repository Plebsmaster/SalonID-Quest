'use client'

import { useState, useCallback, useEffect } from 'react'
import { Document, Page, pdfjs } from 'react-pdf'
import { Loader2, X, ZoomIn, AlertCircle, ExternalLink } from 'lucide-react'

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`

interface PdfViewerProps {
  url: string
  title?: string
  width?: number
}

export default function PdfViewer({ url, title = 'PDF Document', width = 280 }: PdfViewerProps) {
  const [numPages, setNumPages] = useState<number | null>(null)
  const [pageNumber, setPageNumber] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [fullscreenWidth, setFullscreenWidth] = useState(800)

  useEffect(() => {
    const updateWidth = () => {
      if (typeof window !== 'undefined') {
        setFullscreenWidth(Math.min(window.innerWidth - 48, 800))
      }
    }
    
    updateWidth()
    window.addEventListener('resize', updateWidth)
    return () => window.removeEventListener('resize', updateWidth)
  }, [])

  useEffect(() => {
    return () => {
      if (isFullscreen) {
        document.body.style.overflow = ''
      }
    }
  }, [isFullscreen])

  const onDocumentLoadSuccess = useCallback(({ numPages }: { numPages: number }) => {
    setNumPages(numPages)
    setLoading(false)
    setError(null)
  }, [])

  const onDocumentLoadError = useCallback((error: Error) => {
    console.error('PDF load error:', error)
    setError(error)
    setLoading(false)
  }, [])

  const openFullscreen = () => {
    setIsFullscreen(true)
    document.body.style.overflow = 'hidden'
  }

  const closeFullscreen = () => {
    setIsFullscreen(false)
    document.body.style.overflow = ''
  }

  if (!url) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-gray-50 rounded-lg border border-gray-200">
        <Loader2 className="w-8 h-8 text-purple-500 animate-spin" />
        <span className="text-sm text-gray-500 mt-2">PDF laden...</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-gray-50 rounded-lg border border-gray-200">
        <AlertCircle className="w-12 h-12 text-red-400 mb-3" />
        <p className="text-gray-600 text-sm mb-4 text-center">
          Kon de PDF niet laden
        </p>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm"
        >
          <ExternalLink className="w-4 h-4" />
          Open PDF in nieuw tabblad
        </a>
      </div>
    )
  }

  return (
    <>
      <div 
        className="relative cursor-pointer group"
        onClick={openFullscreen}
      >
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-white rounded-lg z-10">
            <div className="flex flex-col items-center gap-2">
              <Loader2 className="w-8 h-8 text-purple-500 animate-spin" />
              <span className="text-sm text-gray-500">PDF laden...</span>
            </div>
          </div>
        )}
        
        <Document
          file={url}
          onLoadSuccess={onDocumentLoadSuccess}
          onLoadError={onDocumentLoadError}
          loading={null}
          className="flex justify-center"
        >
          <Page
            pageNumber={1}
            width={width}
            renderTextLayer={false}
            renderAnnotationLayer={false}
            className="shadow-lg rounded-lg overflow-hidden"
          />
        </Document>

        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors rounded-lg flex items-center justify-center">
          <div className="opacity-0 group-hover:opacity-100 transition-opacity bg-white/90 rounded-full p-3 shadow-lg">
            <ZoomIn className="w-6 h-6 text-gray-700" />
          </div>
        </div>
      </div>

      {isFullscreen && (
        <div 
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={closeFullscreen}
        >
          <button
            onClick={closeFullscreen}
            className="absolute top-4 right-4 z-50 p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors"
          >
            <X className="w-6 h-6 text-white" />
          </button>

          <div 
            className="max-h-[90vh] overflow-auto bg-white rounded-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <Document
              file={url}
              onLoadSuccess={onDocumentLoadSuccess}
              loading={
                <div className="flex items-center justify-center p-12">
                  <Loader2 className="w-10 h-10 text-purple-500 animate-spin" />
                </div>
              }
            >
              <Page
                pageNumber={pageNumber}
                width={fullscreenWidth}
                renderTextLayer={false}
                renderAnnotationLayer={false}
              />
            </Document>

            {numPages && numPages > 1 && (
              <div className="sticky bottom-0 bg-white border-t py-3 px-4 flex items-center justify-center gap-4">
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    setPageNumber(prev => Math.max(1, prev - 1))
                  }}
                  disabled={pageNumber <= 1}
                  className="px-3 py-1 bg-gray-100 rounded-lg disabled:opacity-40 hover:bg-gray-200 transition-colors"
                >
                  Vorige
                </button>
                <span className="text-sm text-gray-600">
                  {pageNumber} / {numPages}
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    setPageNumber(prev => Math.min(numPages, prev + 1))
                  }}
                  disabled={pageNumber >= numPages}
                  className="px-3 py-1 bg-gray-100 rounded-lg disabled:opacity-40 hover:bg-gray-200 transition-colors"
                >
                  Volgende
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )
}
