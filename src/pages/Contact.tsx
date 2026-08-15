import { zodResolver } from '@hookform/resolvers/zod'
import clsx from 'clsx'
import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router-dom'
import { z } from 'zod'
import {
  ContactSubmitProgress,
  ContactSuccessOverlay,
  FieldCompleteBadge,
} from '../components/contact/ContactFormSuccess'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Textarea } from '../components/ui/Textarea'
import { Toast } from '../components/ui/Toast'
import { brand } from '../config/brand'
import { properties } from '../data/properties'
import type { JuliaContactFields } from '../lib/juliaActions'
import {
  acknowledgeContactFill,
  acknowledgeContactSubmit,
  subscribeContactForm,
} from '../lib/juliaContactBridge'
import { CARD_RADIUS } from '../lib/cardClass'
import { getPropertyTitle } from '../lib/propertyLocale'

function delay(ms: number) {
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms)
  })
}

/** Se usa tanto para Input/Textarea (que fusionan esto con sus clases por defecto
 *  vía `cn()`, así que `bg-cream` gana sobre su `bg-surface` interno) como para el
 *  <select> nativo de más abajo, que no tiene estilos propios y necesita el set completo. */
const fieldClass =
  'min-h-11 w-full min-w-0 rounded-xl border border-sand bg-cream px-3 py-2 text-base text-carbon shadow-sm transition placeholder:text-muted/70 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/25 sm:px-4'

const labelClass = 'flex min-w-0 flex-col gap-1.5 text-sm font-medium text-carbon sm:gap-2'

const cardClass = `${CARD_RADIUS} border border-edge bg-surface`

type FormValues = {
  name: string
  email: string
  phone: string
  message: string
  propertySlug?: string
}

type FieldKey = keyof FormValues
type SubmitPhase = 'idle' | 'progress' | 'success'
type SubmitStep = 'validating' | 'sending' | 'confirming'

const FIELD_ORDER: FieldKey[] = ['name', 'email', 'phone', 'propertySlug', 'message']

const phoneTel = `tel:${brand.phoneDisplay.replace(/\D/g, '')}`

function FormFieldShell({ complete, children }: { complete: boolean; children: ReactNode }) {
  return (
    <div className="relative min-w-0 [&_input]:pr-10 [&_select]:pr-10 [&_textarea]:pr-10">
      {children}
      <FieldCompleteBadge visible={complete} />
    </div>
  )
}

