'use client'

import { useState, useCallback, useEffect, useRef } from 'react'
import { Document, Page, pdfjs } from 'react-pdf'
import { Loader2, X, ZoomIn, ExternalLink, FileText, Download } from 'lucide-react'
import 'react-pdf/dist/Page/AnnotationLayer.css'
import 'react-pdf/dist/Page/TextLayer.css'

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url,
).toString()

interface PdfViewerProps {
  url: string
  title?: string
  width?: number
}

const HEADER_HEIGHT = 56

export default function PdfViewer({ url, title = 'PDF Document', width = 280 }: PdfViewerProps) {
  const [thumbnailLoading, setThumbnailLoading] = useState(true)
  const [thumbnailError, setThumbnailError] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [fullscreenNumPages, setFullscreenNumPages] = useState<number>(1)
  const [fullscreenLoading, setFullscreenLoading] = useState(true)
  const [fullscreenError, setFullscreenError] = useState(false)
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 })
  
  const triggerRef = useRef<HTMLDivElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const onThumbnailLoadSuccess = useCallback(() => {
    setThumbnailLoading(false)
    setThumbnailError(false)
  }, [])

  const onThumbnailLoadError = useCallback((err: Error) => {
    console.error('PDF thumbnail load error:', err)
    setThumbnailLoading(false)
    setThumbnailError(true)
  }, [])

  const onFullscreenLoadSuccess = useCallback(({ numPages }: { numPages: number }) => {
    setFullscreenNumPages(numPages)
    setFullscreenLoading(false)
    setFullscreenError(false)
  }, [])

  const onFullscreenLoadError = useCallback((err: Error) => {
    console.error('PDF fullscreen load error:', err)
    setFullscreenLoading(false)
    setFullscreenError(true)
  }, [])

  useEffect(() => {
    if (!isFullscreen) return

    const updateSize = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect()
        setContainerSize({ 
          width: rect.width, 
          height: window.innerHeight - HEADER_HEIGHT 
        })
      }
    }

    const timer = setTimeout(updateSize, 50)

    const resizeObserver = new ResizeObserver(updateSize)
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current)
    }

    window.addEventListener('resize', updateSize)

    return () => {
      clearTimeout(timer)
      resizeObserver.disconnect()
      window.removeEventListener('resize', updateSize)
    }
  }, [isFullscreen])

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
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = 'hidden'
    
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
      triggerRef.current?.focus()
    }
  }, [isFullscreen])

  useEffect(() => {
    if (!isFullscreen) {
      setFullscreenNumPages(1)
      setFullscreenLoading(true)
      setFullscreenError(false)
    }
  }, [isFullscreen])

  const getPageWidth = useCallback(() => {
    if (containerSize.width === 0 || containerSize.height === 0) {
      return 400
    }

    const isMobile = containerSize.width < 768
    const horizontalPadding = isMobile ? 8 : 32
    const verticalPadding = 32
    
    const availableWidth = containerSize.width - horizontalPadding
    const availableHeight = containerSize.height - verticalPadding
    
    const aspectRatio = 1.414
    const widthBasedOnHeight = availableHeight / aspectRatio
    
    const optimalWidth = Math.min(availableWidth, widthBasedOnHeight)
    
    return Math.min(optimalWidth, 900)
  }, [containerSize])

  const height = Math.round(width * 1.414)
  const displayTitle = title.replace(/\.pdf$/i, '')

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      setIsFullscreen(true)
    }
  }

  const openFullscreen = () => {
    setIsFullscreen(true)
  }

  const closeFullscreen = () => {
    setIsFullscreen(false)
  }

  if (thumbnailError) {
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
        style={{ width, minHeight: thumbnailLoading ? height : 'auto' }}
        onClick={openFullscreen}
        onKeyDown={handleKeyPress}
      >
        {thumbnailLoading && (
          <div 
            className="absolute inset-0 flex flex-col items-center justify-center bg-white z-10"
            style={{ height }}
          >
            <Loader2 className="w-8 h-8 text-purple-500 animate-spin" />
            <span className="text-sm text-gray-500 mt-2">PDF laden...</span>
          </div>
        )}

        <Document
          file={url}
          onLoadSuccess={onThumbnailLoadSuccess}
          onLoadError={onThumbnailLoadError}
          loading={null}
          error={null}
        >
          <Page
            pageNumber={1}
            width={width}
            renderTextLayer={false}
            renderAnnotationLayer={false}
            className="flex justify-center"
          />
        </Document>

        {!thumbnailLoading && (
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
            if (e.target === e.currentTarget) closeFullscreen()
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
                {fullscreenNumPages > 1 && !fullscreenLoading && (
                  <span className="text-gray-400 text-xs">({fullscreenNumPages} pagina&apos;s)</span>
                )}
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
                  onClick={closeFullscreen}
                  className="p-1.5 md:p-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500"
                  aria-label="Sluiten (Escape)"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            <div 
              ref={containerRef}
              className={`flex-1 bg-gray-800 flex justify-center ${fullscreenNumPages > 1 ? 'items-start overflow-auto py-4' : 'items-center overflow-hidden'}`}
              style={{ height: `calc(100vh - ${HEADER_HEIGHT}px)` }}
            >
              {fullscreenLoading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center z-10 pointer-events-none" style={{ top: HEADER_HEIGHT }}>
                  <Loader2 className="w-10 h-10 text-purple-500 animate-spin" />
                  <span className="text-gray-300 mt-3">PDF laden...</span>
                </div>
              )}
              
              {fullscreenError && (
                <div className="flex flex-col items-center justify-center">
                  <FileText className="w-16 h-16 text-gray-500 mb-4" />
                  <p className="text-gray-300 mb-4">Kon PDF niet laden</p>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
                  >
                    Open in nieuw tabblad
                  </a>
                </div>
              )}

              {!fullscreenError && (
                <div 
                  className="bg-white shadow-2xl"
                  style={{ opacity: fullscreenLoading ? 0 : 1 }}
                >
                  <Document 
                    file={url} 
                    onLoadSuccess={onFullscreenLoadSuccess}
                    onLoadError={onFullscreenLoadError}
                    loading={null}
                    error={null}
                  >
                    {Array.from(new Array(fullscreenNumPages), (_, index) => (
                      <Page
                        key={`page_${index + 1}`}
                        pageNumber={index + 1}
                        width={getPageWidth() || 400}
                        renderTextLayer={false}
                        renderAnnotationLayer={false}
                        className={fullscreenNumPages > 1 ? 'mb-4 last:mb-0' : ''}
                      />
                    ))}
                  </Document>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
