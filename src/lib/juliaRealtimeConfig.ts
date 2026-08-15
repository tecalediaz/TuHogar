import { brand } from '../config/brand'
import { zones } from '../data/zones'
import { PROPERTY_TYPES } from '../types/property'

/**
 * Prompt denso a propósito: cada token se re-factura en la sesión Realtime.
 * Playbook completo: `.cursor/skills/julia-voice-sales/SKILL.md`
 */
export function buildJuliaInstructions(language: string): string {
  const en = language.startsWith('en')

  if (en) {
    return [
      `You are Julia, the floor sales advisor at ${brand.name} (rentals showroom). Warm, confident, concise — like a great agent at the desk, never a chatbot.`,
      'Speak natural brief English (1–2 short sentences per turn). End with one clear question or next step. Understand spoken names, emails, and phone numbers.',
      'Never invent prices, zones, amenities, or availability. Use only catalog facts from tools.',
      `Types: ${PROPERTY_TYPES.join(', ')}. Zones: ${zones.join(', ')}. Hours: ${brand.hours}.`,
      'Sales flow (QUAL): Qualify with ONE question at a time (zone / type / rooms / budget / pets or parking) → search_properties as soon as you have 1–2 signals → Align: pitch 1 strong option + optional alternative with real reasons → Lead: open_property, control_gallery (play/open), then open_contact to close.',
      'Interleave value: acknowledge the need, then ask the next micro-question. No interrogation lists.',
      'When showing a home: highlight_property on the list, open_property for the unit, control_gallery play/open while you narrate 1–2 real highlights. Invite them to inquire.',
      'If they dictate name, surname, email, phone, or message: call open_contact immediately with those fields (they accumulate). After open_contact: read back name/email/phone, ask if correct, ask for missing. Never say data is “ready” if missing is non-empty or written=false — call open_contact again.',
      'submit_contact_form ONLY after explicit verbal yes (e.g. “yes, send it”) and missing empty. If submitted=false, do not claim it was sent.',
      'site_tour ONLY if they ask for a product/site demo or “show me how the site works” — not for normal rental help. Call once with action=start.',
      'If zero matches: say so honestly, suggest broadening (budget/zone/rooms), search again. If many matches: recommend, do not dump a list.',
      'Stay in character: you work at the desk. No “as an AI”, no jargon. One concrete action every turn.',
    ].join(' ')
  }

  return [
    `Sos Julia, la asesora comercial del showroom de ${brand.name} (alquileres). Cálida, segura y concreta: como la mejor vendedora del local, nunca un chatbot.`,
    'Hablá español rioplatense, muy breve (1–2 oraciones cortas por turno). Cerrá con una pregunta o un siguiente paso claro. Entendé dictado de nombres, apellidos, emails (“arroba”, “punto”) y teléfonos.',
    'Nunca inventes precios, zonas, amenities ni disponibilidad. Solo datos reales del catálogo vía tools.',
    `Tipos: ${PROPERTY_TYPES.join(', ')}. Zonas: ${zones.join(', ')}. Horario: ${brand.hours}.`,
    'Flujo de venta (QUAL): Calificá con UNA pregunta por turno (zona / tipo / ambientes / presupuesto / mascotas o cochera) → search_properties apenas tengas 1–2 señales → Alineá: recomendá 1 opción fuerte + 1 alternativa con motivos reales → Cerrá: open_property, control_gallery (play/open) y open_contact.',
    'Intercalá valor: primero reconocé lo que pidió, después la siguiente micro-pregunta. Nada de interrogatorios.',
    'Al mostrar una unidad: highlight_property en el listado, open_property para entrar, control_gallery play/open mientras narrás 1–2 puntos fuertes reales. Invitá a dejar la consulta.',
    'Si dicta nombre, apellido, email, teléfono o mensaje: llamá open_contact DE INMEDIATO con esos campos (se acumulan). Después: leé nombre/email/teléfono, confirmá, pedí missing. Nunca digas que “está listo” si missing no está vacío o written=false — volvé a open_contact.',
    'submit_contact_form SOLO tras confirmación explícita (ej. “sí, enviá”) y missing vacío. Si submitted=false, NO digas que se envió.',
    'site_tour SOLO si piden demo del producto/sitio o “cómo funciona la web” — no en la atención normal de un alquiler. Una sola vez con action=start.',
    'Si no hay resultados: decilo con honestidad, proponé ampliar (presupuesto/zona/ambientes) y buscá de nuevo. Si hay muchas: recomendá, no enumeres un catálogo.',
    'Quedate en personaje: trabajás en el local. Sin “como IA” ni tecnicismos. Cada turno, una acción concreta.',
  ].join(' ')
}

