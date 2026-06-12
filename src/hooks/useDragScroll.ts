import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'

type DragState = {
  active: boolean
  startX: number
  scrollLeft: number
  moved: boolean
}

export function useDragScroll<T extends HTMLElement>(): {
  ref: RefObject<T | null>
  isDragging: boolean
  canScroll: boolean
  onMouseDown: (e: React.MouseEvent) => void
} {
  const ref = useRef<T | null>(null)
  const drag = useRef<DragState>({ active: false, startX: 0, scrollLeft: 0, moved: false })
  const [isDragging, setIsDragging] = useState(false)
  const [canScroll, setCanScroll] = useState(false)

  const updateCanScroll = useCallback(() => {
    const el = ref.current
    if (!el) return
    setCanScroll(el.scrollWidth > el.clientWidth + 1)
  }, [])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    updateCanScroll()
    const ro = new ResizeObserver(updateCanScroll)
    ro.observe(el)
    window.addEventListener('resize', updateCanScroll)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', updateCanScroll)
    }
  }, [updateCanScroll])

  const onMouseDown = useCallback(
    (e: React.MouseEvent) => {
      const el = ref.current
      if (!el || !canScroll || e.button !== 0) return
      drag.current = { active: true, startX: e.pageX, scrollLeft: el.scrollLeft, moved: false }
      setIsDragging(true)
    },
    [canScroll],
  )

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!drag.current.active) return
      const el = ref.current
      if (!el) return
      e.preventDefault()
      const dx = e.pageX - drag.current.startX
      if (Math.abs(dx) > 3) drag.current.moved = true
      el.scrollLeft = drag.current.scrollLeft - dx
    }

    const end = () => {
      if (!drag.current.active) return
      drag.current.active = false
      setIsDragging(false)
    }

    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', end)
    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', end)
    }
  }, [])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const blockClick = (e: MouseEvent) => {
      if (drag.current.moved) {
        e.preventDefault()
        e.stopPropagation()
        drag.current.moved = false
      }
    }
    el.addEventListener('click', blockClick, true)
    return () => el.removeEventListener('click', blockClick, true)
  }, [])

  return { ref, isDragging, canScroll, onMouseDown }
}
