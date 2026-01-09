"use client"

import { useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Minimize2, MessageCircle } from 'lucide-react'
import { ChatMessage } from './ChatMessage'
import { ChatInput } from './ChatInput'
import { TypingIndicator } from './TypingIndicator'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

interface ChatWindowProps {
  messages: Message[]
  isLoading: boolean
  onSendMessage: (message: string) => void
  onClose: () => void
  onMinimize: () => void
}

const WHATSAPP_NUMBER = '31858001993'

function formatConversationForWhatsApp(messages: Message[]): string {
  if (messages.length === 0) {
    return 'Hallo, ik heb een vraag over SalonID.'
  }
  
  const conversationSummary = messages
    .slice(-6)
    .map(m => `${m.role === 'user' ? 'Ik' : 'Bot'}: ${m.content}`)
    .join('\n')
  
  return `Hallo, ik wil graag verder praten met een medewerker.\n\nMijn gesprek tot nu toe:\n${conversationSummary}`
}

const quickQuestions = [
  "Wat is SalonID?",
  "Hoe werkt het proces?",
  "Welke stijlen zijn er?"
]

export function ChatWindow({ 
  messages, 
  isLoading, 
  onSendMessage, 
  onClose,
  onMinimize 
}: ChatWindowProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const scrollContainerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({
        top: scrollContainerRef.current.scrollHeight,
        behavior: 'smooth'
      })
    }
  }, [messages, isLoading])

  const handleWhatsAppHandoff = async () => {
    try {
      await fetch('/api/chat/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages })
      })
    } catch (error) {
      console.error('Failed to save conversation:', error)
    }
    
    const message = formatConversationForWhatsApp(messages)
    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
    
    // Use location.href for better mobile support (window.open often blocked on mobile)
    window.location.href = whatsappUrl
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.95 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      className="flex flex-col h-full bg-gradient-to-b from-gray-50 to-white rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden border border-gray-200/50"
    >
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex items-center justify-between px-5 py-4 bg-white border-b border-gray-100"
      >
        <div className="flex items-center gap-3">
          <motion.div 
            whileHover={{ scale: 1.05, rotate: 5 }}
            transition={{ type: "spring", stiffness: 400, damping: 20 }}
            className="w-10 h-10 rounded-full flex items-center justify-center overflow-hidden"
          >
            <img 
              src="https://cdn.shopify.com/s/files/1/0754/0388/6933/files/Favicon_-_SalonID_2.svg?v=1715093371" 
              alt="SalonID" 
              className="w-full h-full object-contain"
            />
          </motion.div>
          <div>
            <h3 className="font-semibold text-gray-900 text-sm">SalonID Assistent</h3>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <p className="text-xs text-gray-500">Online</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <motion.button
            whileHover={{ scale: 1.1, backgroundColor: 'rgba(0,0,0,0.05)' }}
            whileTap={{ scale: 0.95 }}
            onClick={onMinimize}
            className="h-8 w-8 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors"
          >
            <Minimize2 className="w-4 h-4" />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.1, backgroundColor: 'rgba(0,0,0,0.05)' }}
            whileTap={{ scale: 0.95 }}
            onClick={onClose}
            className="h-8 w-8 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-4 h-4" />
          </motion.button>
        </div>
      </motion.div>

      <div 
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto overflow-x-hidden scroll-smooth chat-scrollbar"
        style={{
          scrollbarWidth: 'thin',
          scrollbarColor: 'rgba(0, 0, 0, 0.15) transparent'
        }}
      >
        <AnimatePresence mode="popLayout">
          {messages.length === 0 ? (
            <motion.div
              key="welcome"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ type: "spring", stiffness: 400, damping: 25 }}
              className="p-6"
            >
              <div className="text-center mb-6">
                <motion.div 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 400, damping: 20, delay: 0.2 }}
                  className="w-20 h-20 mx-auto mb-4 rounded-full flex items-center justify-center overflow-hidden"
                >
                  <img 
                    src="https://cdn.shopify.com/s/files/1/0754/0388/6933/files/Favicon_-_SalonID_2.svg?v=1715093371" 
                    alt="SalonID" 
                    className="w-full h-full object-contain"
                  />
                </motion.div>
                <motion.h4 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="font-semibold text-gray-900 mb-2 text-lg"
                >
                  Hoi! Ik ben je SalonID Assistent
                </motion.h4>
                <motion.p 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="text-sm text-gray-500"
                >
                  Stel je vraag over producten, het proces of je eigen merk.
                </motion.p>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="space-y-2"
              >
                <p className="text-xs text-gray-400 font-medium uppercase tracking-wider mb-3">
                  Veelgestelde vragen
                </p>
                {quickQuestions.map((question, index) => (
                  <motion.button
                    key={question}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 + index * 0.1 }}
                    whileHover={{ scale: 1.02, x: 4 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => onSendMessage(question)}
                    className="w-full text-left px-4 py-3 bg-white rounded-xl border border-gray-100 text-sm text-gray-700 hover:border-gray-200 hover:shadow-sm transition-all"
                  >
                    {question}
                  </motion.button>
                ))}
              </motion.div>
            </motion.div>
          ) : (
            <div className="py-4 space-y-1">
              {messages.map((message, index) => (
                <ChatMessage
                  key={message.id}
                  role={message.role}
                  content={message.content}
                  timestamp={message.timestamp}
                  index={index}
                />
              ))}
              <AnimatePresence>
                {isLoading && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="px-4 py-2"
                  >
                    <TypingIndicator />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      <div className="px-4 pb-2">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleWhatsAppHandoff}
          className="w-full flex items-center justify-center gap-2 py-2.5 bg-[#25D366] hover:bg-[#20bd5a] text-white text-sm font-medium rounded-xl transition-colors"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
          </svg>
          Chat met een medewerker
        </motion.button>
      </div>

      <ChatInput 
        onSend={onSendMessage} 
        disabled={isLoading}
      />
    </motion.div>
  )
}
