import { zodResolver } from '@hookform/resolvers/zod'
import clsx from 'clsx'
import { type ReactNode, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Link, useSearchParams } from 'react-router-dom'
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
import { monthlyTotal, properties } from '../data/properties'
import { ClockIcon, MailIcon, PhoneIcon, PinIcon } from '../components/ui/icons'
import { formatPriceArs } from '../lib/format'
import { catalogNumber } from '../lib/zoneTiles'
import type { JuliaContactFields } from '../lib/juliaActions'
import {
  acknowledgeContactFill,
  acknowledgeContactSubmit,
  subscribeContactForm,
} from '../lib/juliaContactBridge'
import { getPropertyTitle } from '../lib/propertyLocale'

function delay(ms: number) {
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms)
  })
}

const fieldClass =
  'min-h-12 w-full min-w-0 border-2 border-ink-3 bg-ground px-4 py-2 text-base text-ink transition-colors placeholder:text-ink-3 hover:border-ink focus:border-ink focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca-ink'

const labelClass = 'flex min-w-0 flex-col gap-1.5 text-sm font-semibold text-ink'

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
    control,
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
            : fields.name || fields.email || fields.phone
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
  useLayoutEffect(() => {
    applyJuliaFillRef.current = applyJuliaFill
    applyJuliaSubmitRef.current = applyJuliaSubmit
  })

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

  const selectedSlug = useWatch({ control, name: 'propertySlug' })
  const selected = selectedSlug ? properties.find((p) => p.slug === selectedSlug) : undefined

  return (
    <>
      <Helmet>
        <title>{t('contact.metaTitle', { brand: brand.name })}</title>
        <meta name="description" content={t('contact.metaDescription')} />
      </Helmet>
      <div className="px-2 pb-20 pt-8 sm:px-3 md:pt-12">
        <div className="mx-auto grid max-w-[1680px] gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start">
          <header className="space-y-8 px-2 sm:px-5 lg:sticky lg:top-24">
            <div>
              <h1 className="display text-[clamp(2.4rem,4.8vw,4.4rem)]">{t('contact.title')}</h1>
              <p className="mt-5 max-w-[48ch] text-[1.05rem] leading-relaxed text-ink-2">{t('contact.intro')}</p>
            </div>

            {selected ? (
              <Link
                to={`/propiedades/${selected.slug}`}
                className="grid grid-cols-[6rem_1fr] items-center gap-4 border-[3px] border-joint bg-tile p-[3px] pr-4 hover:bg-ground"
              >
                <img src={selected.images[0]} alt="" className="aspect-[4/3] w-full object-cover" />
                <span className="min-w-0">
                  <span className="plate block text-[0.7rem] text-ink-3">
                    {t('contact.aboutProperty')} · N.º {catalogNumber(selected.ref)}
                  </span>
                  <span className="block truncate font-semibold">{getPropertyTitle(selected, i18n.language)}</span>
                  <span className="nums block text-sm text-ink-2">
                    {selected.zone} · {formatPriceArs(monthlyTotal(selected), i18n.language)} {t('contact.perMonthTotal')}
                  </span>
                </span>
              </Link>
            ) : null}

            <dl className="pano sm:grid-cols-2">
              <div className="bg-tile p-5">
                <dt className="plate flex items-center gap-2 text-[0.7rem] text-ink-3">
                  <PhoneIcon className="h-4 w-4" /> {t('contact.phoneLabel')}
                </dt>
                <dd className="nums mt-2 font-semibold">
                  <a href={phoneTel} className="hover:text-marca-ink">{brand.phoneDisplay}</a>
                </dd>
              </div>
              <div className="bg-tile p-5">
                <dt className="plate flex items-center gap-2 text-[0.7rem] text-ink-3">
                  <MailIcon className="h-4 w-4" /> {t('contact.emailLabel')}
                </dt>
                <dd className="mt-2 font-semibold">
                  <a href={`mailto:${brand.email}`} className="hover:text-marca-ink">{brand.email}</a>
                </dd>
              </div>
              <div className="bg-tile p-5">
                <dt className="plate flex items-center gap-2 text-[0.7rem] text-ink-3">
                  <PinIcon className="h-4 w-4" /> {t('contact.office')}
                </dt>
                <dd className="mt-2 font-semibold">{brand.address}</dd>
              </div>
              <div className="bg-tile p-5">
                <dt className="plate flex items-center gap-2 text-[0.7rem] text-ink-3">
                  <ClockIcon className="h-4 w-4" /> {t('contact.hoursLabel')}
                </dt>
                <dd className="mt-2 font-semibold">{t('brand.hours')}</dd>
              </div>
            </dl>
            <p className="flex items-start gap-3 text-sm leading-relaxed text-ink-3">
              <span className="mt-1 block h-2 w-2 shrink-0 bg-salvia" aria-hidden />
              {t('contact.responseTime')}
            </p>
          </header>

          <form
            ref={formRef}
            onSubmit={onSubmit}
            className={clsx('relative border-[3px] border-joint bg-tile p-5 sm:p-8 md:p-10', isBusy && 'overflow-hidden')}
            noValidate
            aria-busy={isBusy}
            aria-labelledby="contact-form-title"
          >
            <h2 id="contact-form-title" className="text-2xl font-bold [font-stretch:110%]">
              {t('contact.formTitle')}
            </h2>
            <div
              className={clsx(
                'mt-6 space-y-5 transition-opacity duration-500',
                isBusy && phase === 'progress' && 'pointer-events-none opacity-40',
                phase === 'success' && 'pointer-events-none opacity-0',
              )}
            >
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <FormFieldShell complete={fieldComplete('name')}>
                  <Input label={t('contact.name')} autoComplete="name" error={errors.name?.message} className={fieldClass} {...register('name')} />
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

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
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
                          N.º {catalogNumber(p.ref)} · {getPropertyTitle(p, i18n.language)} — {p.zone}
                        </option>
                      ))}
                    </select>
                  </label>
                </FormFieldShell>
              </div>

              <FormFieldShell complete={fieldComplete('message')}>
                <Textarea
                  label={t('contact.message')}
                  rows={5}
                  placeholder={t('contact.messagePlaceholder')}
                  error={errors.message?.message}
                  className={clsx(fieldClass, 'min-h-32 resize-y py-3')}
                  {...register('message')}
                />
              </FormFieldShell>

              <div className="flex flex-col gap-4 pt-2 sm:flex-row sm:items-center sm:justify-between">
                <p className="max-w-[44ch] text-sm text-ink-3">{t('contact.privacy')}</p>
                <Button type="submit" className="min-h-13 w-full px-8 text-base sm:w-auto" disabled={isBusy}>
                  {isBusy ? t('contact.submitting') : t('contact.submit')}
                </Button>
              </div>
            </div>

            {phase === 'progress' ? <ContactSubmitProgress activeStep={activeStep} /> : null}
            {phase === 'success' ? <ContactSuccessOverlay onClose={handleSuccessClose} /> : null}
          </form>
        </div>
      </div>

      {toast ? <Toast message={toast.message} variant={toast.variant} onClose={() => setToast(null)} /> : null}
    </>
  )
}
