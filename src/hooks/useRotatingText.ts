import { useEffect, useState } from 'react'

type UseRotatingTextOptions = {
  interval?: number
  enabled?: boolean
}

export function useRotatingText(texts: readonly string[], options: UseRotatingTextOptions = {}) {
  const { interval = 3200, enabled = true } = options
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (!enabled || texts.length <= 1) return
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % texts.length)
    }, interval)
    return () => window.clearInterval(id)
  }, [texts, interval, enabled])

  return texts[index] ?? texts[0] ?? ''
}
