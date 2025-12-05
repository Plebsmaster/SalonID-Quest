export interface ChatMessage {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: Date
}

export interface ChatSession {
  id: string
  sessionToken: string
  messages: ChatMessage[]
  createdAt: Date
}

export interface KnowledgeBaseDocument {
  id: string
  content: string
  embedding?: number[]
  metadata: Record<string, unknown>
  category?: string
  title?: string
  similarity?: number
}

export interface ChatRequest {
  message: string
  sessionToken?: string
}

export interface ChatResponse {
  message: string
  sessionToken: string
  sources?: {
    title: string
    category: string
    similarity: number
  }[]
}

export interface EmbeddingResult {
  embedding: number[]
  tokens: number
}
