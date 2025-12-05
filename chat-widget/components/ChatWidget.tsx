"use client"

import { useState, useCallback, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, MessageCircle } from 'lucide-react'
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
      }, 6000)
      return () => clearInterval(interval)
    }
  }, [isOpen, isMinimized, helperDismissed])

  useEffect(() => {
    if (!isOpen && !isMinimized && !helperDismissed) {
      const timeout = setTimeout(() => setShowHelperText(true), 3000)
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
    setIsMinimized(true)
  }

  if (!isOpen) {
    return (
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
        <AnimatePresence mode="wait">
          {showHelperText && !isMinimized && !helperDismissed && (
            <motion.div
              key={currentTextIndex}
              initial={{ opacity: 0, y: 8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="relative"
            >
              <div className="relative bg-[#1a1a2e] text-white rounded-2xl pl-4 pr-9 py-3 shadow-xl max-w-[200px]">
                <p className="text-sm font-medium leading-relaxed">
                  {helperTexts[currentTextIndex]}
                </p>
                <button
                  onClick={handleDismissHelper}
                  className="absolute top-2 right-2 w-5 h-5 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors"
                  aria-label="Sluiten"
                >
                  <X className="w-3 h-3 text-white/60" />
                </button>
                <div className="absolute -bottom-[6px] right-6 w-3 h-3 bg-[#1a1a2e] transform rotate-45" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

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
          <motion.button
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: 400, damping: 20 }}
            onClick={handleOpen}
            className="chat-widget-button"
            aria-label="Open chat"
          >
            <div className="chat-widget-glow" />
            <div className="chat-widget-inner">
              <img 
                src="https://cdn.shopify.com/s/files/1/0754/0388/6933/files/Favicon_-_SalonID_2.svg?v=1715093371" 
                alt="SalonID Assistant" 
                className="w-10 h-10 object-contain"
              />
            </div>
            <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-400 rounded-full border-2 border-white z-10" />
          </motion.button>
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
        "bottom-0 right-0 sm:bottom-6 sm:right-6",
        "w-full sm:w-[400px] h-[90vh] sm:h-[600px] sm:max-h-[80vh]"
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
