import 'dotenv/config'
import { createClient } from '@supabase/supabase-js'
import OpenAI from 'openai'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
})

interface KnowledgeEntry {
  title: string
  content: string
  category: string
  metadata?: Record<string, unknown>
}

async function generateEmbedding(text: string): Promise<number[]> {
  const response = await openai.embeddings.create({
    model: 'text-embedding-3-small',
    input: text
  })
  return response.data[0].embedding
}

async function addKnowledgeEntry(entry: KnowledgeEntry): Promise<void> {
  const searchableText = `${entry.title}\n\n${entry.content}`
  const embedding = await generateEmbedding(searchableText)
  
  const { error } = await supabase
    .from('chat_knowledge_base')
    .insert({
      title: entry.title,
      content: entry.content,
      category: entry.category,
      embedding: embedding,
      metadata: entry.metadata || {}
    })
  
  if (error) {
    console.error(`Failed to add: ${entry.title}`, error)
  } else {
    console.log(`Added: ${entry.title}`)
  }
}

async function addMultipleEntries(entries: KnowledgeEntry[]): Promise<void> {
  console.log(`Adding ${entries.length} knowledge base entries...\n`)
  
  for (const entry of entries) {
    await addKnowledgeEntry(entry)
    await new Promise(resolve => setTimeout(resolve, 200))
  }
  
  console.log('\nDone!')
}

const salonIdFAQ: KnowledgeEntry[] = [
  {
    title: "What is SalonID Design?",
    content: "SalonID Design is a custom salon product design platform. We help salon owners and beauty professionals create personalized branding for their products. Our service includes custom label design, product customization, and brand identity creation for hair care, skincare, and beauty products.",
    category: "general"
  },
  {
    title: "How does the design process work?",
    content: "The design process is simple: 1) Fill out our questionnaire to tell us about your style preferences, colors, and brand vision. 2) Provide your contact and business details. 3) Verify your phone number with a code. 4) Our team creates your custom design. 5) You receive your personalized product designs ready for production.",
    category: "process"
  },
  {
    title: "How long does it take to receive my design?",
    content: "After completing the questionnaire, you will typically receive your initial design concepts within 3-5 business days. Revisions and final approval usually take an additional 2-3 business days depending on your feedback.",
    category: "timeline"
  },
  {
    title: "What information do I need to provide?",
    content: "You'll need to provide: your preferred design style (modern, elegant, minimalist, etc.), color preferences, your business name and contact details, phone number for verification, and optionally your company registration number (KVK number for Dutch businesses).",
    category: "requirements"
  },
  {
    title: "Can I make changes to my design?",
    content: "Yes! We offer revision rounds as part of our design process. After receiving your initial design, you can request changes to colors, fonts, layout, and other elements until you're completely satisfied with the result.",
    category: "revisions"
  },
  {
    title: "What styles are available?",
    content: "We offer various design styles including: Modern styles (clean, contemporary look), Elegant styles (sophisticated, premium feel), Minimalist designs (simple, refined aesthetics), and Classic designs (timeless, traditional appearance). You can select your preferred style during the questionnaire.",
    category: "styles"
  },
  {
    title: "What products can I customize?",
    content: "SalonID Design offers customization for a wide range of salon products including: shampoos and conditioners, hair treatments and masks, styling products, skincare items, and salon accessories. Each product can be personalized with your unique brand design.",
    category: "products"
  },
  {
    title: "How do I contact customer support?",
    content: "You can reach our customer support team through this chat widget, by email at support@salonid.nl, or by phone during business hours (Monday-Friday, 9:00-17:00 CET). We aim to respond to all inquiries within 24 hours.",
    category: "support"
  },
  {
    title: "Is my information secure?",
    content: "Yes, we take data security seriously. All personal and business information you provide is encrypted and stored securely. We use phone verification (OTP) to ensure only you can access your account. We never share your information with third parties without your consent.",
    category: "security"
  },
  {
    title: "What payment methods do you accept?",
    content: "We accept various payment methods including credit/debit cards (Visa, Mastercard), iDEAL (for Dutch customers), bank transfers, and PayPal. Payment details will be provided after your design is approved and ready for production.",
    category: "payment"
  },
  {
    title: "Do you offer refunds?",
    content: "We offer refunds for design services that have not yet begun. Once work on your design has started, we cannot offer a full refund, but we will work with you to ensure you're satisfied with the final result. For product orders, please refer to our return policy.",
    category: "refunds"
  },
  {
    title: "Can I use my own logo?",
    content: "Absolutely! You can upload your existing logo during the design process, and we will incorporate it into your product designs. If you don't have a logo yet, our design team can help create one that matches your brand vision.",
    category: "customization"
  }
]

addMultipleEntries(salonIdFAQ)
