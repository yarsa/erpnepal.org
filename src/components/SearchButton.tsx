import { IconSearch } from '@tabler/icons-react'
import { lazy, Suspense, useEffect, useState } from 'react'
import { cn } from '../lib/cn'
import { useStrings } from '../lib/i18n'

// The trigger is all a page loads. Hover or focus prefetches the dialog; the
// first click, ⌘K / Ctrl+K, or "/" mounts it with the search index.
const loadSearch = () => import('./SearchDialog')
const SearchDialog = lazy(loadSearch)

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))

/** A round button in the corner of every page. It widens to show its name and shortcut. */
export function SearchButton() {
  const { ui } = useStrings()
  const [mounted, setMounted] = useState(false)
  const [open, setOpen] = useState(false)
  // Server HTML shows ⌘K; non-Apple devices switch to Ctrl K after hydration.
  const [apple, setApple] = useState(true)

  useEffect(() => {
    setApple(/Mac|iPhone|iPad/.test(navigator.userAgent))
    const onKey = (e: KeyboardEvent) => {
      const shortcut = e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)
      if (shortcut || (e.key === '/' && !isTyping(e.target))) {
        e.preventDefault()
        setMounted(true)
        setOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <search
      className={cn(
        'fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 transition-transform duration-300 sm:right-6 sm:bottom-6 print:hidden',
        // Moves up while the phone Install bar is showing.
        'max-sm:in-[body:has([data-install-bar])]:-translate-y-16',
      )}
    >
      <button
        type="button"
        aria-label={ui.search.label}
        aria-keyshortcuts="Meta+K Control+K /"
        onPointerEnter={loadSearch}
        onFocus={loadSearch}
        onClick={() => {
          setMounted(true)
          setOpen(true)
        }}
        className="group flex h-12 min-w-12 items-center rounded-full bg-inverse pl-3.5 text-on-inverse shadow-lg outline-offset-2 focus-visible:outline-2 focus-visible:outline-fg"
      >
        <IconSearch className="size-5 shrink-0" aria-hidden="true" />
        <span className="grid grid-cols-[0fr] transition-[grid-template-columns] duration-300 sm:group-focus-visible:grid-cols-[1fr] sm:group-hover:grid-cols-[1fr]">
          <span className="flex items-center gap-2 overflow-hidden whitespace-nowrap font-medium text-sm">
            <span className="pl-2.5">{ui.search.label}</span>
            <kbd className="rounded border border-on-inverse/30 px-1 font-sans text-xs leading-4">{apple ? '⌘K' : 'Ctrl K'}</kbd>
          </span>
        </span>
        <span className="w-3.5" />
      </button>
      {mounted && (
        <Suspense fallback={null}>
          <SearchDialog open={open} onOpenChange={setOpen} />
        </Suspense>
      )}
    </search>
  )
}
