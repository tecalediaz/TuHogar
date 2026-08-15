/**
 * Radio de esquinas insignia para las superficies principales del sitio
 * (cards de propiedades, panel destacado, foto de la ficha). Tres esquinas
 * curvas y una recta: da identidad propia sin perder la sensación moderna
 * del resto de la interfaz.
 *
 * Se definen las cuatro esquinas por separado (en vez de `rounded-3xl
 * rounded-br-none`) a propósito: son propiedades CSS distintas
 * (border-{top,bottom}-{left,right}-radius), así no compiten entre sí sin
 * importar el orden en que Tailwind genere las clases.
 */
export const CARD_RADIUS = 'rounded-tl-3xl rounded-tr-3xl rounded-bl-3xl rounded-br-none'

/** Misma insignia, solo para la mitad superior de una card apilada (foto sobre texto). */
export const CARD_RADIUS_TOP = 'rounded-tl-3xl rounded-tr-3xl'