export default function Contact() {
  const { t, i18n } = useTranslation()
  const [searchParams] = useSearchParams()
  const formRef = useRef<HTMLFormElement>(null)
  const phaseRef = useRef<SubmitPhase>('idle')
  const [toast, setToast] = useState<{ message: string; variant: 'success' | 'error' } | null>(null)
  const [phase, setPhase] = useState<SubmitPhase>('idle')
  const [activeStep, setActiveStep] = useState<SubmitStep | null>(null)
  const [completedFields, setCompletedFields] = useState<Set<FieldKey>>(() => new Set())

  const schema = useMemo(
    () =>
      z.object({
        name: z.string().min(2, t('contact.validation.nameMin')),
        email: z.string().email(t('contact.validation.email')),
        phone: z.string().min(1, t('contact.validation.phoneRequired')),
        message: z.string().min(10, t('contact.validation.messageMin')),
        propertySlug: z.string().optional(),
      }),
    [t],
  )

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    getValues,
    trigger,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      message: '',
      propertySlug: searchParams.get('propiedad') ?? '',
    },
  })

  useEffect(() => {
    phaseRef.current = phase
  }, [phase])

  useEffect(() => {
    const slug = searchParams.get('propiedad')
    if (slug) setValue('propertySlug', slug)
  }, [searchParams, setValue])

  const isBusy = phase !== 'idle'

  const runSubmitFlow = async (data: FormValues) => {
    setPhase('progress')
    setCompletedFields(new Set())
    setActiveStep('validating')
    setToast(null)

    try {
      for (const field of FIELD_ORDER) {
        await delay(280)
        setCompletedFields((prev) => new Set([...prev, field]))
      }

      await delay(220)
      setActiveStep('sending')
      await delay(650)
      setActiveStep('confirming')
      await delay(550)
      await delay(400)

      setPhase('success')
      reset({
        name: '',
        email: '',
        phone: '',
        message: '',
        propertySlug: data.propertySlug ?? '',
      })
    } catch {
      setPhase('idle')
      setActiveStep(null)
      setCompletedFields(new Set())
      setToast({ message: t('contact.error'), variant: 'error' })
    }
  }

  const onSubmit = handleSubmit(runSubmitFlow)

  const applyJuliaFill = useCallback(
    (fields: JuliaContactFields, demo = false) => {
      const current = getValues()
      const next: FormValues = {
        name: fields.name?.trim() || current.name || '',
        email: fields.email?.trim() || current.email || '',
        phone: fields.phone?.trim() || current.phone || '',
        message: fields.message?.trim() || current.message || '',
        propertySlug: fields.propertySlug?.trim() || current.propertySlug || '',
      }

      // reset escribe todos los inputs de una; setValue a veces no refresca el DOM a tiempo.
      reset(next, { keepDefaultValues: true })
      void trigger(['name', 'email', 'phone', 'message', 'propertySlug'])

      const filled = (['name', 'email', 'phone', 'message', 'propertySlug'] as const).filter(
        (key) => Boolean(fields[key]?.trim()),
      )

      if (filled.length > 0) {
        setCompletedFields((prev) => new Set([...prev, ...filled]))
        setToast({
          message: demo
            ? t('hero.voice.realtime.tourDemoFill')
            : Boolean(fields.name || fields.email || fields.phone)
              ? t('hero.voice.realtime.contactFilledReview')
              : t('hero.voice.realtime.contactOpening'),
          variant: 'success',
        })
      }

      acknowledgeContactFill()
    },
    [getValues, reset, t, trigger],
  )

  const applyJuliaSubmit = useCallback(
    async (demo = false) => {
      if (phaseRef.current !== 'idle') {
        acknowledgeContactSubmit({
          ok: false,
          submitted: false,
          error: 'busy',
          missing: ['name', 'email', 'phone', 'message'],
        })
        return
      }

      const values = getValues()
      const valid = await trigger()

      const missing = (['name', 'email', 'phone', 'message'] as const).filter((key) => {
        const raw = (values[key] ?? '').trim()
        if (!raw) return true
        if (key === 'name' && raw.length < 2) return true
        if (key === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw)) return true
        if (key === 'message' && raw.length < 10) return true
        return false
      })

      if (!valid || missing.length > 0) {
        setToast({
          message: demo
            ? t('hero.voice.realtime.tourDemoIncomplete')
            : t('hero.voice.realtime.contactIncomplete'),
          variant: 'error',
        })
        acknowledgeContactSubmit({
          ok: false,
          submitted: false,
          missing,
          values: {
            name: values.name,
            email: values.email,
            phone: values.phone,
            message: values.message,
            propertySlug: values.propertySlug,
          },
        })
        return
      }

      if (demo) {
        setToast({ message: t('hero.voice.realtime.tourDemoSubmit'), variant: 'success' })
      }
      formRef.current?.requestSubmit()
      acknowledgeContactSubmit({
        ok: true,
        submitted: true,
        values: {
          name: values.name,
          email: values.email,
          phone: values.phone,
          message: values.message,
          propertySlug: values.propertySlug,
        },
      })
    },
    [getValues, t, trigger],
  )

  const applyJuliaFillRef = useRef(applyJuliaFill)
  const applyJuliaSubmitRef = useRef(applyJuliaSubmit)
  applyJuliaFillRef.current = applyJuliaFill
  applyJuliaSubmitRef.current = applyJuliaSubmit

  useEffect(() => {
    return subscribeContactForm({
      onFill: (event) => applyJuliaFillRef.current(event.fields, Boolean(event.demo)),
      onSubmit: (event) => {
        void applyJuliaSubmitRef.current(Boolean(event.demo))
      },
    })
  }, [])

  const handleSuccessClose = () => {
    setPhase('idle')
    setActiveStep(null)
    setCompletedFields(new Set())
  }

  const fieldComplete = (key: FieldKey) => completedFields.has(key)

  return (
    <>
      <Helmet>
        <title>{t('contact.metaTitle', { brand: brand.name })}</title>
        <meta name="description" content={t('contact.metaDescription')} />
      </Helmet>
      <div className="bg-cream pb-20 pt-4 md:pt-8">
        <div className="mx-auto max-w-7xl space-y-6 px-4 sm:space-y-8 md:space-y-10 md:px-8 lg:grid lg:grid-cols-[0.92fr_1.08fr] lg:items-start lg:gap-10 lg:space-y-0">
          <header className={clsx(cardClass, 'space-y-4 p-4 sm:space-y-5 sm:p-6 lg:sticky lg:top-16')}>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">{t('contact.badge')}</p>
              <h1 className="mt-2 font-display text-2xl leading-tight text-carbon sm:text-3xl md:text-4xl lg:text-[2.35rem]">
                {t('contact.title')}
              </h1>
            </div>
            <p className="text-sm leading-relaxed text-muted sm:text-base">{t('contact.intro')}</p>

            <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:hidden">
              <a
                href={phoneTel}
                className="flex min-h-11 items-center justify-center rounded-xl border border-gold/25 bg-gold/10 px-3 text-center text-sm font-semibold text-carbon transition hover:bg-gold/20"
              >
                {t('contact.quickCall')}
              </a>
              <a
                href={`mailto:${brand.email}`}
                className="flex min-h-11 items-center justify-center rounded-xl border border-edge-strong bg-cream px-3 text-center text-sm font-semibold text-carbon transition hover:border-gold/40"
              >
                {t('contact.quickEmail')}
              </a>
            </div>

            <div className="rounded-2xl border border-edge bg-cream/80 p-4 sm:p-5">
              <p className="text-sm font-semibold text-carbon">{t('contact.office')}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted">{brand.address}</p>
              <p className="mt-1.5 text-sm text-muted">{t('brand.hours')}</p>
              <p className="mt-3 text-sm">
                <a
                  className="font-semibold text-gold underline-offset-4 hover:underline"
                  href={`mailto:${brand.email}`}
                >
                  {brand.email}
                </a>
              </p>
              <p className="mt-1 hidden text-sm text-muted lg:block">
                <a className="hover:text-carbon" href={phoneTel}>
                  {brand.phoneDisplay}
                </a>
              </p>
            </div>
          </header>

          <form
            ref={formRef}
            onSubmit={onSubmit}
            className={clsx(
              cardClass,
              'relative min-h-[min(72vh,560px)] p-4 sm:min-h-[480px] sm:p-6 md:p-8',
              isBusy && 'overflow-hidden',
            )}
            noValidate
            aria-busy={isBusy}
          >
            <div
              className={clsx(
                'space-y-4 transition-opacity duration-500 sm:space-y-5',
                isBusy && phase === 'progress' && 'pointer-events-none opacity-40',
                phase === 'success' && 'pointer-events-none opacity-0',
              )}
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-4 md:gap-5">
                <FormFieldShell complete={fieldComplete('name')}>
                  <Input
                    label={t('contact.name')}
                    autoComplete="name"
                    error={errors.name?.message}
                    className={fieldClass}
                    {...register('name')}
                  />
                </FormFieldShell>

                <FormFieldShell complete={fieldComplete('email')}>
                  <Input
                    label={t('contact.email')}
                    type="email"
                    autoComplete="email"
                    inputMode="email"
                    error={errors.email?.message}
                    className={fieldClass}
                    {...register('email')}
                  />
                </FormFieldShell>
              </div>

              <FormFieldShell complete={fieldComplete('phone')}>
                <Input
                  label={t('contact.phone')}
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  placeholder={t('contact.phonePlaceholder')}
                  error={errors.phone?.message}
                  className={fieldClass}
                  {...register('phone')}
                />
              </FormFieldShell>

              <FormFieldShell complete={fieldComplete('propertySlug')}>
                <label className={labelClass}>
                  {t('contact.property')}
                  <select className={fieldClass} {...register('propertySlug')}>
                    <option value="">{t('contact.generalInquiry')}</option>
                    {properties.map((p) => (
                      <option key={p.id} value={p.slug}>
                        {getPropertyTitle(p, i18n.language)} — {p.zone}
                      </option>
                    ))}
                  </select>
                </label>
              </FormFieldShell>

              <FormFieldShell complete={fieldComplete('message')}>
                <Textarea
                  label={t('contact.message')}
                  rows={5}
                  error={errors.message?.message}
                  className={clsx(fieldClass, 'min-h-28 resize-y py-3 sm:min-h-32')}
                  {...register('message')}
                />
              </FormFieldShell>

              <div className="sticky bottom-0 z-[1] -mx-4 border-t border-edge bg-surface/95 px-4 py-3 backdrop-blur-md supports-[padding:max(0px)]:pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:px-0 sm:py-0 sm:backdrop-blur-none">
                <Button type="submit" className="w-full justify-center py-3 text-base" disabled={isBusy}>
                  {isBusy ? t('contact.submitting') : t('contact.submit')}
                </Button>
              </div>
            </div>

            {phase === 'progress' ? <ContactSubmitProgress activeStep={activeStep} /> : null}
            {phase === 'success' ? <ContactSuccessOverlay onClose={handleSuccessClose} /> : null}
          </form>
        </div>
      </div>

      {toast ? (
        <Toast message={toast.message} variant={toast.variant} onClose={() => setToast(null)} />
      ) : null}
    </>
  )
}
