import clsx from 'clsx'
import type { CSSProperties } from 'react'

/**
 * Baldosas calcáreas dibujadas en SVG (viewBox 100×100). Cada patrón está
 * pensado para formar dibujos mayores al repetirse rotado, como en los pisos
 * de los PH porteños.
 */
export type TilePattern = 'roseton' | 'estrella' | 'damero' | 'petalo' | 'ola' | 'cruz'

export type TilePalette = 'marca' | 'grafito' | 'salvia' | 'terracota' | 'marca-field' | 'grafito-field'

const PALETTES: Record<TilePalette, [string, string, string]> = {
  marca: ['var(--color-tile)', 'var(--color-marca)', 'var(--color-terracota)'],
  grafito: ['var(--color-tile)', 'var(--color-ink)', 'var(--color-salvia)'],
  salvia: ['var(--color-tile)', 'var(--color-salvia)', 'var(--color-marca)'],
  terracota: ['var(--color-tile)', 'var(--color-terracota)', 'var(--color-ink)'],
  'marca-field': ['var(--color-marca)', 'var(--color-tile)', 'var(--color-terracota)'],
  'grafito-field': ['#1f2a2a', '#f1ece3', 'var(--color-terracota)'],
}

function Motif({ pattern, a, b, bg }: { pattern: TilePattern; a: string; b: string; bg: string }) {
  switch (pattern) {
    case 'roseton':
      return (
        <>
          {/* cuartos de círculo en las esquinas: al repetir, forman círculos completos */}
          <path d="M0 0h34a34 34 0 0 1-34 34z" fill={a} />
          <path d="M100 0v34a34 34 0 0 1-34-34z" fill={a} />
          <path d="M100 100H66a34 34 0 0 1 34-34z" fill={a} />
          <path d="M0 100V66a34 34 0 0 1 34 34z" fill={a} />
          <path d="M50 18c7 14 18 25 32 32-14 7-25 18-32 32-7-14-18-25-32-32 14-7 25-18 32-32z" fill={b} />
          <circle cx="50" cy="50" r="7" fill={bg} />
          <circle cx="50" cy="50" r="3.2" fill={a} />
        </>
      )
    case 'estrella':
      return (
        <>
          <path d="M50 8l9 21 21-9-9 21 21 9-21 9 9 21-21-9-9 21-9-21-21 9 9-21-21-9 21-9-9-21 21 9z" fill={a} />
          <rect x="38" y="38" width="24" height="24" transform="rotate(45 50 50)" fill={b} />
          <path d="M0 0h14L0 14zM100 0v14L86 0zM100 100H86l14-14zM0 100V86l14 14z" fill={b} />
        </>
      )
    case 'damero':
      return (
        <>
          <path d="M0 0h50v50H0z" fill={a} />
          <path d="M50 50h50v50H50z" fill={a} />
          <path d="M50 0h50L50 50z" fill={b} />
          <path d="M0 50h50L0 100z" fill={b} />
          <circle cx="50" cy="50" r="9" fill={bg} />
          <circle cx="50" cy="50" r="4" fill={b} />
        </>
      )
    case 'petalo':
      return (
        <>
          <path d="M50 50C32 40 18 26 8 8c18 10 32 24 42 42z" fill={a} />
          <path d="M50 50c18-10 32-24 42-42-10 18-24 32-42 42z" fill={a} />
          <path d="M50 50c18 10 32 24 42 42-18-10-32-24-42-42z" fill={a} />
          <path d="M50 50c-18 10-32 24-42 42 10-18 24-32 42-42z" fill={a} />
          <path d="M50 24l6 20 20 6-20 6-6 20-6-20-20-6 20-6z" fill={b} />
          <path d="M50 0l7 7-7 7-7-7zM100 50l-7 7-7-7 7-7zM50 100l-7-7 7-7 7 7zM0 50l7-7 7 7-7 7z" fill={b} />
        </>
      )
    case 'ola':
      return (
        <>
          <path d="M0 100V0a100 100 0 0 1 100 100z" fill={a} />
          <path d="M0 100V28a72 72 0 0 1 72 72z" fill={bg} />
          <path d="M0 100V48a52 52 0 0 1 52 52z" fill={b} />
          <path d="M0 100V70a30 30 0 0 1 30 30z" fill={bg} />
          <path d="M0 100V84a16 16 0 0 1 16 16z" fill={a} />
        </>
      )
    case 'cruz':
      return (
        <>
          <path d="M36 0h28v36h36v28H64v36H36V64H0V36h36z" fill={a} />
          <path d="M0 0h22v22H0zM78 0h22v22H78zM78 78h22v22H78zM0 78h22v22H0z" fill={b} />
          <rect x="41" y="41" width="18" height="18" transform="rotate(45 50 50)" fill={bg} />
        </>
      )
  }
}

export function Tile({
  pattern,
  palette = 'marca',
  rotate = 0,
  className,
  style,
  title,
}: {
  pattern: TilePattern
  palette?: TilePalette
  rotate?: 0 | 90 | 180 | 270
  className?: string
  style?: CSSProperties
  title?: string
}) {
  const [bg, a, b] = PALETTES[palette]
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="xMidYMid slice"
      className={clsx('block', className)}
      style={style}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      <g transform={rotate ? `rotate(${rotate} 50 50)` : undefined}>
        <rect width="100" height="100" fill={bg} />
        <Motif pattern={pattern} a={a} b={b} bg={bg} />
      </g>
    </svg>
  )
}

/** Cuatro baldosas rotadas que arman el dibujo completo (2×2). */
export function TileQuad({
  pattern,
  palette,
  className,
}: {
  pattern: TilePattern
  palette?: TilePalette
  className?: string
}) {
  return (
    <div className={clsx('grid grid-cols-2 grid-rows-2', className)} aria-hidden>
      <Tile pattern={pattern} palette={palette} className="h-full w-full" />
      <Tile pattern={pattern} palette={palette} rotate={90} className="h-full w-full" />
      <Tile pattern={pattern} palette={palette} rotate={270} className="h-full w-full" />
      <Tile pattern={pattern} palette={palette} rotate={180} className="h-full w-full" />
    </div>
  )
}

/** Zócalo: una hilera de baldosas con juntas, usada como guarda entre secciones. */
export function TileFrieze({
  pattern = 'roseton',
  palette = 'marca',
  count = 24,
  className,
  size = 'h-10 w-10 sm:h-12 sm:w-12',
}: {
  pattern?: TilePattern
  palette?: TilePalette
  count?: number
  className?: string
  size?: string
}) {
  return (
    <div className={clsx('flex gap-[3px] overflow-hidden bg-joint py-[3px]', className)} aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <Tile
          key={i}
          pattern={pattern}
          palette={palette}
          rotate={i % 2 === 0 ? 0 : 90}
          className={clsx('shrink-0', size)}
        />
      ))}
    </div>
  )
}
