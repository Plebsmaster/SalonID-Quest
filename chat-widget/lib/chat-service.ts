import 'server-only'
import OpenAI from 'openai'
import { searchKnowledgeBase } from './vector-search'
import type { ChatMessage, ChatResponse } from './types'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
})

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
  conversationHistory: ChatMessage[] = []
): Promise<ChatResponse> {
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

  // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
  const completion = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages,
    max_tokens: 1024
  })

  const assistantMessage = completion.choices[0].message.content || 'Sorry, ik kon geen antwoord genereren.'

  const sessionToken = conversationHistory.length > 0 
    ? conversationHistory[0].id.split('-')[0] 
    : crypto.randomUUID()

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
