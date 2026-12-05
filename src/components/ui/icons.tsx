import type { ReactNode, SVGProps } from 'react'

/** Íconos de trazo 1.8, esquinas vivas: una sola familia para todo el sitio. */
type IconProps = SVGProps<SVGSVGElement> & { className?: string }

function Base({ children, className = 'h-5 w-5', ...rest }: IconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden
      focusable="false"
      className={className}
      {...rest}
    >
      {children}
    </svg>
  )
}

export function HeartIcon({ filled, ...p }: IconProps & { filled?: boolean }) {
  return (
    <Base {...p}>
      <path
        d="M12 20.5s-7.5-4.6-9-9.6C2 7.4 4.3 4.5 7.4 4.5c2 0 3.6 1.1 4.6 2.7 1-1.6 2.6-2.7 4.6-2.7 3.1 0 5.4 2.9 4.4 6.4-1.5 5-9 9.6-9 9.6z"
        fill={filled ? 'currentColor' : 'none'}
        strokeLinejoin="round"
      />
    </Base>
  )
}

export const ArrowRightIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M4 12h15M13 6l6 6-6 6" />
  </Base>
)

export const ArrowLeftIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M20 12H5M11 6l-6 6 6 6" />
  </Base>
)

export const ChevronDownIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M6 9l6 6 6-6" />
  </Base>
)

export const SearchIcon = (p: IconProps) => (
  <Base {...p}>
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="M15.5 15.5L21 21" />
  </Base>
)

export const CloseIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M6 6l12 12M18 6L6 18" />
  </Base>
)

export const CheckIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M4.5 12.5l5 5L19.5 7" />
  </Base>
)

export const PlusIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 5v14M5 12h14" />
  </Base>
)

export const PinIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 21s-6.5-6.2-6.5-11.2a6.5 6.5 0 0 1 13 0C18.5 14.8 12 21 12 21z" strokeLinejoin="round" />
    <circle cx="12" cy="9.8" r="2.3" />
  </Base>
)

export const AreaIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M4 4h16v16H4z" />
    <path d="M4 9h5V4M20 15h-5v5" />
  </Base>
)

export const BedIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M3 19v-9M21 19v-5H3M3 14h18M7 14v-3h5v3" />
  </Base>
)

export const BathIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M3 12h18v2a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5v-2zM6 12V6a2 2 0 0 1 4 0M7 19l-1 2M17 19l1 2" />
  </Base>
)

export const DoorIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M5 21V3h11v18M3 21h18M13 12h.01" />
  </Base>
)

export const CarIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M4 16v3h3v-3M17 16v3h3v-3M3 16h18v-4l-2-5H5l-2 5zM3 12h18" />
    <path d="M7 14h.01M17 14h.01" />
  </Base>
)

export const PawIcon = (p: IconProps) => (
  <Base {...p}>
    <circle cx="6" cy="10" r="1.6" />
    <circle cx="10" cy="6" r="1.6" />
    <circle cx="14" cy="6" r="1.6" />
    <circle cx="18" cy="10" r="1.6" />
    <path d="M12 12c-3 0-5.5 3.5-5.5 5.5 0 1.7 1.5 2.5 3 2 1-.3 1.6-.6 2.5-.6s1.5.3 2.5.6c1.5.5 3-.3 3-2C17.5 15.5 15 12 12 12z" strokeLinejoin="round" />
  </Base>
)

export const ShareIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 3v12M7 8l5-5 5 5M5 12v8h14v-8" />
  </Base>
)

export const CalendarIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M4 6h16v14H4zM4 10h16M8 3v5M16 3v5" />
  </Base>
)

export const PhoneIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z" strokeLinejoin="round" />
  </Base>
)

export const MailIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M3 5h18v14H3z" />
    <path d="M3 6l9 7 9-7" />
  </Base>
)

export const ClockIcon = (p: IconProps) => (
  <Base {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7v5l3 2" />
  </Base>
)

export const GridIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" />
  </Base>
)

export const MapIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z" strokeLinejoin="round" />
    <path d="M9 4v14M15 6v14" />
  </Base>
)

export const MicIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 14a3 3 0 0 0 3-3V6a3 3 0 1 0-6 0v5a3 3 0 0 0 3 3z" />
    <path d="M19 11a7 7 0 0 1-14 0M12 18v3" />
  </Base>
)

export const ExpandIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M9 3H3v6M15 3h6v6M9 21H3v-6M15 21h6v-6" />
  </Base>
)

export const RotateIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5" />
  </Base>
)

export const SparkIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" strokeLinejoin="round" />
    <path d="M19 16l.7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7z" strokeLinejoin="round" />
  </Base>
)
