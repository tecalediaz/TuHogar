import clsx from 'clsx'
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react'
import { createPortal } from 'react-dom'

export type SelectOption = {
  value: string
  label: string
}

type SearchableSelectProps = {
  label: string
  value: string
  onChange: (value: string) => void
  options: SelectOption[]
  placeholder: string
  searchPlaceholder?: string
  noResultsLabel?: string
  triggerClassName?: string
  searchable?: boolean
}

type PanelPosition = {
  top: number
  left: number
  width: number
}

export function SearchableSelect({
  label,
  value,
  onChange,
  options,
  placeholder,
  searchPlaceholder,
  noResultsLabel,
  triggerClassName,
  searchable = true,
}: SearchableSelectProps) {
  const labelId = useId()
  const listId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([])

  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [highlight, setHighlight] = useState(0)
  const [position, setPosition] = useState<PanelPosition>({ top: 0, left: 0, width: 0 })

  const allOptions = useMemo(
    () => [{ value: '', label: placeholder }, ...options],
    [options, placeholder],
  )

  const filteredOptions = useMemo(() => {
    if (!searchable) return allOptions
    const q = query.trim().toLowerCase()
    if (!q) return allOptions
    return allOptions.filter((option) => option.label.toLowerCase().includes(q))
  }, [allOptions, query, searchable])

  const selectedOption = options.find((option) => option.value === value)
  const triggerText = selectedOption?.label ?? label
  const isEmpty = !value

  const close = useCallback(() => {
    setOpen(false)
    setQuery('')
    setHighlight(0)
  }, [])

  const openPanel = useCallback(() => {
    setOpen(true)
    setQuery('')
    setHighlight(0)
  }, [])

  const selectValue = useCallback(
    (next: string) => {
      onChange(next)
      close()
      triggerRef.current?.focus()
    },
    [close, onChange],
  )

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current
    if (!trigger) return
    const rect = trigger.getBoundingClientRect()
    setPosition({
      top: rect.bottom + 8,
      left: rect.left,
      width: rect.width,
    })
  }, [])

  useEffect(() => {
    if (!open) return
    updatePosition()
    const onLayoutChange = () => updatePosition()
    window.addEventListener('scroll', onLayoutChange, true)
    window.addEventListener('resize', onLayoutChange)
    return () => {
      window.removeEventListener('scroll', onLayoutChange, true)
      window.removeEventListener('resize', onLayoutChange)
    }
  }, [open, updatePosition])

  useEffect(() => {
    if (!open) return
    const id = window.requestAnimationFrame(() => {
      if (searchable) searchRef.current?.focus()
      else optionRefs.current[highlight]?.focus()
    })
    return () => window.cancelAnimationFrame(id)
  }, [open, searchable, highlight])

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node
      if (rootRef.current?.contains(target) || panelRef.current?.contains(target)) return
      close()
    }
    document.addEventListener('mousedown', onPointerDown)
    return () => document.removeEventListener('mousedown', onPointerDown)
  }, [close, open])

  useEffect(() => {
    setHighlight(0)
  }, [query])

  useEffect(() => {
    optionRefs.current[highlight]?.scrollIntoView({ block: 'nearest' })
  }, [highlight, filteredOptions.length])

  const onTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      openPanel()
    }
  }

  const onListKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setHighlight((index) => Math.min(index + 1, filteredOptions.length - 1))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setHighlight((index) => Math.max(index - 1, 0))
    } else if (event.key === 'Enter') {
      event.preventDefault()
      const option = filteredOptions[highlight]
      if (option) selectValue(option.value)
    } else if (event.key === 'Escape') {
      event.preventDefault()
      close()
      triggerRef.current?.focus()
    }
  }

  const onSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onListKeyDown(event)
  }

  const panel =
    open &&
    createPortal(
      <div
        ref={panelRef}
        className="fixed z-[120] overflow-hidden rounded-2xl border border-edge bg-surface ring-1 ring-edge"
        style={{ top: position.top, left: position.left, width: position.width }}
        onKeyDown={searchable ? undefined : onListKeyDown}
      >
        {searchable ? (
          <div className="border-b border-edge p-2">
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={searchPlaceholder}
              aria-controls={listId}
              onKeyDown={onSearchKeyDown}
              className="min-h-10 w-full rounded-full border border-edge bg-cream px-3 py-2 text-sm text-carbon placeholder:text-muted/70 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/25"
            />
          </div>
        ) : null}
        <ul
          id={listId}
          role="listbox"
          aria-labelledby={labelId}
          className="max-h-52 overflow-y-auto p-1.5 [scrollbar-width:thin]"
        >
          {filteredOptions.length === 0 ? (
            <li className="px-3 py-2.5 text-sm text-muted">{noResultsLabel ?? label}</li>
          ) : (
            filteredOptions.map((option, index) => {
              const isSelected = option.value === value
              const isHighlighted = index === highlight
              return (
                <li key={option.value || '__empty'} role="presentation">
                  <button
                    ref={(node) => {
                      optionRefs.current[index] = node
                    }}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setHighlight(index)}
                    onClick={() => selectValue(option.value)}
                    onKeyDown={searchable ? undefined : onListKeyDown}
                    className={clsx(
                      'flex w-full rounded-xl px-3 py-2.5 text-left text-sm transition',
                      isSelected && 'bg-gold/15 font-semibold text-gold',
                      !isSelected && isHighlighted && 'bg-sand/80 text-carbon',
                      !isSelected && !isHighlighted && 'text-carbon hover:bg-sand/70',
                    )}
                  >
                    {option.label}
                  </button>
                </li>
              )
            })
          )}
        </ul>
      </div>,
      document.body,
    )

  return (
    <div ref={rootRef} className="min-w-0">
      <span id={labelId} className="sr-only">
        {label}
      </span>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby={labelId}
        onClick={() => (open ? close() : openPanel())}
        onKeyDown={onTriggerKeyDown}
        className={clsx(triggerClassName, 'text-left')}
      >
        <span className={clsx('block truncate', isEmpty && 'text-muted')}>{triggerText}</span>
      </button>
      {panel}
    </div>
  )
}
