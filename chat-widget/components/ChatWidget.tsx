"use client"

import { useState, useCallback, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'
import { ChatWindow } from './ChatWindow'
import { cn } from '@/lib/utils'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

const helperTexts = [
  "Kan ik je helpen?",
  "Begrijp je een vraag niet?",
  "Vragen over de vragenlijst?",
  "Hulp nodig bij het kiezen?"
]

export function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const [isMinimized, setIsMinimized] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [currentTextIndex, setCurrentTextIndex] = useState(0)
  const [showHelperText, setShowHelperText] = useState(false)
  const [helperDismissed, setHelperDismissed] = useState(false)
  const sessionTokenRef = useRef<string | undefined>(undefined)

  useEffect(() => {
    if (!isOpen && !isMinimized && !helperDismissed) {
      const interval = setInterval(() => {
        setCurrentTextIndex((prev) => (prev + 1) % helperTexts.length)
      }, 12000)
      return () => clearInterval(interval)
    }
  }, [isOpen, isMinimized, helperDismissed])

  useEffect(() => {
    if (!isOpen && !isMinimized && !helperDismissed) {
      const timeout = setTimeout(() => setShowHelperText(true), 2000)
      return () => clearTimeout(timeout)
    }
  }, [isOpen, isMinimized, helperDismissed])

  const handleDismissHelper = (e: React.MouseEvent) => {
    e.stopPropagation()
    setShowHelperText(false)
    setHelperDismissed(true)
  }

  const handleSendMessage = useCallback(async (content: string) => {
    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content,
      timestamp: new Date()
    }

    const updatedMessages = [...messages, userMessage]
    setMessages(updatedMessages)
    setIsLoading(true)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: content,
          sessionToken: sessionTokenRef.current,
          history: updatedMessages.map(m => ({
            id: m.id,
            role: m.role,
            content: m.content,
            timestamp: m.timestamp
          }))
        })
      })

      if (!response.ok) {
        throw new Error('Failed to send message')
      }

      const data = await response.json()

      if (data.sessionToken) {
        sessionTokenRef.current = data.sessionToken
      }

      const assistantMessage: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: data.message,
        timestamp: new Date()
      }

      setMessages(prev => [...prev, assistantMessage])
    } catch (error) {
      console.error('[ChatWidget] Error:', error)
      const errorMessage: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: 'Sorry, er is iets misgegaan. Probeer het later opnieuw.',
        timestamp: new Date()
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }, [messages])

  const handleOpen = () => {
    setIsOpen(true)
    setIsMinimized(false)
    setShowHelperText(false)
  }

  const handleClose = () => {
    setIsOpen(false)
    setIsMinimized(false)
  }

  const handleMinimize = () => {
    setIsOpen(false)
    setIsMinimized(false)
  }

  if (!isOpen) {
    return (
      <div className="fixed bottom-20 right-4 sm:bottom-24 sm:right-6 z-50">
        {isMinimized ? (
          <motion.button
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setIsMinimized(false)}
            className="flex items-center gap-3 bg-white hover:bg-gray-50 text-gray-800 px-4 py-3 rounded-full shadow-lg border border-gray-100 transition-colors"
            aria-label="Open chat venster"
          >
            <img 
              src="https://cdn.shopify.com/s/files/1/0754/0388/6933/files/Favicon_-_SalonID_2.svg?v=1715093371" 
              alt="SalonID" 
              className="w-8 h-8"
            />
            <span className="text-sm font-medium">SalonID Assistent</span>
            <X 
              className="w-4 h-4 text-gray-400 hover:text-gray-600 ml-1" 
              onClick={(e) => {
                e.stopPropagation()
                handleClose()
              }}
            />
          </motion.button>
        ) : (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: "spring", stiffness: 400, damping: 20 }}
            onClick={handleOpen}
            className="assistant-fab group cursor-pointer"
            role="button"
            tabIndex={0}
            aria-label="Open chat"
            onKeyDown={(e) => e.key === 'Enter' && handleOpen()}
          >
            <div className="assistant-fab-bg" />
            <div className="assistant-fab-content">
              <div className="assistant-fab-avatar-clean">
                <img 
                  src="https://cdn.shopify.com/s/files/1/0754/0388/6933/files/Favicon_-_SalonID_2.svg?v=1715093371" 
                  alt="SalonID" 
                  className="w-9 h-9 object-contain"
                />
              </div>
              <AnimatePresence mode="wait">
                {showHelperText && !helperDismissed ? (
                  <motion.div
                    key={currentTextIndex}
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: "auto" }}
                    exit={{ opacity: 0, width: 0 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                    className="assistant-fab-text"
                  >
                    <span>{helperTexts[currentTextIndex]}</span>
                    <button
                      onClick={handleDismissHelper}
                      className="ml-2 p-0.5 rounded-full hover:bg-white/20 transition-colors"
                      aria-label="Sluiten"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </motion.div>
                ) : (
                  <motion.span
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: "auto" }}
                    className="assistant-fab-label"
                  >
                    Chat
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
            <div className="assistant-fab-pulse" />
          </motion.div>
        )}
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, y: 20 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      className={cn(
        "fixed z-50",
        "bottom-0 right-0 sm:bottom-24 sm:right-6",
        "w-full sm:w-[400px] h-[90vh] sm:h-[600px] sm:max-h-[70vh]"
      )}
    >
      <ChatWindow
        messages={messages}
        isLoading={isLoading}
        onSendMessage={handleSendMessage}
        onClose={handleClose}
        onMinimize={handleMinimize}
      />
    </motion.div>
  )
}
