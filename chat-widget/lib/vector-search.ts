import 'server-only'
import { createClient } from '@supabase/supabase-js'
import { generateEmbedding } from './embeddings'
import type { KnowledgeBaseDocument } from './types'

function getSupabaseClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseKey) {
    throw new Error('Missing Supabase credentials')
  }

  return createClient(supabaseUrl, supabaseKey)
}

export async function searchKnowledgeBase(
  query: string,
  options: {
    matchThreshold?: number
    matchCount?: number
    category?: string
  } = {}
): Promise<KnowledgeBaseDocument[]> {
  const {
    matchThreshold = 0.78,
    matchCount = 5,
    category
  } = options

  const { embedding } = await generateEmbedding(query)
  const supabase = getSupabaseClient()

  const { data, error } = await supabase.rpc('match_knowledge_base', {
    query_embedding: embedding,
    match_threshold: matchThreshold,
    match_count: matchCount
  })

  if (error) {
    console.error('[VectorSearch] Error searching knowledge base:', error)
    throw error
  }

  let results = data as KnowledgeBaseDocument[]

  if (category) {
    results = results.filter(doc => doc.category === category)
  }

  return results
}

export async function addToKnowledgeBase(
  documents: {
    content: string
    title?: string
    category?: string
    metadata?: Record<string, unknown>
  }[]
): Promise<void> {
  const supabase = getSupabaseClient()

  for (const doc of documents) {
    const { embedding } = await generateEmbedding(doc.content)

    const { error } = await supabase.from('chat_knowledge_base').insert({
      content: doc.content,
      embedding,
      title: doc.title,
      category: doc.category,
      metadata: doc.metadata || {}
    })

    if (error) {
      console.error('[VectorSearch] Error adding document:', error)
      throw error
    }
  }
}
