import { useEffect, useState } from 'react'

type UseTypewriterOptions = {
  speed?: number
  delay?: number
  enabled?: boolean
}

export function useTypewriter(text: string, options: UseTypewriterOptions = {}) {
  const { speed = 48, delay = 350, enabled = true } = options
  const [count, setCount] = useState(enabled ? 0 : text.length)
  const [done, setDone] = useState(!enabled)

  useEffect(() => {
    if (!enabled) {
      setCount(text.length)
      setDone(true)
      return
    }

    setCount(0)
    setDone(false)

    let intervalId = 0
    const delayId = window.setTimeout(() => {
      let i = 0
      intervalId = window.setInterval(() => {
        i += 1
        setCount(i)
        if (i >= text.length) {
          window.clearInterval(intervalId)
          setDone(true)
        }
      }, speed)
    }, delay)

    return () => {
      window.clearTimeout(delayId)
      window.clearInterval(intervalId)
    }
  }, [text, speed, delay, enabled])

  return { count, done }
}
