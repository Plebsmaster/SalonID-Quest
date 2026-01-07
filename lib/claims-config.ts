/**
 * Configuration for claims selection slides (39-45)
 * Each slide allows users to select custom claims for their products
 */

export interface ClaimSection {
  key: string
  title: string
  claims: string[]
  fieldName: string
}

export interface ClaimSlideConfig {
  id: string
  title: string
  description: string
  instructions?: string
  sections: ClaimSection[]
  formDataKey: string // Key for storing the selections in formData
  nextSlide: string
}

// Configuration for all claim slides
export const claimsConfig: Record<string, ClaimSlideConfig> = {
  'slide39': {
    id: 'slide39',
    title: 'No Yellow - Kies de claims',
    description: 'Kies de claims voor je No Yellow producten. Deze claims beschrijven de specifieke voordelen en werking van elk product.',
    instructions: 'Selecteer één claim voor elk product. Klik op "Doorgaan" wanneer je beide claims hebt gekozen.',
    formDataKey: 'noYellowClaims',
    nextSlide: 'slide40',
    sections: [
      {
        key: 'shampoo',
        title: 'No Yellow Shampoo',
        fieldName: 'standaardClaimNoYellowShampoo',
        claims: [
          'Reinigt, hydrateert en verheldert geblondeerd, blond en grijs haar',
          'Verhelderende en neutraliserende shampoo speciaal voor blond en grijs haar',
          'Toningshampoo voor grijs, blond en geblondeerd haar',
          'Milde reiniging en verheldering van blonde en grijze tinten',
          'Reinigt en hydrateert het haar, terwijl het warme tinten in blond en grijs haar elimineert',
          'Reinigt het haar en helpt gele tinten in blond en grijs haar te verminderen',
          'Vermindert de warme, gele tinten in blond haar en biedt milde reiniging',
          'Reinigt, verbetert de elasticiteiten ondersteunt het behoud van een koele tint en glans',
          'Reinigt het haar, beschermt tegen externe schade en behoudt de koele tint',
          'Ondersteunt een stralende, koele kleur en helpt gele ondertonen te verminderen'
        ]
      },
      {
        key: 'conditioner',
        title: 'No Yellow Conditioner',
        fieldName: 'standaardClaimNoYellowConditioner',
        claims: [
          'Hydrateert, herstelt en verheldert blond, grijs en geblondeerd haar',
          'Neutraliserende en verhelderende conditioner voor blond en grijs haar',
          'Toningsconditioner voor grijs, blond en geblondeerd haar',
          'Verzacht het haar en verheldert blonde en grijze tinten',
          'Hydrateert het haar en elimineert gele tinten in blond en grijs haar',
          'Biedt zachte verzorging en vermindert warme gele tonen in blond haar',
          'Helpt de kleur fris en helder te houden en vermindert gele ondertonen',
          'Conditioneert en verbetert de elasticiteit, terwijl het de koele tint en glans behoudt',
          'Verzorgt het haar, beschermt tegen externe schade en behoudt de koele tint',
          'Ondersteunt de kleurdiepte en helpt verkleuring tegen te gaan'
        ]
      }
    ]
  },

  'slide40': {
    id: 'slide40',
    title: 'Repair - Kies de claims',
    description: 'Kies de claims voor je Repair producten. Deze claims benadrukken het herstellende karakter van deze lijn.',
    instructions: 'Selecteer één claim voor elk product. Klik op "Doorgaan" wanneer je alle claims hebt gekozen.',
    formDataKey: 'repairClaims',
    nextSlide: 'slide41',
    sections: [
      {
        key: 'shampoo',
        title: 'Repair Shampoo',
        fieldName: 'standaardClaimRepairShampoo',
        claims: [
          'Diepe reiniging die het haar tegelijkertijd herstelt en voedt',
          'Versterkt zwak haar en helpt haarbreuk te verminderen',
          'Reinigt en herstelt beschadigd haar over de volledige lengte',
          'Verbetert de algehele gezondheid en uitstraling van het haar',
          'Herstelt de natuurlijke glans en zachtheid van het haar',
          'Ondersteunt een gezonde hoofdhuid en sterker aanvoelend haar',
          'Beschermt het haar tegen dagelijkse schade en gespleten haarpunten',
          'Hydrateert en herstelt droog en broos haar',
          'Verbetert de handelbaarheid en elasticiteit van het haar',
          'Zorgt voor gezond en vitaal haar, ideaal voor dagelijks gebruik'
        ]
      },
      {
        key: 'conditioner',
        title: 'Repair Conditioner',
        fieldName: 'standaardClaimRepairConditioner',
        claims: [
          'Intensieve hydratatie en diepgaand herstel van beschadigd haar',
          'Voedt en versterkt het haar voor verbeterde veerkracht',
          'Herstelt schade veroorzaakt door hitte en chemische behandelingen',
          'Verbetert de algehele gezondheid en uitstraling van het haar',
          'Herstelt de natuurlijke glans en zachtheid van het haar',
          'Ondersteunt herstel en bescherming voor sterker aanvoelend haar',
          'Beschermt het haar tegen dagelijkse schade en gespleten haarpunten',
          'Hydrateert en herstelt droog en broos haar',
          'Verbetert de handelbaarheid en elasticiteit van het haar',
          'Zorgt voor gezond en vitaal haar, ideaal voor dagelijks gebruik'
        ]
      },
      {
        key: 'mask',
        title: 'Repair Mask',
        fieldName: 'standaardClaimRepairMask',
        claims: [
          'Intensief herstellend masker voor beschadigd en verzwakt haar',
          'Krachtige formule die de haarvezel diepgaand versterkt',
          'Intensieve verzorging voor door hitte en chemisch behandeld haar',
          'Verbetert de haarstructuur en vitaliteit met intensieve voeding',
          'Herstelt de natuurlijke veerkracht en glans van het haar',
          'Versterkt de haarvezels en helpt beschadiging te verminderen',
          'Intensieve verzorging tegen gespleten haarpunten en broosheid',
          'Voedt en revitaliseert extreem beschadigd haar',
          'Verbetert de elasticiteit en stevigheid van het haar',
          'Biedt intensieve verzorging voor zichtbaar gezonder en sterker haar'
        ]
      }
    ]
  },

  'slide41': {
    id: 'slide41',
    title: 'Color - Kies de claims',
    description: 'Kies de claims voor je Color producten. Deze claims benadrukken de kleurbeschermende eigenschappen.',
    instructions: 'Selecteer één claim voor elk product. Klik op "Doorgaan" wanneer je alle claims hebt gekozen.',
    formDataKey: 'colorClaims',
    nextSlide: 'slide42',
    sections: [
      {
        key: 'shampoo',
        title: 'Color Shampoo',
        fieldName: 'standaardClaimColorShampoo',
        claims: [
          'Zachte reiniging die de haarkleur beschermt en behoudt',
          'Ondersteunt langdurig behoud van kleurintensiteit',
          'Reinigt het haar mild zonder de kleur uit te spoelen',
          'Helpt gekleurd haar te beschermen tegen UV-invloeden',
          'Hydrateert en voedt gekleurd haar voor optimale glans',
          'Beschermt tegen vervaging en verkleuring door externe factoren',
          'Ondersteunt de kleurdiepte en helpt verkleuring te verminderen',
          'Speciaal ontwikkeld voor het behoud van levendige haarkleuren',
          'Versterkt het haar terwijl het de kleur beschermt',
          'Zorgt voor kleurrijke en glanzende resultaten'
        ]
      },
      {
        key: 'conditioner',
        title: 'Color Conditioner',
        fieldName: 'standaardClaimColorConditioner',
        claims: [
          'Helpt bij het behouden van een langdurig levendige haarkleur',
          'Intensieve verzorging die helpt de haarkleur te behouden en te laten stralen',
          'Voedt gekleurd haar zonder de kleur te vervagen',
          'Ondersteunt het behoud van kleurintensiteit bij regelmatig gebruik',
          'Hydrateert diepgaand terwijl het de kleur beschermt',
          'Herstelt de natuurlijke glans van gekleurd haar',
          'Beschermt tegen kleurvervaging door UV-straling',
          'Verzacht en ontwart gekleurd haar zonder te verzwaren',
          'Verbetert de kleurreflectie voor stralend haar',
          'Ondersteunt de kleurdiepte en helpt verkleuring tegen te gaan'
        ]
      },
      {
        key: 'mask',
        title: 'Color Mask',
        fieldName: 'standaardClaimColorMask',
        claims: [
          'Intensief verzorgend masker dat de haarkleur beschermt en ondersteunt',
          'Helpt de haarkleur te beschermen en ondersteunt langdurige glans',
          'Voedt gekleurd haar intensief zonder kleurverlies',
          'Beschermt de haarvezel en helpt de kleur te behouden',
          'Revitaliseert dof gekleurd haar tot stralende glans',
          'Helpt beschermen tegen kleurvervaging door UV-invloeden',
          'Intensieve voeding speciaal voor gekleurd en behandeld haar',
          'Herstelt de elasticiteit terwijl het de kleur behoudt',
          'Zorgt voor zijdezachte resultaten met behoud van kleurintensiteit',
          'Wekelijkse behandeling voor optimaal kleurbehoud en glans'
        ]
      }
    ]
  },

  'slide42': {
    id: 'slide42',
    title: 'Curly Girl - Kies de claims',
    description: 'Kies de claims voor je Curly Girl producten. Deze claims zijn specifiek gericht op krullend haar.',
    instructions: 'Selecteer één claim voor elk product. Klik op "Doorgaan" wanneer je alle claims hebt gekozen.',
    formDataKey: 'curlyGirlClaims',
    nextSlide: 'slide43',
    sections: [
      {
        key: 'shampoo',
        title: 'Curly Girl Shampoo',
        fieldName: 'standaardClaimCurlyGirlShampoo',
        claims: [
          'Milde reiniging speciaal ontwikkeld voor krullend en golvend haar',
          'Sulfaatvrije formule die krullen zacht reinigt zonder uit te drogen',
          'Vermindert pluis en behoudt de natuurlijke krulstructuur',
          'Milde reiniging die essentiële oliën behoudt voor gezonde krullen',
          'Ondersteunt de krulpatronen en verbetert de veerkracht',
          'Bereidt het haar voor op optimale krulvorming',
          'Hydrateert intensief zonder te verzwaren',
          'Helpt beschermen tegen vocht en vermindert pluis',
          'Behoudt de natuurlijke balans van krullend haar',
          'Creëert een ideale basis voor gedefinieerde, bouncy krullen'
        ]
      },
      {
        key: 'conditioner',
        title: 'Curly Girl Conditioner',
        fieldName: 'standaardClaimCurlyGirlConditioner',
        claims: [
          'Intensief voedende conditioner die krullen ontwart en hydrateert',
          'Rijke verzorging die krullen definieert en hydrateert',
          'Ontwart moeiteloos zonder de krulstructuur te verstoren',
          'Voedt elke krul voor optimale definitie en veerkracht',
          'Verzacht en helpt pluis te controleren voor gedefinieerde krullen',
          'Helpt de natuurlijke elasticiteit van krullend haar te herstellen',
          'Verbetert de krulpatronen zonder te verzwaren',
          'Beschermt tegen vochtigheid en externe invloeden',
          'Maakt krullen zacht, glanzend en handelbaar',
          'Essentiële verzorging voor de Curly Girl methode'
        ]
      },
      {
        key: 'mask',
        title: 'Curly Girl Mask',
        fieldName: 'standaardClaimCurlyGirlMask',
        claims: [
          'Intensief herstellend masker dat krullen diep voedt',
          'Helpt krulpatronen te herstellen en te definiëren',
          'Diepe hydratatie voor beter gedefinieerde krullen',
          'Vermindert pluis en verbetert de krulstructuur',
          'Voedt intensief zonder de natuurlijke beweging te verliezen',
          'Helpt beschadigde krullen te herstellen en te verzorgen',
          'Wekelijkse behandeling voor optimale kruldefinitie',
          'Beschermt tegen breuk en behoudt de elasticiteit',
          'Creëert zachte, gedefinieerde krullen vol leven',
          'De ultieme verzorging voor de Curly Girl methode'
        ]
      }
    ]
  },

  'slide43': {
    id: 'slide43',
    title: 'Mannen - Kies de claims',
    description: 'Kies de claim voor je Mannen Shampoo. Deze claim benadrukt de specifieke voordelen voor mannenhaar.',
    instructions: 'Selecteer één claim voor dit product.',
    formDataKey: 'mannenClaims',
    nextSlide: 'slide44',
    sections: [
      {
        key: 'shampoo',
        title: 'Mannen Shampoo',
        fieldName: 'standaardClaimMannenShampoo',
        claims: [
          'Verfrissende shampoo speciaal ontwikkeld voor mannenhaar',
          'Geeft een energieke boost en fris gevoel',
          'Speciaal geformuleerd voor dagelijks gebruik',
          'Laat het haar gezond, sterk en veerkrachtig aanvoelen',
          'Bevat voedende ingrediënten voor sterker aanvoelend haar',
          'Ondersteunt een schone en verzorgde hoofdhuid',
          'Biedt de perfecte balans tussen reiniging en verzorging',
          'Geeft een verkoelend effect voor direct fris resultaat',
          'Makkelijk uit te spoelen formule, snel en praktisch',
          'Krachtige reiniging en verzorging in één stap'
        ]
      }
    ]
  },

  'slide44': {
    id: 'slide44',
    title: 'Haarserum - Kies de claims',
    description: 'Kies de claim voor je Haarserum. Deze claim beschrijft de verzorgende en herstellende eigenschappen.',
    instructions: 'Selecteer één claim voor dit product.',
    formDataKey: 'haarserumClaims',
    nextSlide: 'slide45',
    sections: [
      {
        key: 'serum',
        title: 'Haarserum',
        fieldName: 'standaardClaimHaarserum',
        claims: [
          'Geeft directe glans en zachtheid',
          'Herstelt beschadigd haar en helpt gespleten haarpunten te verminderen',
          'Geeft direct zijdezachte glans en een luxueuze uitstraling',
          'Helpt het haar te beschermen tegen hitte bij styling',
          'Verzacht pluis en maakt het haar handelbaar',
          'Voedt het haar diepgaand met essentiële oliën',
          'Helpt het haar te beschermen tegen vocht en vervuiling',
          'Helpt de haarvezel te versterken voor gezonder en sterker aanvoelend haar',
          'Absorbeert snel zonder vettige residu achter te laten',
          'De ultieme finishing touch voor elk haartype'
        ]
      },
      {
      key: 'leavein',
      title: 'Leave-in Conditioner',
      fieldName: 'standaardClaimLeaveinConditioner',
      claims: [
        'Helpt de haarvezel te versterken en vermindert haarbreuk',
        'Hydrateert het haar intensief zonder uit te spoelen',
        'Maakt het haar direct glad en vermindert pluis',
        'Beschermt tegen hitte van föhn en stylingtools',
        'Geeft een zachte, zijdeachtige finish',
        'Helpt klitten te verminderen en maakt doorkammen makkelijker',
        'Biedt intensieve voeding en verzorging',
        'Helpt het haar te beschermen tegen vocht en luchtvochtigheid',
        'Absorbeert snel zonder het haar te verzwaren',
        'Ideaal voor dagelijks gebruik op alle haartypes'

      ]}
    ]
  },

  'slide45': {
    id: 'slide45',
    title: 'Styling - Kies de claims',
    description: 'Kies de claims voor je styling producten. Deze claims benadrukken de unieke eigenschappen van elk product.',
    instructions: 'Selecteer één claim voor elk product. Klik op "Doorgaan" wanneer je alle claims hebt gekozen.',
    formDataKey: 'stylingClaims',
    nextSlide: 'slide46',
    sections: [
      {
        key: 'haarlak',
        title: 'Haarlak (Hair Spray)',
        fieldName: 'standaardClaimHaarlak',
        claims: [
          'Sterk fixerende haarspray voor een natuurlijke uitstraling en betrouwbare hold',
          'Biedt flexibele fixatie zonder het haar hard te maken',
          'Laat geen witte resten achter en is gemakkelijk uit te borstelen',
          'Droogt snel voor een onmiddellijke sterke fixatie',
          'Helpt het haar langdurig in model te houden'
        ]
      },
      {
        key: 'mousse',
        title: 'Mousse',
        fieldName: 'standaardClaimMousse',
        claims: [
          'Geeft fijn en futloos haar meer volume en body',
          'Creëer moeiteloos volle en gedefinieerde kapsels met volume en controle',
          'Versterkt en definieert krullen zonder ze te verzwaren',
          'Luchtige, gewichtloze formule die volume geeft zonder het haar te verzwaren',
          'Verbetert de textuur en beheersbaarheid van het haar'
        ]
      },
      {
        key: 'droogshampoo',
        title: 'Droogshampoo (Dry Shampoo)',
        fieldName: 'standaardClaimDroogShampoo',
        claims: [
          'Zorgt direct voor een fris gevoel en geeft het haar extra volume en textuur',
          'Verfrist het haar onmiddellijk en absorbeert overtollige olie',
          'Frist je haar op en zorgt voor een levendige look',
          'Revitaliseert en geeft het haar een schone, frisse uitstraling',
          'Verrijkt met een frisse en subtiele geur'
        ]
      }
    ]
  }
}