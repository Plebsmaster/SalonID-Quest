import 'server-only'
import OpenAI from 'openai'
import { createClient } from '@supabase/supabase-js'
import { searchKnowledgeBase } from './vector-search'
import type { ChatMessage, ChatResponse } from './types'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
})

function getSupabaseClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  
  if (!supabaseUrl || !supabaseKey) {
    return null
  }
  
  return createClient(supabaseUrl, supabaseKey)
}

async function getOrCreateSession(sessionToken: string | undefined): Promise<{ sessionId: string; token: string }> {
  const supabase = getSupabaseClient()
  if (!supabase) {
    const newToken = crypto.randomUUID()
    return { sessionId: newToken, token: newToken }
  }

  if (sessionToken) {
    const { data: existingSession } = await supabase
      .from('chat_sessions')
      .select('id')
      .eq('session_token', sessionToken)
      .single()
    
    if (existingSession) {
      return { sessionId: existingSession.id, token: sessionToken }
    }
  }

  const newToken = crypto.randomUUID()
  const { data: newSession, error } = await supabase
    .from('chat_sessions')
    .insert({ session_token: newToken })
    .select('id')
    .single()

  if (error || !newSession) {
    console.error('[Chat] Failed to create session:', error)
    return { sessionId: newToken, token: newToken }
  }

  return { sessionId: newSession.id, token: newToken }
}

async function saveMessage(sessionId: string, role: 'user' | 'assistant', content: string): Promise<void> {
  const supabase = getSupabaseClient()
  if (!supabase) return

  const { error } = await supabase
    .from('chat_messages')
    .insert({
      session_id: sessionId,
      role,
      content
    })

  if (error) {
    console.error('[Chat] Failed to save message:', error)
  }
}

const SYSTEM_PROMPT = `Je bent een vriendelijke en behulpzame klantenservice medewerker van SalonID Design. 
Je helpt klanten met vragen over hun eigen merk, producten, en het design proces.

Belangrijke richtlijnen:
- Antwoord altijd in het Nederlands
- Wees vriendelijk en professioneel
- Als je het antwoord niet weet, geef dat eerlijk aan
- Verwijs klanten naar de klantenservice als je niet kunt helpen
- Houd antwoorden beknopt maar informatief

Gebruik de volgende context om vragen te beantwoorden:`

export async function generateChatResponse(
  userMessage: string,
  conversationHistory: ChatMessage[] = [],
  existingSessionToken?: string
): Promise<ChatResponse> {
  const { sessionId, token: sessionToken } = await getOrCreateSession(existingSessionToken)

  await saveMessage(sessionId, 'user', userMessage)

  const relevantDocs = await searchKnowledgeBase(userMessage, {
    matchThreshold: 0.75,
    matchCount: 5
  })

  const context = relevantDocs.length > 0
    ? relevantDocs.map(doc => `[${doc.title || 'Document'}]: ${doc.content}`).join('\n\n')
    : 'Geen specifieke informatie gevonden in de kennisbank.'

  const systemMessage = `${SYSTEM_PROMPT}\n\n${context}`

  const messages: OpenAI.ChatCompletionMessageParam[] = [
    { role: 'system', content: systemMessage },
    ...conversationHistory.slice(-10).map(msg => ({
      role: msg.role as 'user' | 'assistant',
      content: msg.content
    })),
    { role: 'user', content: userMessage }
  ]

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages,
    max_tokens: 1024
  })

  const assistantMessage = completion.choices[0].message.content || 'Sorry, ik kon geen antwoord genereren.'

  await saveMessage(sessionId, 'assistant', assistantMessage)

  return {
    message: assistantMessage,
    sessionToken,
    sources: relevantDocs.map(doc => ({
      title: doc.title || 'Onbekend',
      category: doc.category || 'Algemeen',
      similarity: doc.similarity || 0
    }))
  }
}
