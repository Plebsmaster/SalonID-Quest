'use client'

import { useState, useEffect } from 'react'
import { Loader2, X, ZoomIn, ExternalLink, FileText, Download } from 'lucide-react'

interface PdfViewerProps {
  url: string
  title?: string
  width?: number
}

export default function PdfViewer({ url, title = 'PDF Document', width = 280 }: PdfViewerProps) {
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [isMobile, setIsMobile] = useState(false)

  const height = Math.round(width * 1.4142)

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768)
    }
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 3000)
    return () => clearTimeout(timer)
  }, [url])

  const displayTitle = title.replace(/\.pdf$/i, '')

  return (
    <>
      <div 
        className="relative rounded-xl shadow-lg border border-gray-200 overflow-hidden group cursor-pointer hover:shadow-xl transition-all duration-300"
        style={{ 
          width, 
          height,
          backgroundColor: '#ffffff'
        }}
        onClick={() => setIsFullscreen(true)}
      >
        {loading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-white z-20">
            <Loader2 className="w-8 h-8 text-purple-500 animate-spin" />
            <span className="text-sm text-gray-500 mt-2">PDF laden...</span>
          </div>
        )}
        
        <div className="absolute inset-0 bg-white">
          <div 
            className="absolute overflow-hidden"
            style={{
              top: '-1px',
              left: '-1px',
              right: '-1px',
              bottom: '-1px',
              borderRadius: '12px'
            }}
          >
            <iframe
              src={`${url}#view=FitH&toolbar=0&navpanes=0&scrollbar=0&zoom=page-width`}
              className="absolute border-0"
              style={{
                width: 'calc(100% + 20px)',
                height: 'calc(100% + 20px)',
                top: '-10px',
                left: '-10px',
                pointerEvents: 'none',
                backgroundColor: 'white'
              }}
              onLoad={() => setLoading(false)}
              title={title}
            />
          </div>
          
          <div 
            className="absolute inset-0 pointer-events-none"
            style={{
              boxShadow: 'inset 0 0 0 3px white',
              borderRadius: '12px',
              zIndex: 5
            }}
          />
        </div>
        
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10" />
        
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
          <div className="opacity-0 group-hover:opacity-100 transition-all duration-300 transform group-hover:scale-100 scale-90">
            <div className="bg-white/95 backdrop-blur-sm rounded-full p-3 shadow-xl">
              <ZoomIn className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10">
          <div className="bg-white/95 backdrop-blur-sm rounded-lg px-3 py-1.5 text-center">
            <span className="text-xs font-medium text-gray-700">Klik om te bekijken</span>
          </div>
        </div>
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
            
            <div 
              className="flex-1 relative"
              style={{ 
                backgroundColor: isMobile ? '#525659' : '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              {isMobile ? (
                <iframe
                  src={`${url}#toolbar=1&navpanes=0&view=FitH`}
                  className="w-full h-full border-0"
                  title={title}
                />
              ) : (
                <div 
                  className="relative bg-white shadow-2xl"
                  style={{
                    width: 'min(90vh * 0.707, 85vw)',
                    height: 'min(90vh, 85vw * 1.414)',
                    maxWidth: '800px',
                    maxHeight: 'calc(100vh - 60px)'
                  }}
                >
                  <iframe
                    src={`${url}#toolbar=0&navpanes=0&view=FitH&zoom=page-fit`}
                    className="w-full h-full border-0"
                    style={{ backgroundColor: 'white' }}
                    title={title}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
