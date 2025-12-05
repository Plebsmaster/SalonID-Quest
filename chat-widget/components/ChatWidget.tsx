"use client"

import { useState, useCallback, useRef } from 'react'
import { MessageCircle, X } from 'lucide-react'
import { ChatWindow } from './ChatWindow'
import { cn } from '@/lib/utils'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

export function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const [isMinimized, setIsMinimized] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const sessionTokenRef = useRef<string | undefined>(undefined)

  const handleSendMessage = useCallback(async (content: string) => {
    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setIsLoading(true)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: content,
          sessionToken: sessionTokenRef.current,
          history: messages.map(m => ({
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
      <button
        onClick={handleOpen}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-gray-900 hover:bg-gray-800 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center group"
        aria-label="Open chat"
      >
        <MessageCircle className="w-6 h-6 transition-transform group-hover:scale-110" />
        <span className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white" />
      </button>
    )
  }

  if (isMinimized) {
    return (
      <button
        onClick={() => setIsMinimized(false)}
        className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-gray-900 hover:bg-gray-800 text-white px-4 py-3 rounded-full shadow-lg hover:shadow-xl transition-all duration-200"
        aria-label="Expand chat"
      >
        <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
          <img src="/salonidz.svg" alt="SalonID" className="w-5 h-5" />
        </div>
        <span className="text-sm font-medium">SalonID Assistent</span>
        <X 
          className="w-4 h-4 ml-2 hover:text-gray-300" 
          onClick={(e) => {
            e.stopPropagation()
            handleClose()
          }}
        />
      </button>
    )
  }

  return (
    <div className={cn(
      "fixed z-50 transition-all duration-300",
      "bottom-0 right-0 sm:bottom-6 sm:right-6",
      "w-full sm:w-96 h-[85vh] sm:h-[600px] sm:max-h-[80vh]"
    )}>
      <ChatWindow
        messages={messages}
        isLoading={isLoading}
        onSendMessage={handleSendMessage}
        onClose={handleClose}
        onMinimize={handleMinimize}
      />
    </div>
  )
}