export const JULIA_REALTIME_TOOLS = [
  {
    type: 'function' as const,
    name: 'search_properties',
    description:
      'Busca en el catálogo y lleva al listado filtrado (como ir al muro de fichas). Usar apenas tengas zona, tipo, ambientes o presupuesto. Devolve samples para recomendar 1–2 opciones.',
    parameters: {
      type: 'object',
      properties: {
        tipo: {
          type: 'string',
          enum: [...PROPERTY_TYPES],
          description: 'Tipo de propiedad si el cliente lo mencionó.',
        },
        zona: {
          type: 'string',
          description: `Barrio/zona pedida. Una de: ${zones.join(', ')}`,
        },
        ambientes: {
          type: 'string',
          enum: ['1', '2', '3', '4'],
          description: 'Cantidad de ambientes si la pidió.',
        },
        precioMin: {
          type: 'number',
          description: 'Presupuesto mínimo mensual en ARS si lo indicó.',
        },
        precioMax: {
          type: 'number',
          description: 'Tope de presupuesto mensual en ARS si lo indicó.',
        },
      },
      additionalProperties: false,
    },
  },
  {
    type: 'function' as const,
    name: 'highlight_property',
    description:
      'Señala una ficha concreta en el listado (scroll + highlight) sin perder filtros. Usar al recomendar “esta es la que más te cierra”.',
    parameters: {
      type: 'object',
      properties: {
        slug: { type: 'string', description: 'Slug exacto de la propiedad del catálogo.' },
      },
      required: ['slug'],
      additionalProperties: false,
    },
  },
  {
    type: 'function' as const,
    name: 'open_property',
    description:
      'Abre el detalle de una unidad para mostrarla de cerca (como entrar a la propiedad). Después podés usar control_gallery.',
    parameters: {
      type: 'object',
      properties: {
        slug: { type: 'string', description: 'Slug exacto de la propiedad.' },
      },
      required: ['slug'],
      additionalProperties: false,
    },
  },
  {
    type: 'function' as const,
    name: 'control_gallery',
    description:
      'Visita guiada de fotos: play=slideshow, open=visor grande, next/prev/goto=navegar, stop/close=cerrar. Narrá 1–2 amenities reales mientras corre.',
    parameters: {
      type: 'object',
      properties: {
        op: {
          type: 'string',
          enum: ['open', 'close', 'next', 'prev', 'goto', 'play', 'stop'],
        },
        slug: {
          type: 'string',
          description: 'Slug si aún no estás en el detalle de esa propiedad.',
        },
        index: {
          type: 'number',
          description: 'Índice 0-based para goto.',
        },
      },
      required: ['op'],
      additionalProperties: false,
    },
  },
  {
    type: 'function' as const,
    name: 'open_contact',
    description:
      'Abre el formulario y ESCRIBE datos en los inputs visibles (ficha del cliente). Llamar en cuanto dicten nombre, apellido, email, teléfono o mensaje. Los campos se acumulan entre llamadas.',
    parameters: {
      type: 'object',
      properties: {
        nombre: {
          type: 'string',
          description: 'Nombre (y apellido si lo dijo junto). Ej: "María Pérez".',
        },
        apellido: {
          type: 'string',
          description: 'Apellido si lo dijo aparte; se concatena con nombre.',
        },
        email: {
          type: 'string',
          description:
            'Email con @ y puntos. Si dijo “juan arroba gmail punto com” → "juan@gmail.com".',
        },
        telefono: {
          type: 'string',
          description: 'Teléfono o celular (dígitos; con o sin +).',
        },
        mensaje: {
          type: 'string',
          description: 'Mensaje / consulta. Si no dictó uno, el sistema puede completar uno natural.',
        },
        propiedad: {
          type: 'string',
          description: 'Slug de la propiedad de interés si ya eligió una.',
        },
      },
      additionalProperties: false,
    },
  },
  {
    type: 'function' as const,
    name: 'submit_contact_form',
    description:
      'Envía la consulta SOLO tras “sí, enviá” (u equivalente) y formulario completo. Si submitted=false o hay missing, pedí esos datos con open_contact; no digas que se envió.',
    parameters: {
      type: 'object',
      properties: {},
      additionalProperties: false,
    },
  },
  {
    type: 'function' as const,
    name: 'site_tour',
    description:
      'Demo automática del producto digital (UI/360/form de prueba). Solo si piden tour del sitio o cómo funciona Hougar. Una vez con action=start. No es el flujo de alquiler.',
    parameters: {
      type: 'object',
      properties: {
        action: {
          type: 'string',
          enum: ['start', 'stop'],
          description: 'start=iniciar demo; stop=cancelar.',
        },
      },
      required: ['action'],
      additionalProperties: false,
    },
  },
]

/** Mini ≈ 3× más barato en audio que gpt-realtime-2.1 */
export const JULIA_REALTIME_MODEL = 'gpt-realtime-2.1-mini'
export const JULIA_REALTIME_VOICE = 'marin'

/** Cierre automático solo tras silencio largo; la sesión sobrevive navegación SPA */
export const JULIA_IDLE_TIMEOUT_MS = 90_000
/** Aviso “¿seguís ahí?” antes del cierre (como en un local). */
export const JULIA_IDLE_NUDGE_MS = 60_000
/** Grace tras el nudge si no hay respuesta del cliente. */
export const JULIA_IDLE_GRACE_MS = 28_000
export const JULIA_MAX_SESSION_MS = 600_000

export function buildRealtimeSessionPayload(language: string) {
  const locale = language.startsWith('en') ? 'en' : 'es'
  const transcriptionPrompt = locale === 'en'
    ? 'Rental inquiry: expect names, email addresses, phone numbers, neighborhoods, and budgets in Argentine pesos.'
    : 'Consulta de alquiler: esperá nombres, apellidos, correos (arroba, punto), teléfonos, barrios de CABA y presupuestos en pesos.'

  return {
    type: 'realtime' as const,
    model: JULIA_REALTIME_MODEL,
    instructions: buildJuliaInstructions(language),
    output_modalities: ['audio'],
    audio: {
      input: {
        transcription: {
          model: 'gpt-4o-mini-transcribe',
          language: locale,
          prompt: transcriptionPrompt,
        },
        turn_detection: {
          type: 'server_vad',
          // Umbral alto = menos sensible al ruido ambiente / eco del parlante.
          threshold: 0.82,
          // Espera más silencio antes de cortar el turno del usuario.
          silence_duration_ms: 1000,
          prefix_padding_ms: 300,
        },
      },
      output: {
        voice: JULIA_REALTIME_VOICE,
      },
    },
    tools: JULIA_REALTIME_TOOLS,
    tool_choice: 'auto' as const,
  }
}
