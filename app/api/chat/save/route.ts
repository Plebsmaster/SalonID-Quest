import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

export async function POST(request: NextRequest) {
  try {
    const { messages } = await request.json() as { messages: Message[] }

    if (!messages || messages.length === 0) {
      return NextResponse.json({ success: true, message: 'No messages to save' })
    }

    const { error } = await supabase
      .from('chat_conversations')
      .insert({
        messages: messages.map(m => ({
          role: m.role,
          content: m.content,
          timestamp: m.timestamp
        })),
        handoff_type: 'whatsapp',
        created_at: new Date().toISOString()
      })

    if (error) {
      console.error('Failed to save conversation:', error)
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error saving conversation:', error)
    return NextResponse.json({ success: false, error: 'Failed to save conversation' }, { status: 500 })
  }
}
