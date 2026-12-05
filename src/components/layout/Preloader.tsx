import clsx from 'clsx'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { Tile } from '../tiles/Tile'

const KEY = 'hougar-preloader-seen'

/** Primera visita de la sesión: cuatro baldosas se asientan y forman el rosetón. */
export function Preloader() {
  const { t } = useTranslation()
  const reduced = useReducedMotion()
  const [phase, setPhase] = useState<'in' | 'out' | 'done'>(() => {
    if (typeof sessionStorage === 'undefined') return 'done'
    return sessionStorage.getItem(KEY) ? 'done' : 'in'
  })

  useEffect(() => {
    if (phase !== 'in') return
    sessionStorage.setItem(KEY, '1')
    const outAt = reduced ? 150 : 1050
    const a = window.setTimeout(() => setPhase('out'), outAt)
    const b = window.setTimeout(() => setPhase('done'), outAt + 450)
    return () => {
      window.clearTimeout(a)
      window.clearTimeout(b)
    }
  }, [phase, reduced])

  if (phase === 'done') return null

  const rotations = [0, 90, 270, 180] as const
  return (
    <div
      className={clsx(
        'fixed inset-0 z-[200] grid place-items-center bg-ground transition-[opacity,visibility] duration-[450ms]',
        phase === 'out' ? 'invisible opacity-0' : 'opacity-100',
      )}
      role="status"
      aria-label={t('preloader.loading')}
    >
      <div className="grid grid-cols-2 gap-[3px] bg-joint p-[3px]">
        {rotations.map((r, i) => (
          <div
            key={r}
            className="h-14 w-14 sm:h-16 sm:w-16"
            style={{
              animation: reduced ? undefined : `settle 0.7s var(--ease-settle) ${i * 0.09}s both`,
            }}
          >
            <Tile pattern="roseton" palette="marca" rotate={r} className="h-full w-full" />
          </div>
        ))}
      </div>
    </div>
  )
}
