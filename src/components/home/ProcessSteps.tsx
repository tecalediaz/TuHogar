import clsx from 'clsx'
import { useTranslation } from 'react-i18next'
import { Tile } from '../tiles/Tile'
import { SectionHead } from './SectionHead'

const ROTATIONS = [0, 90, 270, 180] as const

/** El rosetón se completa a medida que avanza el proceso: una baldosa por paso. */
function StepRosette({ placed }: { placed: number }) {
  return (
    <div className="grid aspect-square w-16 grid-cols-2 gap-[2px] bg-joint p-[2px]" aria-hidden>
      {ROTATIONS.map((r, i) =>
        i < placed ? (
          <Tile key={r} pattern="roseton" palette="marca" rotate={r} className="h-full w-full" />
        ) : (
          <span key={r} className="block bg-sunk" />
        ),
      )}
    </div>
  )
}

export function ProcessSteps() {
  const { t } = useTranslation()
  const steps = t('home.process.steps', { returnObjects: true }) as { title: string; body: string }[]

  return (
    <section aria-labelledby="process-title" className="px-2 py-20 sm:px-3 md:py-28">
      <div className="mx-auto max-w-[1680px]">
        <SectionHead id="process-title" title={t('home.process.title')} lead={t('home.process.lead')} className="px-2 sm:px-5" />
        <ol className="pano mt-10 sm:grid-cols-2 xl:grid-cols-4">
          {steps.map((step, i) => (
            <li key={step.title} className={clsx('flex flex-col gap-6 bg-tile p-6 sm:p-7', i === 3 && 'bg-marca-soft')}>
              <div className="flex items-start justify-between">
                <StepRosette placed={i + 1} />
                <span className="plate nums text-sm text-ink-3">0{i + 1}</span>
              </div>
              <div>
                <h3 className="text-xl font-bold leading-snug [font-stretch:108%]">{step.title}</h3>
                <p className="mt-2 leading-relaxed text-ink-2">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
