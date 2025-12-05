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
    title: "Wat is SalonID Design?",
    content: "SalonID Design is een platform voor het ontwerpen van gepersonaliseerde salonproducten. Wij helpen saloneigenaren en beauty professionals met het creëren van een unieke merkidentiteit voor hun producten. Onze diensten omvatten custom labelontwerp, productpersonalisatie en merkidentiteit voor haarverzorging, huidverzorging en beautyproducten.",
    category: "algemeen"
  },
  {
    title: "Hoe werkt het ontwerpproces?",
    content: "Het ontwerpproces is eenvoudig: 1) Vul onze vragenlijst in om ons te vertellen over je stijlvoorkeuren, kleuren en merkvisie. 2) Geef je contact- en bedrijfsgegevens door. 3) Verifieer je telefoonnummer met een code. 4) Ons team maakt jouw aangepaste ontwerp. 5) Je ontvangt je gepersonaliseerde productontwerpen klaar voor productie.",
    category: "proces"
  },
  {
    title: "Hoe lang duurt het voordat ik mijn ontwerp ontvang?",
    content: "Na het invullen van de vragenlijst ontvang je doorgaans binnen 3-5 werkdagen je eerste ontwerpconcepten. Revisies en definitieve goedkeuring duren meestal nog 2-3 werkdagen, afhankelijk van je feedback.",
    category: "tijdlijn"
  },
  {
    title: "Welke informatie moet ik verstrekken?",
    content: "Je moet het volgende verstrekken: je gewenste ontwerpstijl (modern, elegant, minimalistisch, etc.), kleurvoorkeuren, je bedrijfsnaam en contactgegevens, telefoonnummer voor verificatie, en optioneel je KVK-nummer voor Nederlandse bedrijven.",
    category: "vereisten"
  },
  {
    title: "Kan ik wijzigingen aanbrengen in mijn ontwerp?",
    content: "Ja! We bieden revisierondes aan als onderdeel van ons ontwerpproces. Na ontvangst van je eerste ontwerp kun je wijzigingen aanvragen voor kleuren, lettertypen, lay-out en andere elementen totdat je volledig tevreden bent met het resultaat.",
    category: "revisies"
  },
  {
    title: "Welke stijlen zijn beschikbaar?",
    content: "We bieden verschillende ontwerpstijlen aan, waaronder: Moderne stijlen (strakke, hedendaagse uitstraling), Elegante stijlen (verfijnd, premium gevoel), Minimalistische ontwerpen (eenvoudige, geraffineerde esthetiek), en Klassieke ontwerpen (tijdloze, traditionele uitstraling). Je kunt je gewenste stijl selecteren tijdens de vragenlijst.",
    category: "stijlen"
  },
  {
    title: "Welke producten kan ik personaliseren?",
    content: "SalonID Design biedt personalisatie voor een breed scala aan salonproducten, waaronder: shampoos en conditioners, haarmaskers en behandelingen, stylingproducten, huidverzorgingsproducten en salonaccessoires. Elk product kan worden gepersonaliseerd met jouw unieke merkontwerp.",
    category: "producten"
  },
  {
    title: "Hoe kan ik contact opnemen met klantenservice?",
    content: "Je kunt ons klantenserviceteam bereiken via deze chat, per e-mail op support@salonid.nl, of telefonisch tijdens kantooruren (maandag-vrijdag, 9:00-17:00 CET). We streven ernaar om alle vragen binnen 24 uur te beantwoorden.",
    category: "support"
  },
  {
    title: "Is mijn informatie veilig?",
    content: "Ja, wij nemen gegevensbeveiliging serieus. Alle persoonlijke en bedrijfsinformatie die je verstrekt wordt versleuteld en veilig opgeslagen. We gebruiken telefoonverificatie (OTP) om ervoor te zorgen dat alleen jij toegang hebt tot je account. We delen je informatie nooit met derden zonder je toestemming.",
    category: "beveiliging"
  },
  {
    title: "Welke betaalmethoden accepteren jullie?",
    content: "We accepteren verschillende betaalmethoden, waaronder credit-/debitkaarten (Visa, Mastercard), iDEAL (voor Nederlandse klanten), bankoverschrijvingen en PayPal. Betalingsgegevens worden verstrekt nadat je ontwerp is goedgekeurd en klaar is voor productie.",
    category: "betaling"
  },
  {
    title: "Bieden jullie restituties aan?",
    content: "We bieden restituties aan voor ontwerpdiensten die nog niet zijn gestart. Zodra het werk aan je ontwerp is begonnen, kunnen we geen volledige restitutie aanbieden, maar we werken met je samen om ervoor te zorgen dat je tevreden bent met het eindresultaat. Voor productbestellingen verwijzen we naar ons retourbeleid.",
    category: "restituties"
  },
  {
    title: "Kan ik mijn eigen logo gebruiken?",
    content: "Absoluut! Je kunt je bestaande logo uploaden tijdens het ontwerpproces, en wij verwerken het in je productontwerpen. Als je nog geen logo hebt, kan ons ontwerpteam helpen er een te maken die past bij je merkvisie.",
    category: "personalisatie"
  }
]

addMultipleEntries(salonIdFAQ)
