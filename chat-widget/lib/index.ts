export { generateEmbedding, generateEmbeddings } from './embeddings'
export { searchKnowledgeBase, addToKnowledgeBase } from './vector-search'
export { generateChatResponse } from './chat-service'
export type { 
  ChatMessage, 
  ChatSession, 
  ChatRequest, 
  ChatResponse, 
  KnowledgeBaseDocument,
  EmbeddingResult 
} from './types'
