import { IconChevronDown } from '@tabler/icons-react'
import { type ReactNode, useEffect, useId, useRef, useState } from 'react'
import { cn } from '../lib/cn'

export const menuTile =
  'group flex gap-3 rounded-xl p-3 transition-colors hover:bg-subtle focus-visible:bg-subtle focus-visible:outline-none aria-[current=page]:bg-subtle'
export const menuIcon =
  'grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-fg-2 transition-colors group-hover:bg-inverse group-hover:text-on-inverse'

// Closes the menu that is open, so two panels never overlap while the pointer moves between them.
let closeOpen: (() => void) | undefined

/** A disclosure menu kept free of positioning libraries so the header stays small. */
export function NavMenu({
  label,
  className,
  load,
  children,
}: {
  label: string
  className: string
  /** Fetches a panel that loads on demand. Without it, the panel is in the page from the start. */
  load?: () => void
  children: ReactNode
}) {
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(!load)
  const root = useRef<HTMLDivElement>(null)
  const timer = useRef<number>(undefined)
  const id = useId()

  useEffect(() => {
    const el = root.current
    if (!el) return
    const close = () => setOpen(false)
    const show = () => {
      window.clearTimeout(timer.current)
      if (closeOpen !== close) closeOpen?.()
      closeOpen = close
      setMounted(true)
      setOpen(true)
    }
    const hide = () => {
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setOpen(false), 150)
    }
    const enter = (e: PointerEvent) => e.pointerType === 'mouse' && show()
    const leave = (e: PointerEvent) => e.pointerType === 'mouse' && hide()
    const out = (e: FocusEvent) => {
      if (!el.contains(e.relatedTarget as Node)) setOpen(false)
    }
    el.addEventListener('pointerenter', enter)
    el.addEventListener('pointerleave', leave)
    el.addEventListener('focusout', out)
    return () => {
      el.removeEventListener('pointerenter', enter)
      el.removeEventListener('pointerleave', leave)
      el.removeEventListener('focusout', out)
    }
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        root.current?.querySelector('button')?.focus()
      }
    }
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onDown)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onDown)
    }
  }, [open])

  return (
    <div ref={root} className="relative flex">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onFocus={load}
        onClick={() => {
          setMounted(true)
          setOpen(!open)
        }}
        className={cn(className, 'gap-1', open && 'text-fg')}
      >
        {label}
        <IconChevronDown className={cn('size-3.5 transition-transform duration-200', open && 'rotate-180')} aria-hidden="true" />
      </button>
      {mounted && (
        <div id={id} hidden={!open} className="-left-4 absolute top-full z-40 pt-4">
          <div className="panel-in rounded-2xl border border-line bg-surface shadow-lg">{children}</div>
        </div>
      )}
    </div>
  )
}
