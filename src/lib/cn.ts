import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * Combina clases de Tailwind resolviendo conflictos de forma determinística
 * (p. ej. si dos clases fijan el mismo `padding` o `background-color`, gana
 * la última en `inputs`, sin depender del orden en que Tailwind genere el
 * CSS final). Usar siempre que un componente reciba un `className` que deba
 * poder sobrescribir sus clases por defecto.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
