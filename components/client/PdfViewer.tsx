'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { Loader2, X, ZoomIn, ExternalLink, FileText, Download, ChevronLeft, ChevronRight } from 'lucide-react'

interface PdfViewerProps {
  url: string
  title?: string
  width?: number
}

const HEADER_HEIGHT = 56

export default function PdfViewer({ url, title = 'PDF Document', width = 280 }: PdfViewerProps) {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [numPages, setNumPages] = useState(0)
  const [currentPage, setCurrentPage] = useState(1)
  
  const thumbnailCanvasRef = useRef<HTMLCanvasElement>(null)
  const fullscreenCanvasRef = useRef<HTMLCanvasElement>(null)
  const triggerRef = useRef<HTMLDivElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const pdfDocRef = useRef<unknown>(null)
  const pdfjsRef = useRef<typeof import('pdfjs-dist') | null>(null)

  const height = Math.round(width * 1.414)
  const displayTitle = title.replace(/\.pdf$/i, '')

  const renderPage = useCallback(async (
    pageNum: number, 
    canvas: HTMLCanvasElement, 
    targetWidth: number
  ) => {
    if (!pdfDocRef.current || !pdfjsRef.current) return
    
    try {
      const pdfDoc = pdfDocRef.current as { getPage: (n: number) => Promise<unknown> }
      const page = await pdfDoc.getPage(pageNum) as { 
        getViewport: (opts: { scale: number }) => { width: number; height: number };
        render: (opts: { canvasContext: CanvasRenderingContext2D; viewport: unknown }) => { promise: Promise<void> }
      }
      
      const viewport = page.getViewport({ scale: 1 })
      const scale = targetWidth / viewport.width
      const scaledViewport = page.getViewport({ scale })
      
      canvas.width = scaledViewport.width
      canvas.height = scaledViewport.height
      
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      
      ctx.fillStyle = 'white'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      
      await page.render({
        canvasContext: ctx,
        viewport: scaledViewport
      }).promise
    } catch (err) {
      console.error('Error rendering page:', err)
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    
    const loadPdf = async () => {
      try {
        const pdfjs = await import('pdfjs-dist')
        
        pdfjs.GlobalWorkerOptions.workerSrc = new URL(
          'pdfjs-dist/build/pdf.worker.min.mjs',
          import.meta.url
        ).toString()
        
        pdfjsRef.current = pdfjs
        
        const loadingTask = pdfjs.getDocument(url)
        const pdfDoc = await loadingTask.promise
        
        if (cancelled) return
        
        pdfDocRef.current = pdfDoc
        setNumPages(pdfDoc.numPages)
        
        if (thumbnailCanvasRef.current) {
          await renderPage(1, thumbnailCanvasRef.current, width)
        }
        
        setLoading(false)
        setError(false)
      } catch (err) {
        console.error('Error loading PDF:', err)
        if (!cancelled) {
          setLoading(false)
          setError(true)
        }
      }
    }
    
    loadPdf()
    
    return () => {
      cancelled = true
    }
  }, [url, width, renderPage])

  useEffect(() => {
    if (!isFullscreen || !fullscreenCanvasRef.current || !pdfDocRef.current) return
    
    const containerWidth = Math.min(window.innerWidth - 32, 900)
    renderPage(currentPage, fullscreenCanvasRef.current, containerWidth)
  }, [isFullscreen, currentPage, renderPage])

  useEffect(() => {
    if (isFullscreen && closeButtonRef.current) {
      closeButtonRef.current.focus()
    }
  }, [isFullscreen])

  useEffect(() => {
    if (!isFullscreen) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsFullscreen(false)
      } else if (e.key === 'ArrowRight' && currentPage < numPages) {
        setCurrentPage(p => p + 1)
      } else if (e.key === 'ArrowLeft' && currentPage > 1) {
        setCurrentPage(p => p - 1)
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = 'hidden'
    
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
      triggerRef.current?.focus()
    }
  }, [isFullscreen, currentPage, numPages])

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      setCurrentPage(1)
      setIsFullscreen(true)
    }
  }

  const openFullscreen = () => {
    setCurrentPage(1)
    setIsFullscreen(true)
  }

  if (error) {
    return (
      <div 
        className="relative bg-gradient-to-br from-purple-50 to-violet-100 rounded-xl border border-purple-200 flex flex-col items-center justify-center p-6 shadow-lg"
        style={{ width, height }}
      >
        <FileText className="w-12 h-12 text-purple-400 mb-3" />
        <p className="text-sm text-gray-600 text-center mb-3">Preview niet beschikbaar</p>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-sm font-medium rounded-lg transition-colors"
        >
          Open PDF
        </a>
      </div>
    )
  }

  return (
    <>
      <div 
        ref={triggerRef}
        role="button"
        tabIndex={0}
        aria-label={`Bekijk ${displayTitle}`}
        className="relative bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden cursor-pointer group hover:shadow-xl transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2"
        style={{ width, height }}
        onClick={openFullscreen}
        onKeyDown={handleKeyPress}
      >
        {loading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-white z-10">
            <Loader2 className="w-8 h-8 text-purple-500 animate-spin" />
            <span className="text-sm text-gray-500 mt-2">PDF laden...</span>
          </div>
        )}

        <canvas 
          ref={thumbnailCanvasRef}
          className="w-full h-full object-contain"
          style={{ display: loading ? 'none' : 'block' }}
        />
        
        {!loading && (
          <>
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="opacity-0 group-hover:opacity-100 group-focus:opacity-100 transition-all duration-300 transform group-hover:scale-100 group-focus:scale-100 scale-90">
                <div className="bg-white/95 backdrop-blur-sm rounded-full p-3 shadow-xl">
                  <ZoomIn className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </div>

            <div className="absolute bottom-0 left-0 right-0 p-2 opacity-0 group-hover:opacity-100 group-focus:opacity-100 transition-opacity duration-300 pointer-events-none">
              <div className="bg-white/95 backdrop-blur-sm rounded-lg px-3 py-1.5 text-center">
                <span className="text-xs font-medium text-gray-700">Klik om te bekijken</span>
              </div>
            </div>
          </>
        )}
      </div>

      {isFullscreen && (
        <div 
          className="fixed inset-0 z-[9999]"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.95)' }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsFullscreen(false)
          }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="pdf-dialog-title"
        >
          <div className="w-full h-full flex flex-col">
            <div 
              className="flex-shrink-0 px-3 md:px-4 py-2 md:py-3 flex items-center justify-between bg-gray-900 border-b border-gray-800"
              style={{ height: HEADER_HEIGHT }}
            >
              <h3 id="pdf-dialog-title" className="text-white font-medium truncate pr-2 text-sm md:text-base flex items-center gap-2">
                <FileText className="w-4 h-4 md:w-5 md:h-5 text-purple-400 flex-shrink-0" />
                <span className="truncate">{displayTitle}</span>
              </h3>
              <div className="flex items-center gap-1.5 md:gap-2 flex-shrink-0">
                <a
                  href={url}
                  download={title}
                  className="flex items-center gap-1 px-2 md:px-3 py-1.5 bg-gray-700 hover:bg-gray-600 text-white text-xs md:text-sm rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Download className="w-3.5 h-3.5 md:w-4 md:h-4" />
                  <span className="hidden sm:inline">Download</span>
                </a>
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 px-2 md:px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-xs md:text-sm rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-purple-300"
                  onClick={(e) => e.stopPropagation()}
                >
                  <ExternalLink className="w-3.5 h-3.5 md:w-4 md:h-4" />
                  <span className="hidden sm:inline">Nieuw tabblad</span>
                </a>
                <button
                  ref={closeButtonRef}
                  onClick={() => setIsFullscreen(false)}
                  className="p-1.5 md:p-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500"
                  aria-label="Sluiten (Escape)"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            <div 
              className="flex-1 flex flex-col items-center justify-center p-4"
              style={{ 
                backgroundColor: '#1f2937',
                height: `calc(100vh - ${HEADER_HEIGHT}px)` 
              }}
            >
              <div className="relative bg-white shadow-2xl rounded-lg overflow-hidden">
                <canvas 
                  ref={fullscreenCanvasRef}
                  style={{
                    maxWidth: 'min(calc(100vw - 32px), 900px)',
                    maxHeight: `calc(100vh - ${HEADER_HEIGHT + 80}px)`,
                    width: 'auto',
                    height: 'auto'
                  }}
                />
              </div>
              
              {numPages > 1 && (
                <div className="flex items-center gap-4 mt-4">
                  <button
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage <= 1}
                    className="p-2 bg-white/10 hover:bg-white/20 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
                    aria-label="Vorige pagina"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  
                  <span className="text-white text-sm">
                    {currentPage} / {numPages}
                  </span>
                  
                  <button
                    onClick={() => setCurrentPage(p => Math.min(numPages, p + 1))}
                    disabled={currentPage >= numPages}
                    className="p-2 bg-white/10 hover:bg-white/20 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
                    aria-label="Volgende pagina"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
