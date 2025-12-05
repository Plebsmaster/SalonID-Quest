import { NextRequest, NextResponse } from 'next/server'
import { generateChatResponse } from '@/chat-widget/lib/chat-service'
import type { ChatMessage, ChatRequest } from '@/chat-widget/lib/types'

export async function POST(request: NextRequest) {
  try {
    const body: ChatRequest & { history?: ChatMessage[]; sessionToken?: string } = await request.json()
    
    if (!body.message || typeof body.message !== 'string') {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      )
    }

    const response = await generateChatResponse(
      body.message,
      body.history || [],
      body.sessionToken
    )

    return NextResponse.json(response)
  } catch (error) {
    console.error('[Chat API] Error:', error)
    return NextResponse.json(
      { error: 'Failed to process chat message' },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json({
    status: 'ready',
    message: 'SalonID Chat Widget API'
  })
}
