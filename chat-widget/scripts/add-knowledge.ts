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

const salonIdKnowledgeBase: KnowledgeEntry[] = [
  // 1–12: Algemene FAQ

  {
    title: "Wat is SalonID Design?",
    content:
      "SalonID Design is een platform voor het ontwerpen van gepersonaliseerde salonproducten. Wij helpen saloneigenaren en beautyprofessionals bij het creëren van een unieke merkidentiteit voor hun producten. Onze diensten omvatten custom labelontwerp, productpersonalisatie en merkidentiteit voor haarproducten.",
    category: "algemeen"
  },
  {
    title: "Hoe werkt het ontwerpproces?",
    content:
      "Het ontwerpproces is eenvoudig: 1) Je vult onze vragenlijst in. 2) Ons team maakt jouw aangepaste ontwerp. 3) Je ontvangt een digitaal voorbeeld ter goedkeuring. 4) We passen het ontwerp aan op basis van jouw feedback. 5) Na je definitieve goedkeuring worden de producten geproduceerd.",
    category: "proces"
  },
  {
    title: "Hoe lang duurt het voordat ik mijn ontwerp ontvang?",
    content:
      "Na het invullen van de vragenlijst ontvang je doorgaans binnen 3–5 werkdagen je eerste ontwerpconcepten. Revisies en de uiteindelijke goedkeuring duren meestal nog 2–3 werkdagen, afhankelijk van je feedback.",
    category: "tijdlijn"
  },
  {
    title: "Welke informatie moet ik verstrekken?",
    content:
      "Je moet de volgende informatie verstrekken: je gewenste ontwerpstijl, je bedrijfsnaam en contactgegevens, je telefoonnummer voor verificatie en optioneel je KVK-nummer voor Nederlandse bedrijven. Voor bedrijven buiten Nederland vragen wij een BTW-nummer.",
    category: "vereisten"
  },
  {
    title: "Kan ik wijzigingen aanbrengen in mijn ontwerp?",
    content:
      "Ja, dat kan. We bieden revisierondes aan als onderdeel van ons ontwerpproces. Na ontvangst van je eerste ontwerp kun je wijzigingen aanvragen totdat je volledig tevreden bent met het resultaat.",
    category: "revisies"
  },
  {
    title: "Welke stijlen zijn beschikbaar?",
    content:
      "We bieden verschillende ontwerpstijlen aan, waaronder moderne stijlen (strakke, hedendaagse uitstraling) en elegante stijlen (verfijnd, premium gevoel). Je kunt je gewenste stijl selecteren tijdens de vragenlijst.",
    category: "stijlen"
  },
  {
    title: "Welke producten kan ik personaliseren?",
    content:
      "SalonID Design biedt personalisatie voor een breed scala aan salonproducten, waaronder shampoos, conditioners, haarmaskers en stylingproducten. Elk product wordt voorzien van jouw unieke merkontwerp.",
    category: "producten"
  },
  {
    title: "Hoe kan ik contact opnemen met klantenservice?",
    content:
      "Je kunt contact opnemen via deze chat, per e-mail op support@salonid.nl, of telefonisch tijdens kantooruren (maandag–vrijdag, 9:00–17:00 CET). We streven ernaar alle vragen binnen 24 uur te beantwoorden. Ons nummer: 085-8001993.",
    category: "support"
  },
  {
    title: "Is mijn informatie veilig?",
    content:
      "Ja, wij nemen gegevensbeveiliging serieus. Alle persoonlijke en bedrijfsinformatie wordt versleuteld en veilig opgeslagen. We gebruiken telefoonverificatie (OTP) om ervoor te zorgen dat alleen jij toegang hebt tot je account. We delen je gegevens nooit met derden zonder jouw toestemming.",
    category: "beveiliging"
  },
  {
    title: "Welke betaalmethoden accepteren jullie?",
    content:
      "We accepteren verschillende betaalmethoden, waaronder iDEAL (voor Nederlandse klanten) en PayPal.",
    category: "betaling"
  },
  {
    title: "Bieden jullie restituties aan?",
    content:
      "We bieden restituties aan voor ontwerpdiensten die nog niet zijn gestart. Zodra het werk aan je ontwerp is begonnen, kunnen we geen volledige restitutie aanbieden, maar we werken met je samen om ervoor te zorgen dat je tevreden bent met het eindresultaat. Voor productbestellingen verwijzen we naar ons retourbeleid.",
    category: "restituties"
  },
  {
    title: "Kan ik mijn eigen logo gebruiken?",
    content:
      "Ja, dat kan. Je kunt je bestaande logo uploaden tijdens het ontwerpproces, en wij verwerken het in je productontwerpen. Als je nog geen logo hebt, kan ons ontwerpteam helpen een passend logo te creëren dat aansluit bij jouw merkvisie.",
    category: "personalisatie"
  },

  // 2.1–2.15: Designflow / UI-specifieke FAQ

  {
    title: "Kan ik kleuren en iconen nog wijzigen bij Elegant en Modern?",
    content:
      "Bij de keuze tussen Elegant en Modern kies je vooral de stijlrichting (fonts, uitstraling en basisopmaak). De getoonde kleuren en het icoon bij ‘Elegant’ zijn voorbeelden: kleuren en iconen kunnen later nog worden aangepast binnen het designproces. Ook bij ‘Modern’ kunnen kleuren en iconen later nog worden aangepast binnen het designproces.",
    category: "stijlen"
  },
  {
    title: "Kan ik onderdelen mixen tussen verschillende Modern-varianten?",
    content:
      "De varianten Modern 1 t/m 4 zijn basislayouts die een duidelijk startpunt vormen voor je merkstijl. Je kiest de variant die het dichtst in de buurt komt van jouw voorkeur. Tijdens het ontwerp kunnen we kleine aanpassingen doen, zoals tekstverdeling of accentpositie. Complete mix-and-match tussen meerdere varianten is niet mogelijk, omdat wij je ontwerpen voor alle mogelijke verpakkingsformaten voorbereiden.",
    category: "stijlen"
  },
  {
    title: "Wat is het verschil tussen subvarianten zoals 1.1 en 1.2?",
    content:
      "Subvarianten zoals 1.1 en 1.2 laten subtiele verschillen zien, meestal in de uitlijning — bijvoorbeeld links uitgelijnd of midden gecentreerd.",
    category: "stijlen"
  },
  {
    title: "Hoe werken de kleurpaletten (bijv. Signature Intense, Earthen Rich)?",
    content:
      "Elk kleurpalet bevat 5 bij elkaar passende kleuren. Eén of twee daarvan gebruiken we als hoofdkleur op de verpakking, de rest als accent- of tekstkleur. Tijdens het design bepalen we welke combinatie het beste leesbaar en esthetisch is. Zie je je precieze merkkleur niet terug? Kies dan het palet dat het meest in de buurt komt en vermeld je wens in de opmerkingen; wij stemmen het ontwerp daarop af. Je kiest een kleurenpalet en kunt vervolgens per product de kleur bepalen. Elk kleurenpalet bevat 9 kleuren. Je kunt kiezen voor variatie of uniformiteit: dit betekent dat je treatment-lijnen per product dezelfde kleur kunnen hebben, of dat je bijvoorbeeld de shampoo donkerrood maakt en de conditioner lichtrood.",
    category: "kleuren"
  },
  {
    title: "Kan ik eigen merkkleuren gebruiken in plaats van alleen de paletten?",
    content:
      "We besteden veel tijd aan het samenstellen van de beste kleurselecties die het mooiste resultaat geven met onze druktechniek. Niet alles is mogelijk, maar we denken graag met je mee. Je kunt altijd contact opnemen met onze klantenservice.",
    category: "kleuren"
  },
  {
    title: "Kan ik per product een andere kleur kiezen?",
    content:
      "Ja, je kunt per product een andere kleur kiezen, maar wel binnen het door jou gekozen palet. Zo blijft de lijn herkenbaar als één merk, terwijl shampoos, conditioners en stylingproducten toch van elkaar te onderscheiden zijn. Wil je een uitzonderlijke kleur buiten het palet, neem dan contact op met onze klantenservice — we denken graag met je mee.",
    category: "kleuren"
  },
  {
    title: "Kan ik een icoon gebruiken of mijn eigen icoon uploaden?",
    content:
      "Je kunt kiezen voor een ontwerp met of zonder icoon. Het is niet mogelijk een eigen icoon te gebruiken.",
    category: "iconen"
  },
  {
    title: "Moet ik zelf alle productnamen verzinnen?",
    content:
      "Nee, dat hoeft niet. Je kunt kiezen voor SalonID standaardnamen (bijv. Repair Shampoo, No Yellow Mask). Als je kiest voor ‘zelf bepalen’, kun je per product namen kiezen uit een uitgebreide lijst met meest gekozen namen. Wil je per artikel volledig zelf de naam bepalen, neem dan contact op met onze klantenservice — we denken graag met je mee.",
    category: "namen"
  },
  {
    title: "Hoe werken ingrediënten en INCI-teksten op de verpakking?",
    content:
      "Voor onze producten hebben we standaard INCI-teksten en ingrediëntenlijsten die passen bij de Europese cosmeticawetgeving en worden aangepast op basis van de door jou gemaakte keuzes.",
    category: "ingrediënten"
  },
  {
    title: "Kan ik claims zoals ‘Vegan’ of ‘Sulfaatvrij’ toevoegen?",
    content:
      "Je kunt kiezen voor een ontwerp met of zonder marketingclaims. Standaard bieden we veilige, gangbare claims aan die passen bij de producten. Vegan en sulfaatvrij worden altijd standaard benoemd. De claims op de voorzijde van de verpakking kun je zelf bepalen door een keuze te maken uit een lijst met meest gebruikte claims.",
    category: "claims"
  },
  {
    title: "Wat verandert er als ik Nederland, Duitsland of België kies?",
    content:
      "Het gekozen verkoopland bepaalt onder andere de taal en wettelijke aanduidingen op het etiket. Voor Nederland gebruiken we Nederlands als hoofdtaal in combinatie met Engels. Voor Duitsland gebruiken we Duits in combinatie met Engels. Voor België gebruiken we doorgaans Nederlands (bij Vlaamse salons) en Frans.",
    category: "land"
  },
  {
    title: "Moet ik nu al een slogan hebben voor op de verpakking?",
    content:
      "Een slogan is optioneel. Als je nog geen slogan hebt, kun je deze stap overslaan. Houd slogans bij voorkeur kort en krachtig.",
    category: "slogan"
  },
  {
    title: "Waar linkt de QR-code naar en verstoort die het ontwerp niet?",
    content:
      "De QR-code kan linken naar een pagina naar keuze, zoals je website, een afspraakformulier of Instagram-profiel. Je geeft de gewenste URL aan in de vragenlijst. We plaatsen de QR-code op de achterkant of zijkant zodat het ontwerp op de voorkant strak blijft, terwijl de code goed scanbaar blijft.",
    category: "qr"
  },
  {
    title: "Wat als ik nog geen logo heb, alleen een merknaam?",
    content:
      "Als je al een logo hebt, kun je dat uploaden en verwerken we het in het ontwerp. Heb je nog geen logo, dan gebruiken we je merknaam in een passende typografie binnen de gekozen stijl (Elegant of Modern). Dit oogt als een eenvoudig woordmerk.",
    category: "merk"
  },
  {
    title: "Zijn er beperkingen voor mijn merknaam (lengte, tekens, merkrechten)?",
    content:
      "Je mag in principe zelf bepalen welke merknaam je gebruikt, inclusief spaties en sommige speciale tekens. Heel lange namen kunnen we soms iets kleiner weergeven om ze mooi op de verpakking te laten passen. SalonID controleert niet of je merknaam juridisch of trademark-technisch vrij is; als eigenaar van het merk ben jij daar zelf verantwoordelijk voor.",
    category: "merk"
  }
]

addMultipleEntries(salonIdKnowledgeBase)
