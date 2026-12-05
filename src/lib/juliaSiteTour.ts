import { brand } from '../config/brand'
import { properties } from '../data/properties'
import type { JuliaContactFields } from './juliaActions'
import { nudgePanoramaForTour } from './panoramaTourControl'

export type JuliaTourStepId =
  | 'assistant'
  | 'types'
  | 'pano'
  | 'listings'
  | 'catalog'
  | 'contact_fill'
  | 'contact_submit'
  | 'credit'

export type JuliaTourStep = {
  id: JuliaTourStepId
  path: string
  targetId?: string
  /** Espera tras llegar a la vista, antes de hablar. */
  prepareMs: number
  /** Pausa en la misma vista después de terminar de hablar. */
  holdMs: number
}

/** Tour interactivo sincronizado voz ↔ UI. */
export const JULIA_SITE_TOUR_STEPS: readonly JuliaTourStep[] = [
  { id: 'assistant', path: '/', targetId: 'tour-assistant', prepareMs: 550, holdMs: 700 },
  { id: 'types', path: '/', targetId: 'tour-types', prepareMs: 500, holdMs: 650 },
  { id: 'pano', path: '/', targetId: 'tour-360', prepareMs: 600, holdMs: 750 },
  { id: 'listings', path: '/', targetId: 'tour-listings', prepareMs: 550, holdMs: 700 },
  { id: 'catalog', path: '/propiedades', prepareMs: 700, holdMs: 800 },
  { id: 'contact_fill', path: '/contacto', prepareMs: 650, holdMs: 850 },
  { id: 'contact_submit', path: '/contacto', prepareMs: 500, holdMs: 900 },
  { id: 'credit', path: '/', targetId: 'tour-assistant', prepareMs: 600, holdMs: 1100 },
]

/** Tempo mínimo de locución según largo del texto (ES ~13 chars/s + margen). */
export function estimateSpeechMs(line: string) {
  const chars = line.trim().length
  return Math.min(40000, Math.max(2200, Math.round(chars * 85) + 900))
}

export function delay(ms: number) {
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms)
  })
}

export function scrollToTourTarget(targetId: string) {
  const el = document.getElementById(targetId)
  if (!el) return false
  el.scrollIntoView({ behavior: 'smooth', block: 'center' })
  return true
}

export async function scrubListingsCarousel() {
  const rail = document.getElementById('tour-listings-rail')
  if (!rail) return false
  const step = Math.min(320, Math.max(220, rail.clientWidth * 0.42))
  rail.scrollBy({ left: step, behavior: 'smooth' })
  await delay(500)
  rail.scrollBy({ left: step, behavior: 'smooth' })
  await delay(500)
  return true
}

export function demoContactFields(): JuliaContactFields {
  const sample = properties[0]
  return {
    name: 'Demo Tecale Diaz',
    email: 'demo@tecalediaz.com',
    phone: '1199988877',
    message:
      'Consulta de PRUEBA del producto digital Hougar. No es un lead real — demo de envío automático.',
    propertySlug: sample?.slug,
  }
}

/** Línea que Julia debe decir en voz (sin meta-instrucciones). */
export function spokenLineForStep(stepId: JuliaTourStepId, language: string): string {
  const en = language.startsWith('en')
  const maker = brand.credits.label
  const years = brand.credits.experienceYears

  const lines: Record<JuliaTourStepId, { es: string; en: string }> = {
    assistant: {
      es: 'Acá estoy yo, Julia: la asesora del showroom. Te atiendo por voz, como en el local.',
      en: 'Here I am, Julia — your showroom advisor. I help by voice, like on the floor.',
    },
    types: {
      es: 'Departamento, PH o casa: el cliente elige el tipo en un toque.',
      en: 'Apartment, PH or house: the client picks the type in one tap.',
    },
    pano: {
      es: 'Y si quiere “entrar”, tenemos 360 interactivo; mirá cómo se mueve el recorrido.',
      en: 'And to “walk in”, we have interactive 360 — watch the tour move.',
    },
    listings: {
      es: 'Las últimas publicadas, con alquiler, expensas y total del mes a la vista.',
      en: 'The latest listings, with rent, fees and the monthly total up front.',
    },
    catalog: {
      es: 'El catálogo completo: filtros, fichas y todo listo para cerrar la consulta.',
      en: 'The full catalog: filters, cards, and everything ready to close the inquiry.',
    },
    contact_fill: {
      es: 'En el mostrador anotamos los datos; mirá, completo el formulario en modo prueba.',
      en: 'At the desk we take their details — watch, I fill the form in test mode.',
    },
    contact_submit: {
      es: 'Y con confirmación, la consulta se envía sola, sin fricción.',
      en: 'And with confirmation, the inquiry sends itself — no friction.',
    },
    credit: {
      es: `Hougar es un producto digital moderno y rápido, diseñado por ${maker}, con más de ${years} años creando para clientes en todo el mundo. ¿Querés una demo a medida o te ayudo a buscar un alquiler?`,
      en: `Hougar is a modern, fast digital product designed by ${maker}, with ${years}+ years building for clients worldwide. Want a custom demo, or shall I help you find a rental?`,
    },
  }

  return en ? lines[stepId].en : lines[stepId].es
}

export function speakInstructionsForLine(line: string, language: string): string {
  return language.startsWith('en')
    ? `Say ONLY this exact idea in one short natural sentence. No tools. No extra commentary: ${line}`
    : `Decí SOLO esta idea en una oración natural corta. Sin herramientas ni comentarios extra: ${line}`
}

/** Lleva la cámara/UI al paso, sin motion secundaria todavía. */
export async function prepareTourStepView(step: JuliaTourStep) {
  try {
    if (step.targetId) {
      scrollToTourTarget(step.targetId)
    } else if (step.path !== '/') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
    await delay(step.prepareMs)
  } catch (error) {
    console.warn('[julia-tour] prepare failed', step.id, error)
  }
}

/** Motion que debe sentirse junto con la locución del paso. */
export async function playTourStepMotion(step: JuliaTourStep) {
  try {
    if (step.id === 'pano') {
      await nudgePanoramaForTour()
      return
    }
    if (step.id === 'listings') {
      await scrubListingsCarousel()
    }
  } catch (error) {
    console.warn('[julia-tour] motion failed', step.id, error)
  }
}
