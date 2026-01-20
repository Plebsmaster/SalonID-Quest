'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { Loader2 } from 'lucide-react'
import * as pdfjsLib from 'pdfjs-dist/build/pdf.mjs'
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

type PDFDocumentProxy = Awaited<ReturnType<typeof pdfjsLib.getDocument>['promise']>
type PDFPageProxy = Awaited<ReturnType<PDFDocumentProxy['getPage']>>
interface RenderTask { promise: Promise<void>; cancel: () => void }

if (typeof window !== 'undefined' && !pdfjsLib.GlobalWorkerOptions.workerSrc) {
  pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker
  console.log('[MobilePdfCanvas] Worker configured:', pdfjsWorker)
}

interface MobilePdfCanvasProps {
  url: string
  title?: string
}

export default function MobilePdfCanvas({ url, title = 'PDF' }: MobilePdfCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const pdfDocRef = useRef<PDFDocumentProxy | null>(null)
  const pdfPageRef = useRef<PDFPageProxy | null>(null)
  const renderTaskRef = useRef<RenderTask | null>(null)
  const isRenderingRef = useRef(false)

  const renderPage = useCallback(async () => {
    const page = pdfPageRef.current
    const canvas = canvasRef.current
    const container = containerRef.current

    if (!page || !canvas || !container || isRenderingRef.current) return

    if (renderTaskRef.current) {
      try {
        renderTaskRef.current.cancel()
      } catch {}
      renderTaskRef.current = null
    }

    const context = canvas.getContext('2d')
    if (!context) return

    isRenderingRef.current = true

    try {
      const containerWidth = container.clientWidth || window.innerWidth - 32
      const containerHeight = container.clientHeight || window.innerHeight - 120

      const originalViewport = page.getViewport({ scale: 1 })
      
      const scaleX = containerWidth / originalViewport.width
      const scaleY = containerHeight / originalViewport.height
      const scale = Math.min(scaleX, scaleY) * 0.90

      const viewport = page.getViewport({ scale })

      const pixelRatio = window.devicePixelRatio || 1
      canvas.width = viewport.width * pixelRatio
      canvas.height = viewport.height * pixelRatio
      canvas.style.width = `${viewport.width}px`
      canvas.style.height = `${viewport.height}px`

      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)

      const renderTask = (page as any).render({
        canvasContext: context,
        viewport: viewport
      })

      renderTaskRef.current = renderTask as RenderTask
      await renderTask.promise

      const samplePoints = [
        [Math.floor(canvas.width * 0.25), Math.floor(canvas.height * 0.25)],
        [Math.floor(canvas.width * 0.5), Math.floor(canvas.height * 0.5)],
        [Math.floor(canvas.width * 0.75), Math.floor(canvas.height * 0.75)],
        [Math.floor(canvas.width * 0.25), Math.floor(canvas.height * 0.75)],
        [Math.floor(canvas.width * 0.75), Math.floor(canvas.height * 0.25)]
      ]
      
      let hasContent = false
      for (const [x, y] of samplePoints) {
        const pixel = context.getImageData(x, y, 1, 1).data
        if (pixel[0] !== 255 || pixel[1] !== 255 || pixel[2] !== 255) {
          hasContent = true
          break
        }
      }
      
      if (!hasContent) {
        throw new Error('Canvas rendered blank')
      }
    } catch (err: unknown) {
      const error = err as { name?: string; message?: string }
      if (error?.name !== 'RenderingCancelledException') {
        console.error('Render error:', err)
        throw err
      }
    } finally {
      isRenderingRef.current = false
      renderTaskRef.current = null
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    let timeoutId: NodeJS.Timeout | null = null

    const loadPdf = async () => {
      if (!canvasRef.current || !containerRef.current) return

      try {
        setLoading(true)
        setError(null)

        timeoutId = setTimeout(() => {
          if (!cancelled && loading) {
            setError('fallback')
            setLoading(false)
          }
        }, 15000)

        const loadingTask = pdfjsLib.getDocument({
          url,
          disableAutoFetch: false,
          disableStream: false
        })
        
        const pdf = await loadingTask.promise
        
        if (cancelled) {
          pdf.destroy()
          return
        }

        pdfDocRef.current = pdf
        const page = await pdf.getPage(1)
        
        if (cancelled) {
          pdf.destroy()
          return
        }

        pdfPageRef.current = page
        
        try {
          await renderPage()
        } catch (renderErr) {
          console.error('Render failed, falling back to iframe:', renderErr)
          if (timeoutId) clearTimeout(timeoutId)
          if (!cancelled) {
            setError('fallback')
            setLoading(false)
          }
          return
        }
        
        if (timeoutId) clearTimeout(timeoutId)
        setLoading(false)
      } catch (err) {
        if (!cancelled) {
          console.error('PDF load error:', err)
          setError('fallback')
          setLoading(false)
        }
      }
    }

    loadPdf()

    return () => {
      cancelled = true
      if (timeoutId) clearTimeout(timeoutId)
      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel()
        } catch {}
      }
      if (pdfDocRef.current) {
        try {
          pdfDocRef.current.destroy()
        } catch {}
      }
      pdfPageRef.current = null
      pdfDocRef.current = null
    }
  }, [url, renderPage])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let resizeTimeout: NodeJS.Timeout | null = null

    const resizeObserver = new ResizeObserver(() => {
      if (resizeTimeout) clearTimeout(resizeTimeout)
      resizeTimeout = setTimeout(() => {
        if (pdfPageRef.current && !isRenderingRef.current) {
          renderPage()
        }
      }, 150)
    })

    resizeObserver.observe(container)

    return () => {
      if (resizeTimeout) clearTimeout(resizeTimeout)
      resizeObserver.disconnect()
    }
  }, [renderPage])

  return (
    <div 
      ref={containerRef}
      className="absolute inset-0 flex items-center justify-center"
      style={{ touchAction: 'none', backgroundColor: '#525659' }}
    >
      {loading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center z-10" style={{ backgroundColor: '#525659' }}>
          <Loader2 className="w-8 h-8 text-white animate-spin" />
          <span className="text-sm text-white mt-2">PDF laden...</span>
        </div>
      )}
      
      {error && (
        <div className="absolute inset-0 flex items-center justify-center z-10 p-4" style={{ backgroundColor: '#525659' }}>
          <div 
            className="relative bg-white shadow-xl rounded-lg overflow-hidden"
            style={{
              width: '100%',
              maxWidth: '400px',
              aspectRatio: '1 / 1.4142'
            }}
          >
            <iframe
              src={`${url}#toolbar=0&navpanes=0&view=Fit`}
              className="w-full h-full border-0"
              style={{ pointerEvents: 'none' }}
              title={title}
            />
            <div className="absolute inset-0" style={{ pointerEvents: 'auto' }} />
          </div>
        </div>
      )}

      <canvas
        ref={canvasRef}
        className="bg-white shadow-xl rounded-lg"
        style={{ 
          maxWidth: '100%', 
          maxHeight: '100%',
          display: loading || error ? 'none' : 'block'
        }}
        aria-label={title}
      />
    </div>
  )
}
