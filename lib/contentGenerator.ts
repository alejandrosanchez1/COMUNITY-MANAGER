interface BusinessConfig {
  businessName: string;
  description: string;
  niche: string;
  targetAudience: string;
  communicationTone: string;
  keywords: string[];
  brandColors: { primary: string; secondary: string };
  activeSocialNetworks: string[];
  competitors: string[];
}

interface InspirationProfile {
  url: string;
  platform: string;
  username: string;
  notes: string;
}

interface CarouselContent {
  slides: { title: string; content: string }[];
}

interface PostContent {
  body: string;
  imageUrl: string;
  caption: string;
}

interface StoryContent {
  idea: string;
  visualConcept: string;
  callToAction: string;
}

interface ReelContent {
  hook: string;
  scriptBody: string;
  hashtags: string;
  musicSuggestion: string;
}

interface ThreadContent {
  tweets: { content: string }[];
}

type ContentData = CarouselContent | PostContent | StoryContent | ReelContent | ThreadContent;

const TONE_STYLES: Record<string, { adjectives: string[]; cta: string[]; style: string }> = {
  professional: {
    adjectives: ['estratégico', 'efectivo', 'clave', 'fundamental', 'esencial'],
    cta: ['Descubre más', 'Contáctanos', 'Agenda tu consulta', 'Conoce nuestros servicios'],
    style: 'formal y autoritativo',
  },
  casual: {
    adjectives: ['genial', 'increíble', 'cool', 'súper', 'tremendo'],
    cta: ['¡Dale like!', '¿Qué opinas?', 'Cuéntanos en comentarios', 'Comparte con alguien'],
    style: 'cercano y amigable',
  },
  fun: {
    adjectives: ['épico', 'alucinante', 'brutal', 'top', 'wow'],
    cta: ['¡Comparte si te identificas!', '¡Tag a tu amigo!', '¿Team A o Team B?', '¡Doble tap si estás de acuerdo!'],
    style: 'divertido y energético',
  },
  educational: {
    adjectives: ['importante', 'valioso', 'útil', 'práctico', 'comprobado'],
    cta: ['Guarda este post para después', 'Aprende más en nuestro perfil', 'Comparte con quien necesite esto', 'Link en bio'],
    style: 'informativo y didáctico',
  },
  inspirational: {
    adjectives: ['transformador', 'poderoso', 'inspirador', 'revolucionario', 'extraordinario'],
    cta: ['¡Empieza hoy!', 'Tu momento es ahora', 'Cree en tu potencial', 'El primer paso es decidir'],
    style: 'motivador y emotivo',
  },
  bold: {
    adjectives: ['disruptivo', 'audaz', 'provocador', 'sin filtros', 'directo'],
    cta: ['¿Te atreves?', 'Sin excusas', 'Haz que pase', 'Rompe las reglas'],
    style: 'atrevido y directo',
  },
};

