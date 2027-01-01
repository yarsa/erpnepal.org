import { useEffect, useRef, useState } from 'react'

// The centre of the clock face on Ghantaghar, in the units of the valley drawing.
const X = 752
const Y = 426
const NEPAL_OFFSET = (5 * 60 + 45) * 60

/** Hands for the Ghantaghar clock, showing the time in Nepal. They lie over the drawing and share its frame. */
export function ValleyClock({ viewBox, className }: { viewBox: string; className: string }) {
  const ref = useRef<SVGSVGElement>(null)
  // Ten past ten until the page knows the time.
  const [seconds, setSeconds] = useState((10 * 60 + 10) * 60)
  useEffect(() => {
    if (!ref.current) return
    let timer = 0
    const tick = () => setSeconds((Math.floor(Date.now() / 1000) + NEPAL_OFFSET) % 86400)
    const observer = new IntersectionObserver(([entry]) => {
      window.clearInterval(timer)
      if (!entry.isIntersecting) return
      tick()
      timer = window.setInterval(tick, 1000)
    })
    observer.observe(ref.current)
    return () => {
      observer.disconnect()
      window.clearInterval(timer)
    }
  }, [])
  const hand = (degrees: number) => `rotate(${degrees % 360} ${X} ${Y})`
  return (
    <svg ref={ref} viewBox={viewBox} className={className} aria-hidden="true" fill="none" stroke="#171717" strokeLinecap="round">
      <path d={`M${X} ${Y + 1.2}V${Y - 5.2}`} strokeWidth="1.7" transform={hand(seconds / 120)} />
      <path d={`M${X} ${Y + 1.2}V${Y - 8}`} strokeWidth="1.1" transform={hand(seconds / 10)} />
      <path
        d={`M${X} ${Y + 2.4}V${Y - 8.8}`}
        stroke="#f97316"
        strokeWidth="0.8"
        transform={hand(seconds * 6)}
        className="motion-reduce:hidden"
      />
      <circle cx={X} cy={Y} r="1" fill="#171717" stroke="none" />
    </svg>
  )
}
