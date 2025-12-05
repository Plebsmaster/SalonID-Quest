import 'server-only'
import OpenAI from 'openai'
import type { EmbeddingResult } from './types'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
})

export async function generateEmbedding(text: string): Promise<EmbeddingResult> {
  const response = await openai.embeddings.create({
    model: 'text-embedding-3-small',
    input: text.replace(/\n/g, ' ').trim()
  })

  return {
    embedding: response.data[0].embedding,
    tokens: response.usage.total_tokens
  }
}

export async function generateEmbeddings(texts: string[]): Promise<EmbeddingResult[]> {
  const cleanedTexts = texts.map(text => text.replace(/\n/g, ' ').trim())
  
  const response = await openai.embeddings.create({
    model: 'text-embedding-3-small',
    input: cleanedTexts
  })

  return response.data.map((item: { embedding: number[] }) => ({
    embedding: item.embedding,
    tokens: Math.floor(response.usage.total_tokens / texts.length)
  }))
}
