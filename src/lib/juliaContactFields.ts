import type { JuliaContactFields } from './juliaActions'

function asTrimmedString(value: unknown): string | undefined {
  if (typeof value === 'string') {
    const trimmed = value.trim()
    return trimmed || undefined
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    return String(value)
  }
  return undefined
}

function firstString(args: Record<string, unknown>, keys: string[]): string | undefined {
  for (const key of keys) {
    const value = asTrimmedString(args[key])
    if (value) return value
  }
  return undefined
}

/** Convierte dictado oral ES/EN (“juan arroba gmail punto com”) a email usable. */
export function normalizeSpokenEmail(raw: string): string {
  let s = raw.trim().toLowerCase()
  if (!s) return s

  if (s.includes('@') && !/\s/.test(s)) return s

  s = s
    .replace(/\s+/g, ' ')
    .replace(/\s*(arroba|at)\s*/gi, '@')
    .replace(/\s*(punto|dot)\s*/gi, '.')
    .replace(/\s+/g, '')
    .replace(/@{2,}/g, '@')
    .replace(/\.{2,}/g, '.')

  return s
}

/** Limpia teléfono dictado dejando dígitos y + inicial. */
export function normalizeSpokenPhone(raw: string): string {
  const trimmed = raw.trim()
  if (!trimmed) return trimmed
  const hasPlus = trimmed.trimStart().startsWith('+')
  const digits = trimmed.replace(/\D/g, '')
  if (!digits) return trimmed
  return hasPlus ? `+${digits}` : digits
}

export function defaultContactMessage(language: string, propertySlug?: string): string {
  const en = language.startsWith('en')
  if (propertySlug) {
    return en
      ? `Hi — I'm interested in "${propertySlug}". Could you share availability, requirements, and next steps to schedule a visit?`
      : `Hola — me interesa "${propertySlug}". ¿Me cuentan disponibilidad, requisitos y cómo agendar una visita?`
  }
  return en
    ? 'Hi — I am looking to rent and would like help finding a good fit. Please contact me with options.'
    : 'Hola — estoy buscando alquilar y me gustaría que me ayuden a encontrar una buena opción. Por favor contáctenme.'
}

/**
 * Normaliza los args de `open_contact` (ES/EN, apellido aparte, teléfono/email dictados)
 * al shape del formulario de contacto.
 */
export function pickContactFields(args: Record<string, unknown>): JuliaContactFields {
  const fields: JuliaContactFields = {}

  const nombre = firstString(args, ['nombre', 'name', 'full_name', 'fullName'])
  const apellido = firstString(args, ['apellido', 'lastname', 'last_name', 'lastName', 'surname'])
  if (nombre && apellido) fields.name = `${nombre} ${apellido}`.replace(/\s+/g, ' ').trim()
  else if (nombre) fields.name = nombre
  else if (apellido) fields.name = apellido

  const emailRaw = firstString(args, ['email', 'correo', 'mail'])
  if (emailRaw) fields.email = normalizeSpokenEmail(emailRaw)

  const phoneRaw = firstString(args, ['telefono', 'teléfono', 'phone', 'tel', 'celular', 'mobile'])
  if (phoneRaw) fields.phone = normalizeSpokenPhone(phoneRaw)

  const message = firstString(args, ['mensaje', 'message', 'consulta', 'message_body'])
  if (message) fields.message = message

  const propertySlug = firstString(args, ['propiedad', 'property', 'propertySlug', 'slug'])
  if (propertySlug) fields.propertySlug = propertySlug

  return fields
}

export function contactFieldsSummary(fields: JuliaContactFields) {
  return {
    filled: {
      name: Boolean(fields.name),
      email: Boolean(fields.email),
      phone: Boolean(fields.phone),
      message: Boolean(fields.message),
      propertySlug: Boolean(fields.propertySlug),
    },
    missing: (['name', 'email', 'phone', 'message'] as const).filter((key) => !fields[key]),
  }
}

export function mergeContactFields(
  base: JuliaContactFields | null | undefined,
  next: JuliaContactFields,
): JuliaContactFields {
  return { ...base, ...next }
}
