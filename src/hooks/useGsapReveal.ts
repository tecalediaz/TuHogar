import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLayoutEffect, useRef } from 'react'
import { useReducedMotion } from './useReducedMotion'

gsap.registerPlugin(ScrollTrigger)

type RevealOptions = {
  y?: number
  duration?: number
  stagger?: number
  delay?: number
  start?: string
  childSelector?: string
}

export function useGsapReveal<T extends HTMLElement>(options: RevealOptions = {}) {
  const ref = useRef<T | null>(null)
  const reduced = useReducedMotion()
  const {
    y = 48,
    duration = 0.85,
    stagger = 0.08,
    delay = 0,
    start = 'top 88%',
    childSelector = '[data-reveal]',
  } = options

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return

    const ctx = gsap.context(() => {
      const targets = el.querySelectorAll<HTMLElement>(childSelector)
      if (!targets.length) return

      if (reduced) {
        gsap.set(targets, { opacity: 1, y: 0 })
        return
      }

      gsap.set(targets, { opacity: 0, y })

      gsap.to(targets, {
        opacity: 1,
        y: 0,
        duration,
        ease: 'power3.out',
        stagger,
        delay,
        scrollTrigger: {
          trigger: el,
          start,
          once: true,
        },
      })
    }, el)

    return () => ctx.revert()
  }, [reduced, y, duration, stagger, delay, start, childSelector])

  return ref
}
