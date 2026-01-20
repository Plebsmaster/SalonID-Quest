'use client'

import { useState, useCallback } from 'react'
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

export default function PdfViewer({ url, title = 'PDF Document', width = 280 }: PdfViewerProps) {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [numPages, setNumPages] = useState<number>(0)

  const onLoadSuccess = useCallback(({ numPages }: { numPages: number }) => {
    setNumPages(numPages)
    setLoading(false)
    setError(false)
  }, [])

  const onLoadError = useCallback((err: Error) => {
    console.error('PDF load error:', err)
    setLoading(false)
    setError(true)
  }, [])

  const height = Math.round(width * 1.414)
  const displayTitle = title.replace(/\.pdf$/i, '')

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
        className="relative bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden cursor-pointer group hover:shadow-xl transition-all duration-300"
        style={{ width, minHeight: loading ? height : 'auto' }}
        onClick={() => setIsFullscreen(true)}
      >
        {loading && (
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
          onLoadSuccess={onLoadSuccess}
          onLoadError={onLoadError}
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

        {!loading && (
          <>
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="opacity-0 group-hover:opacity-100 transition-all duration-300 transform group-hover:scale-100 scale-90">
                <div className="bg-white/95 backdrop-blur-sm rounded-full p-3 shadow-xl">
                  <ZoomIn className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </div>

            <div className="absolute bottom-0 left-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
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
        >
          <div className="w-full h-full flex flex-col">
            <div className="flex-shrink-0 px-3 md:px-4 py-2 md:py-3 flex items-center justify-between bg-gray-900 border-b border-gray-800">
              <h3 className="text-white font-medium truncate pr-2 text-sm md:text-base flex items-center gap-2">
                <FileText className="w-4 h-4 md:w-5 md:h-5 text-purple-400 flex-shrink-0" />
                <span className="truncate">{displayTitle}</span>
                {numPages > 1 && (
                  <span className="text-gray-400 text-xs">({numPages} pagina&apos;s)</span>
                )}
              </h3>
              <div className="flex items-center gap-1.5 md:gap-2 flex-shrink-0">
                <a
                  href={url}
                  download={title}
                  className="flex items-center gap-1 px-2 md:px-3 py-1.5 bg-gray-700 hover:bg-gray-600 text-white text-xs md:text-sm rounded-lg transition-colors"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Download className="w-3.5 h-3.5 md:w-4 md:h-4" />
                  <span className="hidden sm:inline">Download</span>
                </a>
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 px-2 md:px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-xs md:text-sm rounded-lg transition-colors"
                  onClick={(e) => e.stopPropagation()}
                >
                  <ExternalLink className="w-3.5 h-3.5 md:w-4 md:h-4" />
                  <span className="hidden sm:inline">Nieuw tabblad</span>
                </a>
                <button
                  onClick={() => setIsFullscreen(false)}
                  className="p-1.5 md:p-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors"
                  aria-label="Sluiten"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            <div className="flex-1 overflow-auto bg-gray-800 flex justify-center p-4">
              <div className="bg-white shadow-2xl">
                <Document file={url} loading={null} error={null}>
                  {Array.from(new Array(numPages), (_, index) => (
                    <Page
                      key={`page_${index + 1}`}
                      pageNumber={index + 1}
                      width={Math.min(600, typeof window !== 'undefined' ? window.innerWidth - 32 : 500)}
                      renderTextLayer={false}
                      renderAnnotationLayer={false}
                      className="mb-4 last:mb-0"
                    />
                  ))}
                </Document>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
