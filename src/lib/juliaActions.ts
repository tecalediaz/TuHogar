/** Operaciones de galería que Julia puede disparar vía tool-calls. */
export type GalleryOp = 'open' | 'close' | 'next' | 'prev' | 'goto' | 'play' | 'stop'

export type JuliaGalleryAction = {
  type: 'gallery'
  op: GalleryOp
  slug?: string
  index?: number
}

export type JuliaContactFields = {
  name?: string
  email?: string
  phone?: string
  message?: string
  propertySlug?: string
}

export type JuliaContactAction = {
  type: 'contact'
  op: 'fill' | 'submit'
  fields?: JuliaContactFields
  /** Envío/relleno de demostración del producto (no es un lead real). */
  demo?: boolean
}

/** Resultado real del formulario hacia el tool-call de Julia. */
export type JuliaContactSubmitResult = {
  ok: boolean
  submitted: boolean
  missing?: Array<'name' | 'email' | 'phone' | 'message'>
  values?: JuliaContactFields
  error?: string
}

export type JuliaAction = JuliaGalleryAction | JuliaContactAction

export type JuliaActionListener = (action: JuliaAction) => void
