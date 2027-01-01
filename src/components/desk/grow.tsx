import { useEffect, useRef, useState } from 'react'

const GROW_MS = 900

/** Turns `seen` on once, when the element scrolls into view inside the demo window. */
export function useGrow<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    if (!ref.current) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setSeen(true)
        observer.disconnect()
      },
      { threshold: 0.15 },
    )
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])
  return { ref, grow: seen ? 'run' : 'wait', seen }
}

/** Counts from zero to `value` once `seen` is on. */
function useCount(value: number, seen: boolean) {
  const [part, setPart] = useState(0)
  useEffect(() => {
    if (!seen) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return setPart(1)
    const start = performance.now()
    let frame = requestAnimationFrame(function tick(now) {
      const time = Math.min(Math.max((now - start) / GROW_MS, 0), 1)
      setPart(1 - (1 - time) ** 3)
      if (time < 1) frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [seen])
  return value * part
}

/** Counts up on screen; a screen reader gets the final figure. */
export function CountUp({ value, seen, format }: { value: number; seen: boolean; format: (value: number) => string }) {
  const shown = useCount(value, seen)
  return (
    <>
      <span aria-hidden="true">{format(shown)}</span>
      <span className="sr-only">{format(value)}</span>
    </>
  )
}