function getToneStyle(tone: string) {
  return TONE_STYLES[tone] || TONE_STYLES.professional;
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function getKeywordString(keywords: string[]): string {
  if (keywords.length === 0) return '';
  return keywords.slice(0, 3).join(', ');
}

// ============ CAROUSEL TEMPLATES ============
function generateCarousel(config: BusinessConfig): CarouselContent {
  const tone = getToneStyle(config.communicationTone);
  const kw = getKeywordString(config.keywords);
  const templates = [
    // Educational carousel
    {
      slides: [
        { title: `${pickRandom(tone.adjectives).charAt(0).toUpperCase() + pickRandom(tone.adjectives).slice(1)} guía de ${kw || config.niche}`, content: `Todo lo que necesitas saber sobre ${config.niche} para tu ${config.targetAudience || 'audiencia'}. Desliza para aprender ➡️` },
        { title: 'El problema', content: `La mayoría de ${config.targetAudience || 'personas'} comete estos errores en ${config.niche}. ¿Te identificas?` },
        { title: 'La solución', content: `En ${config.businessName || 'nuestro negocio'} hemos descubierto las ${pickRandom(tone.adjectives)} estrategias que realmente funcionan.` },
        { title: 'Paso 1', content: `Empieza por definir tu objetivo con ${kw || config.niche}. Sin un norte claro, los resultados no llegan.` },
        { title: 'Paso 2', content: `Implementa las mejores prácticas de ${config.niche}. La consistencia es clave 🔑` },
        { title: 'Paso 3', content: `Mide, ajusta y repite. Los datos no mienten. Así es como crecemos.` },
        { title: `${pickRandom(tone.cta)}`, content: `¿Listo para transformar tu ${config.niche}? Síguenos para más contenido ${pickRandom(tone.adjectives)}.` },
      ],
    },
    // Tips carousel
    {
      slides: [
        { title: `5 Tips ${pickRandom(tone.adjectives)}s de ${kw || config.niche}`, content: `Tips que tu ${config.targetAudience || 'audiencia'} necesita. Guarda este carrusel 🔖` },
        { title: 'Tip #1', content: `Conoce a tu audiencia. En ${config.niche}, entender a quién le hablas es el primer paso ${pickRandom(tone.adjectives)}.` },
        { title: 'Tip #2', content: `Sé constante. La frecuencia importa más que la perfección en ${config.niche}.` },
        { title: 'Tip #3', content: `Usa datos para tomar decisiones. Lo que no se mide, no se puede mejorar.` },
        { title: 'Tip #4', content: `Diferénciate de la competencia. ${config.businessName || 'Tu marca'} tiene algo único que ofrecer.` },
        { title: 'Tip #5', content: `${pickRandom(tone.cta)} — Invierte en ti y en tu crecimiento constante.` },
      ],
    },
    // Storytelling carousel
    {
      slides: [
        { title: `La historia de ${config.businessName || 'nuestra marca'}`, content: `Todo empezó con una idea ${pickRandom(tone.adjectives)}... ➡️` },
        { title: 'El inicio', content: `Vimos una oportunidad en ${config.niche} y decidimos actuar. Para nuestro ${config.targetAudience || 'público'}.` },
        { title: 'Los desafíos', content: `No fue fácil. Enfrentamos obstáculos que parecían imposibles en ${config.niche}.` },
        { title: 'El punto de quiebre', content: `Cuando encontramos nuestra fórmula con ${kw || 'las herramientas correctas'}, todo cambió.` },
        { title: 'Hoy', content: `${config.businessName || 'Nuestra marca'} ayuda a ${config.targetAudience || 'personas'} a lograr resultados ${pickRandom(tone.adjectives)}s.` },
        { title: `${pickRandom(tone.cta)}`, content: `Tu historia también puede ser ${pickRandom(tone.adjectives)}. Únete a nuestra comunidad 🚀` },
      ],
    },
  ];
  return pickRandom(templates);
}

// ============ POST TEMPLATES ============
function generatePost(config: BusinessConfig): PostContent {
  const tone = getToneStyle(config.communicationTone);
  const kw = getKeywordString(config.keywords);
  const templates = [
    {
      body: `🎯 ${config.targetAudience || 'Tu audiencia'}: ¿Sabías que el ${Math.floor(Math.random() * 30 + 70)}% de las marcas exitosas en ${config.niche} tienen algo en común?\n\nInvierten en contenido de valor constante.\n\nEn ${config.businessName || 'nuestra marca'} creemos que el contenido ${pickRandom(tone.adjectives)} es la base del crecimiento.\n\n¿Qué tipo de contenido consumes más? 👇\n\n${kw ? `#${config.keywords.join(' #')}` : `#${config.niche} #comunidaddigital`}`,
      imageUrl: '/placeholder-post.jpg',
      caption: `Contenido ${pickRandom(tone.adjectives)} para ${config.targetAudience || 'tu audiencia'} | ${config.businessName || 'Tu marca'} 🚀`,
    },
    {
      body: `💡 DATO ${pickRandom(tone.adjectives).toUpperCase()} sobre ${config.niche}:\n\nEl mejor momento para empezar a construir tu marca fue ayer. El segundo mejor momento es AHORA.\n\nEn ${config.businessName || 'nuestra marca'} te acompañamos en cada paso. Porque crecer no tiene que ser complicado.\n\n${pickRandom(tone.cta)}\n\n${kw ? `#${config.keywords.join(' #')}` : `#${config.niche} #crecimiento`}`,
      imageUrl: '/placeholder-post.jpg',
      caption: `${pickRandom(tone.cta)} | ${config.businessName || 'Tu marca'} ✨`,
    },
    {
      body: `🔥 3 Razones por las que tu estrategia en ${config.niche} no está funcionando:\n\n1️⃣ No tienes claridad en tu mensaje\n2️⃣ No eres consistente con tu contenido\n3️⃣ No conoces realmente a tu ${config.targetAudience || 'audiencia'}\n\nLa solución es más simple de lo que crees. Todo empieza con un plan ${pickRandom(tone.adjectives)}.\n\n¿Con cuál te identificas más? Comenta 👇\n\n${kw ? `#${config.keywords.join(' #')}` : `#${config.niche} #estrategia`}`,
      imageUrl: '/placeholder-post.jpg',
      caption: `Estrategia ${pickRandom(tone.adjectives)} en ${config.niche} | ${config.businessName || 'Tu marca'}`,
    },
  ];
  return pickRandom(templates);
}

// ============ STORY TEMPLATES ============
function generateStory(config: BusinessConfig): StoryContent {
  const tone = getToneStyle(config.communicationTone);
  const templates = [
    {
      idea: `Encuesta: ¿Qué prefiere tu ${config.targetAudience || 'audiencia'} sobre ${config.niche}? Opción A vs Opción B`,
      visualConcept: `Fondo con gradiente usando colores de marca (${config.brandColors?.primary || '#e4c69a'}). Sticker de encuesta centrado. Texto en tipografía bold.`,
      callToAction: pickRandom(tone.cta),
    },
    {
      idea: `Behind the scenes: Un día en ${config.businessName || 'nuestro negocio'}. Mostrar el proceso creativo en ${config.niche}.`,
      visualConcept: `Video/foto casual del proceso de trabajo. Stickers de ubicación y hora. Texto con emoji relevantes.`,
      callToAction: '¿Te gustaría saber más? Respóndenos 💬',
    },
    {
      idea: `Quiz rápido: ¿Cuánto sabes de ${config.niche}? 3 preguntas con sticker de quiz.`,
      visualConcept: `Cada slide una pregunta. Colores de marca, tipografía grande y clara.`,
      callToAction: `¡Comparte tu resultado! ${pickRandom(tone.cta)}`,
    },
    {
      idea: `Tip del día: Un consejo ${pickRandom(tone.adjectives)} sobre ${config.niche} que tu ${config.targetAudience || 'audiencia'} puede aplicar HOY.`,
      visualConcept: `Fondo sólido con color de marca. Texto grande centrado. Emoji decorativos.`,
      callToAction: `Guarda esta story para no olvidarlo 🔖`,
    },
    {
      idea: `Countdown: Algo ${pickRandom(tone.adjectives)} viene para ${config.businessName || 'tu marca'}. Usa sticker de cuenta regresiva.`,
      visualConcept: `Fondo misterioso con blur. Sticker de countdown. Texto: "¿Estás listo?"`,
      callToAction: `Activa la notificación para no perdértelo 🔔`,
    },
  ];
  return pickRandom(templates);
}

// ============ REEL TEMPLATES ============
function generateReel(config: BusinessConfig): ReelContent {
  const tone = getToneStyle(config.communicationTone);
  const kw = getKeywordString(config.keywords);
  const templates = [
    {
      hook: `"NADIE te dice esto sobre ${config.niche}..." 🤫`,
      scriptBody: `[0-3s] Hook: Mirar a cámara con expresión de secreto.\n[3-8s] "La mayoría de ${config.targetAudience || 'personas'} piensa que ${config.niche} es difícil..."\n[8-15s] "Pero la realidad es que con las herramientas correctas, cualquiera puede lograrlo."\n[15-25s] Mostrar 3 tips rápidos con texto en pantalla.\n[25-30s] "${pickRandom(tone.cta)} — Sígueme para más ${config.niche}"`,
      hashtags: `#${config.niche.replace(/\s/g, '')} ${kw ? config.keywords.map(k => `#${k.replace(/\s/g, '')}`).join(' ') : ''} #reels #viral #tips`,
      musicSuggestion: 'Trending audio del momento — revisar sección "Tendencias" en la app',
    },
    {
      hook: `"POV: Descubriste ${config.businessName || 'la marca'} que cambia todo en ${config.niche}" 🎯`,
      scriptBody: `[0-3s] Hook visual: Transición rápida al contenido.\n[3-10s] Mostrar el "antes" — los problemas comunes en ${config.niche}.\n[10-20s] Mostrar el "después" — los resultados con ${config.businessName || 'nuestra solución'}.\n[20-25s] Texto en pantalla con los beneficios clave.\n[25-30s] CTA: "${pickRandom(tone.cta)}"`,
      hashtags: `#${config.niche.replace(/\s/g, '')} #antesydespues #emprendimiento #pov`,
      musicSuggestion: 'Audio motivacional trending — "Started from the bottom" o similar',
    },
    {
      hook: `"3 cosas que tu ${config.targetAudience || 'audiencia'} NECESITA saber sobre ${config.niche}" 🔥`,
      scriptBody: `[0-2s] Hook: Texto dinámico en pantalla + tu voz.\n[2-10s] Punto 1: Con visual explicativo o demostración.\n[10-18s] Punto 2: Ejemplo práctico o dato ${pickRandom(tone.adjectives)}.\n[18-25s] Punto 3: El tip más ${pickRandom(tone.adjectives)} que van a querer guardar.\n[25-30s] Cierre: "${pickRandom(tone.cta)} — Link en bio"`,
      hashtags: `#${config.niche.replace(/\s/g, '')} #tips #aprendizaje #educativo ${kw ? config.keywords.map(k => `#${k.replace(/\s/g, '')}`).join(' ') : ''}`,
      musicSuggestion: 'Audio trending suave de fondo — estilo lo-fi o instrumental',
    },
  ];
  return pickRandom(templates);
}

// ============ THREAD TEMPLATES ============
function generateThread(config: BusinessConfig): ThreadContent {
  const tone = getToneStyle(config.communicationTone);
  const kw = getKeywordString(config.keywords);
  const templates = [
    {
      tweets: [
        { content: `🧵 HILO: Todo lo que aprendí sobre ${config.niche} en los últimos 12 meses (y que nadie me dijo antes).\n\nAbro hilo 👇` },
        { content: `1/ Lo primero que descubrí: La constancia supera al talento.\n\nEn ${config.niche}, publicar contenido regularmente vale más que esperar "el momento perfecto".` },
        { content: `2/ Tu ${config.targetAudience || 'audiencia'} no busca perfección, busca autenticidad.\n\n${config.businessName || 'Las marcas'} que muestran su lado humano generan 3x más conexión.` },
        { content: `3/ Los datos son tu mejor aliado.\n\nMide todo: engagement, alcance, mejores horarios. Lo que no se mide, no se mejora. ${kw ? `Especialmente en ${kw}.` : ''}` },
        { content: `4/ Colaborar > Competir.\n\nLas mejores oportunidades en ${config.niche} vienen de alianzas estratégicas, no de la competencia.` },
        { content: `5/ Resumen final:\n\n✅ Sé constante\n✅ Sé auténtico\n✅ Usa datos\n✅ Colabora\n\n${pickRandom(tone.cta)}\n\n🔄 RT si te fue útil` },
      ],
    },
    {
      tweets: [
        { content: `🔥 HILO: ${config.niche} — 5 errores que están frenando tu crecimiento.\n\n(Y cómo solucionarlos) 👇` },
        { content: `Error 1: No tener una propuesta de valor clara.\n\n¿Por qué ${config.targetAudience || 'alguien'} debería seguirte? Si no puedes responder en una frase, tienes un problema.` },
        { content: `Error 2: Ignorar los datos.\n\nPublicar sin estrategia es como conducir con los ojos cerrados. ${config.businessName || 'Tu marca'} merece decisiones basadas en datos.` },
        { content: `Error 3: Copiar sin adaptar.\n\nInspiración ≠ Copia. Adapta el contenido a tu tono ${pickRandom(tone.adjectives)} y a tu audiencia.` },
        { content: `Error 4: No interactuar con tu comunidad.\n\nLas redes son SOCIALES. Responde, comenta, participa. Tu ${config.targetAudience || 'audiencia'} lo agradecerá.` },
        { content: `Error 5: Rendirse demasiado pronto.\n\nEl crecimiento en ${config.niche} toma tiempo. Los resultados ${pickRandom(tone.adjectives)}s llegan con persistencia.\n\n${pickRandom(tone.cta)}\n\n♻️ Comparte para ayudar a otros` },
      ],
    },
  ];
  return pickRandom(templates);
}

// ============ INSPIRATION-BASED GENERATION ============
function generateFromInspiration(
  config: BusinessConfig,
  profiles: InspirationProfile[],
  contentType: string
): ContentData {
  // Merge inspiration insights into config context
  const enrichedConfig = { ...config };

  if (profiles.length > 0) {
    const platformFocus = profiles.map(p => p.platform).filter(Boolean);
    const inspirationNotes = profiles.map(p => p.notes).filter(Boolean).join('. ');

    if (inspirationNotes) {
      enrichedConfig.description = `${config.description}. Inspirado en: ${inspirationNotes}`;
    }
    if (platformFocus.length > 0 && enrichedConfig.activeSocialNetworks.length === 0) {
      enrichedConfig.activeSocialNetworks = [...new Set(platformFocus)];
    }
  }

  switch (contentType) {
    case 'carousel': return generateCarousel(enrichedConfig);
    case 'post': return generatePost(enrichedConfig);
    case 'story': return generateStory(enrichedConfig);
    case 'reel': return generateReel(enrichedConfig);
    case 'thread': return generateThread(enrichedConfig);
    default: return generatePost(enrichedConfig);
  }
}

// ============ HASHTAG GENERATOR ============
function generateHashtags(config: BusinessConfig, contentType: string): string[] {
  const baseHashtags: string[] = [];

  if (config.niche) {
    baseHashtags.push(`#${config.niche.replace(/\s+/g, '')}`);
  }

  config.keywords.forEach(kw => {
    baseHashtags.push(`#${kw.replace(/\s+/g, '')}`);
  });

  const typeHashtags: Record<string, string[]> = {
    carousel: ['#carousel', '#carrusel', '#tips', '#infografia', '#educativo', '#aprende', '#guia'],
    post: ['#post', '#contenido', '#comunidad', '#marketing', '#redessociales'],
    story: ['#story', '#stories', '#encuesta', '#detrasdeescenas', '#behindthescenes'],
    reel: ['#reels', '#reelsinstagram', '#tiktok', '#viral', '#trending', '#fyp'],
    thread: ['#hilo', '#thread', '#twitterthread', '#aprendizaje', '#conocimiento'],
  };

  const growthHashtags = ['#crecimiento', '#emprendimiento', '#marcapersonal', '#contenidodevalor', '#communitymanager', '#socialmedia'];

  return [
    ...baseHashtags,
    ...(typeHashtags[contentType] || []).slice(0, 4),
    ...growthHashtags.slice(0, 3),
  ].slice(0, 15);
}

export {
  generateCarousel,
  generatePost,
  generateStory,
  generateReel,
  generateThread,
  generateFromInspiration,
  generateHashtags,
};

export type {
  BusinessConfig,
  InspirationProfile,
  CarouselContent,
  PostContent,
  StoryContent,
  ReelContent,
  ThreadContent,
  ContentData,
};
