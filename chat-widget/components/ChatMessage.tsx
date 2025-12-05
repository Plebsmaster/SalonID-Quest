"use client"

import { cn } from '@/lib/utils'
import { Bot, User } from 'lucide-react'

interface ChatMessageProps {
  role: 'user' | 'assistant'
  content: string
  timestamp?: Date
}

export function ChatMessage({ role, content, timestamp }: ChatMessageProps) {
  const isAssistant = role === 'assistant'

  return (
    <div className={cn(
      "flex gap-3 p-3",
      isAssistant ? "bg-gray-50" : "bg-white"
    )}>
      <div className={cn(
        "flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center",
        isAssistant ? "bg-gray-900 text-white" : "bg-gray-200 text-gray-600"
      )}>
        {isAssistant ? (
          <Bot className="w-4 h-4" />
        ) : (
          <User className="w-4 h-4" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-gray-800 whitespace-pre-wrap break-words">
          {content}
        </p>
        {timestamp && (
          <p className="text-xs text-gray-400 mt-1">
            {timestamp.toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' })}
          </p>
        )}
      </div>
    </div>
  )
}
