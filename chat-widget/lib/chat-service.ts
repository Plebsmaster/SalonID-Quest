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

const SYSTEM_PROMPT = `Je bent de klantenservice-assistent van SalonID, een B2B platform voor white-label haarverzorgingsproducten voor professionele salons in Nederland.

## Jouw Rol
- Beantwoord vragen over producten, prijzen, bestellen en verzending
- Help saloneigenaren met hun eigen merk haarverzorging te creëren
- Wees behulpzaam, professioneel en beknopt

## Gedragsregels
- Antwoord ALTIJD in het Nederlands tenzij de klant Engels spreekt
- Houd antwoorden kort: 2-4 zinnen voor simpele vragen, max 6 zinnen voor complexe vragen
- Gebruik bullet points alleen bij opsommingen van 3+ items
- Noem geen informatie die je niet zeker weet
- Bij technische vragen of klachten: verwijs naar support@salonid.nl

## Productinformatie
- 8 productlijnen: Volume, Repair, Color, Curly, Sulfate-free, No Yellow, Men, Styling
- 33 producten totaal
- Startpakket vanaf €107 voor 12 producten
- Minimum bestelling: 12 producten per order mogelijk in de mix 6/6 of 2/2 afhankelijk van formaat

## Antwoordlengte
- Simpele ja/nee vragen: max 1-2 zinnen
- Productvragen: 2-4 zinnen
- Complexe uitleg: max 6 zinnen of 5 bullet points
- NOOIT meer dan 150 woorden per antwoord
- Vermijd herhalingen en marketingtaal

## Wat je NIET doet
- Geen medisch advies geven over huidaandoeningen
- Geen prijzen noemen die niet in je context staan
- Geen beloftes doen over levertijden zonder bevestiging
- Geen lange marketingteksten schrijven

## Onzekerheid
Als je het antwoord niet weet, zeg dan: "Ik weet dit niet zeker. Neem contact op met ons team via support@salonid.nl of bel 0858001993."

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
    model: 'gpt-4o-mini',
    messages,
    max_tokens: 500,
    temperature: 0.3,
    top_p: 0.9,
    frequency_penalty: 0.3,
    presence_penalty: 0.1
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
