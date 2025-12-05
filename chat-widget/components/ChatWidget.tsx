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
  const [showHelperText, setShowHelperText] = useState(true)
  const sessionTokenRef = useRef<string | undefined>(undefined)

  useEffect(() => {
    if (!isOpen && !isMinimized) {
      const interval = setInterval(() => {
        setCurrentTextIndex((prev) => (prev + 1) % helperTexts.length)
      }, 4000)
      return () => clearInterval(interval)
    }
  }, [isOpen, isMinimized])

  useEffect(() => {
    if (!isOpen && !isMinimized) {
      const timeout = setTimeout(() => setShowHelperText(true), 2000)
      return () => clearTimeout(timeout)
    }
  }, [isOpen, isMinimized])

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
          {showHelperText && !isMinimized && (
            <motion.div
              key={currentTextIndex}
              initial={{ opacity: 0, y: 10, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.9 }}
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
              className="relative bg-white rounded-2xl px-4 py-2.5 shadow-lg border border-gray-100 max-w-[200px]"
            >
              <p className="text-sm text-gray-700 font-medium">
                {helperTexts[currentTextIndex]}
              </p>
              <div className="absolute -bottom-2 right-6 w-4 h-4 bg-white border-r border-b border-gray-100 transform rotate-45" />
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
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: 400, damping: 20 }}
            onClick={handleOpen}
            className="relative w-16 h-16 rounded-full shadow-xl hover:shadow-2xl transition-shadow flex items-center justify-center group overflow-hidden"
            aria-label="Open chat"
          >
            <motion.div
              animate={{ 
                scale: [1, 1.2, 1],
              }}
              transition={{ 
                duration: 2,
                repeat: Infinity,
                repeatDelay: 3
              }}
              className="absolute inset-0 bg-gradient-to-br from-purple-400/20 to-pink-400/20 rounded-full"
            />
            <img 
              src="https://cdn.shopify.com/s/files/1/0754/0388/6933/files/Favicon_-_SalonID_2.svg?v=1715093371" 
              alt="SalonID Assistant" 
              className="w-full h-full object-contain p-1"
            />
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white shadow-sm" />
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
