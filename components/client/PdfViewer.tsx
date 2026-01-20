'use client'

import { useState } from 'react'
import { Loader2, X, ZoomIn, ExternalLink } from 'lucide-react'

interface PdfViewerProps {
  url: string
  title?: string
  width?: number
}

export default function PdfViewer({ url, title = 'PDF Document', width = 280 }: PdfViewerProps) {
  const [loading, setLoading] = useState(true)
  const [isFullscreen, setIsFullscreen] = useState(false)

  const height = Math.round(width * 1.4)

  return (
    <>
      <div 
        className="relative bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden group cursor-pointer hover:shadow-md transition-shadow"
        style={{ width, height }}
        onClick={() => setIsFullscreen(true)}
      >
        {loading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-50 z-10">
            <Loader2 className="w-8 h-8 text-purple-500 animate-spin" />
            <span className="text-sm text-gray-500 mt-2">PDF laden...</span>
          </div>
        )}
        
        <iframe
          src={`${url}#toolbar=0&navpanes=0&scrollbar=0`}
          className="w-full h-full border-0"
          onLoad={() => setLoading(false)}
          title={title}
        />
        
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center pointer-events-none">
          <div className="opacity-0 group-hover:opacity-100 transition-opacity bg-white/90 rounded-full p-2 shadow-lg">
            <ZoomIn className="w-5 h-5 text-gray-700" />
          </div>
        </div>
      </div>

      {isFullscreen && (
        <div 
          className="fixed inset-0 z-[9999] bg-black/90 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsFullscreen(false)
          }}
        >
          <div className="relative w-full max-w-4xl h-[90vh] bg-white rounded-lg shadow-2xl overflow-hidden">
            <div className="absolute top-0 left-0 right-0 bg-gradient-to-b from-black/50 to-transparent p-4 z-10 flex items-center justify-between">
              <h3 className="text-white font-medium truncate pr-4">{title}</h3>
              <div className="flex items-center gap-2">
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 px-3 py-1.5 bg-white/20 hover:bg-white/30 text-white text-sm rounded-lg transition-colors"
                  onClick={(e) => e.stopPropagation()}
                >
                  <ExternalLink className="w-4 h-4" />
                  Openen
                </a>
                <button
                  onClick={() => setIsFullscreen(false)}
                  className="p-1.5 bg-white/20 hover:bg-white/30 text-white rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            <iframe
              src={`${url}#toolbar=1&navpanes=0`}
              className="w-full h-full border-0"
              title={title}
            />
          </div>
        </div>
      )}
    </>
  )
}
