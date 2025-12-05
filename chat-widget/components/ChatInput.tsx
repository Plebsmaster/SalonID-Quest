"use client"

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Loader2 } from 'lucide-react'

interface ChatInputProps {
  onSend: (message: string) => void
  disabled?: boolean
  placeholder?: string
}

export function ChatInput({ onSend, disabled, placeholder = "Stel je vraag..." }: ChatInputProps) {
  const [message, setMessage] = useState('')
  const [isFocused, setIsFocused] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`
    }
  }, [message])

  const handleSubmit = () => {
    if (message.trim() && !disabled) {
      onSend(message.trim())
      setMessage('')
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  const canSend = message.trim() && !disabled

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
      className="p-4 bg-white/80 backdrop-blur-xl border-t border-gray-100"
    >
      <motion.div 
        animate={{ 
          boxShadow: isFocused 
            ? '0 0 0 2px rgba(17, 24, 39, 0.1), 0 4px 12px rgba(0, 0, 0, 0.05)' 
            : '0 1px 3px rgba(0, 0, 0, 0.05)'
        }}
        transition={{ duration: 0.2 }}
        className="flex items-end gap-2 bg-gray-50/80 rounded-2xl p-2 border border-gray-200/50"
      >
        <textarea
          ref={textareaRef}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder={placeholder}
          disabled={disabled}
          rows={1}
          className="flex-1 resize-none bg-transparent px-3 py-2 text-sm focus:outline-none disabled:opacity-50 placeholder:text-gray-400"
          style={{ minHeight: '40px', maxHeight: '120px' }}
        />
        <AnimatePresence mode="wait">
          <motion.button
            key={disabled ? 'loading' : 'send'}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            whileHover={canSend ? { scale: 1.05 } : {}}
            whileTap={canSend ? { scale: 0.95 } : {}}
            onClick={handleSubmit}
            disabled={!canSend}
            className="h-10 w-10 rounded-xl bg-gradient-to-br from-gray-800 to-gray-900 text-white flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed transition-opacity shadow-lg"
          >
            {disabled ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              >
                <Loader2 className="w-4 h-4" />
              </motion.div>
            ) : (
              <motion.div
                animate={{ x: canSend ? 0 : -2 }}
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
              >
                <Send className="w-4 h-4" />
              </motion.div>
            )}
          </motion.button>
        </AnimatePresence>
      </motion.div>
      <p className="text-[10px] text-gray-400 text-center mt-2">
        Druk op Enter om te versturen
      </p>
    </motion.div>
  )
}
