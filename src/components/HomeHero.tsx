import { Toggle } from '@base-ui/react/toggle'
import { ToggleGroup } from '@base-ui/react/toggle-group'
import { IconArrowRight, IconCirclePlus, IconLayoutList, IconPlus, IconTable } from '@tabler/icons-react'
import { type RefObject, startTransition, useEffect, useRef, useState } from 'react'
import { useStrings } from '../lib/i18n'
import { ContentIcon } from '../lib/icons'
import type { View } from './desk/context'
import { DeskPanel } from './desk/DeskPanel'
import { loadTour } from './desk/DeskScreen'
import type { FeatureKey } from './desk/data'
import { LinkButton } from './ui/button'
import { CheckDot } from './ui/check'

const ORDER: FeatureKey[] = [
  'accounting',
  'analytics',
  'audit',
  'billing',
  'biometric',
  'cbms',
  'crm',
  'hr',
  'certification',
  'dates',
  'payroll',
  'stock',
]

const TOUR: FeatureKey[] = ['billing', 'payroll']
const TOUR_STEP = 3000

/** Walks the demo through a few apps, once per page load. Any use of the demo stops it. */
function useTour(demo: RefObject<HTMLElement | null>, open: (feature: FeatureKey) => void) {
  useEffect(() => {
    const el = demo.current
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timers: number[] = []
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        loadTour()
        TOUR.forEach((feature, i) => {
          timers.push(window.setTimeout(() => startTransition(() => open(feature)), TOUR_STEP * (i + 1)))
        })
      },
      { threshold: 0.2 },
    )
    observer.observe(el)
    const controller = new AbortController()
    const stop = () => {
      observer.disconnect()
      timers.forEach(window.clearTimeout)
      controller.abort()
    }
    for (const event of ['pointerdown', 'keydown', 'scroll'])
      el.addEventListener(event, stop, { capture: true, passive: true, signal: controller.signal })
    return () => {
      observer.disconnect()
      timers.forEach(window.clearTimeout)
      controller.abort()
    }
  }, [demo, open])
}

export function HomeHero() {
  const { t, ui } = useStrings()
  const all = [...t.features.tabs, ...t.demo.apps]
  const tabs = ORDER.flatMap((key) => all.filter((app) => app.value === key).map((app) => ({ ...app, value: key })))
  const [selected, setSelected] = useState<FeatureKey[]>(['analytics', 'billing', 'payroll'])
  const [view, setView] = useState<View>('document')
  const panel = useRef<HTMLDivElement>(null)

  const [shown, setShown] = useState<FeatureKey>('analytics')

  const demo = useRef<HTMLDivElement>(null)
  useTour(demo, setShown)

  function show(feature: FeatureKey, next: View = view) {
    setShown(feature)
    setView(next)
    panel.current?.scrollTo({ top: 0 })
  }
  /** Adding an app also opens it; removing one leaves the page on screen. */
  function toggle(feature: FeatureKey) {
    if (selected.includes(feature)) return setSelected(selected.filter((value) => value !== feature))
    setSelected([...selected, feature])
    show(feature)
  }
  const hero = t.hero as typeof t.hero & { titleTail?: string }
  const [before, after] = hero.eyebrow.split(hero.eyebrowStrong)
  return (
    <section className="-mt-16 bg-subtle pt-16 dark:bg-black" aria-labelledby="hero-title">
      <div className="mx-auto max-w-6xl px-5 pt-10 text-center md:px-8 md:pt-16">
        <div>
          <a
            href={hero.eyebrowHref}
            className="group mx-auto inline-flex max-w-full items-center gap-1 whitespace-nowrap rounded-full border border-line-strong bg-surface px-2.5 py-1 text-fg text-xs shadow-sm outline-sweep sm:gap-1.5 dark:text-white sm:px-3 sm:text-sm"
          >
            {/* One line on phones: 12 px text there; on very narrow screens it truncates. */}
            <span className="truncate">
              {before}
              {after !== undefined && <strong className="font-semibold">{hero.eyebrowStrong}</strong>}
              {after}
            </span>
            <IconArrowRight className="size-3 shrink-0 transition-transform sm:size-3.5 group-hover:translate-x-0.5" aria-hidden="true" />
          </a>
        </div>
        <h1
          id="hero-title"
          className="heading mx-auto mt-4 max-w-4xl font-bold text-[2.75rem] leading-[1.05] sm:text-6xl md:text-7xl dark:text-white"
        >
          {hero.title}
          {hero.titleTail && <span className="text-fg-4"> {hero.titleTail}</span>}
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-fg-3 text-xl dark:text-white">{hero.lead}</p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <LinkButton
            href={hero.primary.href}
            variant="solid"
            size="xl"
            className="dark:bg-orange-700 dark:font-semibold dark:text-white dark:hover:bg-orange-800 dark:hover:opacity-100"
          >
            {hero.primary.label}
            <IconArrowRight className="size-4" aria-hidden="true" />
          </LinkButton>
          <LinkButton
            href={hero.secondary.href}
            variant="outline"
            size="xl"
            className="dark:border-orange-700 dark:bg-transparent dark:font-semibold dark:text-white dark:hover:bg-orange-700/30"
          >
            {hero.secondary.label}
          </LinkButton>
        </div>
        <ul className="mt-4 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-fg-3 text-sm dark:text-white">
          {hero.assurance.map((item, i) => (
            <li key={item} className="flex items-center gap-2">
              {i > 0 && (
                <span className="text-line-strong" aria-hidden="true">
                  ·
                </span>
              )}
              {item}
            </li>
          ))}
        </ul>
      </div>

      <div className="mx-auto mt-12 max-w-6xl px-5 pb-14 md:px-8 md:pb-20">
        <div ref={demo} className="overflow-hidden rounded-2xl bg-surface text-left shadow-lg" data-nosnippet>
          <div className="flex h-11 items-center gap-3 border-line border-b px-4">
            <TrafficLights />
            <p className="min-w-0 flex-1 truncate text-fg-3 text-xs" aria-hidden="true">
              Nepal Compliance <span className="px-1 text-fg-4">/</span>
              <span className="text-fg-2">{tabs.find((tab) => tab.value === shown)?.label}</span>
            </p>
            <ToggleGroup
              value={[view]}
              onValueChange={(next) => next[0] && setView(next[0] as View)}
              aria-label={t.demo.views.label}
              className="flex shrink-0 rounded-lg bg-muted p-0.5"
            >
              {(
                [
                  ['document', IconLayoutList],
                  ['table', IconTable],
                ] as const
              ).map(([value, Icon]) => (
                <Toggle
                  key={value}
                  value={value}
                  className="flex h-7 items-center gap-1.5 rounded-md px-2.5 text-fg-3 text-xs transition-colors hover:text-fg data-pressed:bg-surface data-pressed:font-medium data-pressed:text-fg data-pressed:shadow-sm"
                >
                  <Icon className="size-3.5" aria-hidden="true" />
                  {t.demo.views[value]}
                </Toggle>
              ))}
            </ToggleGroup>
          </div>
          <div className="sm:flex">
            <div className="relative border-line border-b sm:w-60 sm:shrink-0 sm:border-r sm:border-b-0">
              <div className="flex items-center gap-2 overflow-x-auto p-3 [scrollbar-width:none] sm:absolute sm:inset-0 sm:flex-col sm:items-stretch sm:overflow-visible">
                <div className="contents sm:-m-1 sm:block sm:min-h-0 sm:overflow-y-auto sm:p-1">
                  {/* biome-ignore lint/a11y/useSemanticElements: a fieldset would bring form semantics to a list of apps. */}
                  <div role="group" aria-label={t.demo.previewLabel} className="flex gap-1.5 sm:flex-col sm:gap-0.5">
                    {tabs.map((tab) => {
                      const added = selected.includes(tab.value)
                      return (
                        <div
                          key={tab.value}
                          data-shown={tab.value === shown || undefined}
                          className="group/item flex h-9 shrink-0 items-center whitespace-nowrap rounded-full border border-line-strong font-medium text-fg-2 text-sm transition-colors hover:border-fg/40 hover:text-fg data-shown:border-transparent data-shown:bg-muted data-shown:text-fg sm:rounded-lg sm:border-transparent sm:hover:border-transparent sm:hover:bg-muted/60 sm:data-shown:bg-muted"
                        >
                          <button
                            type="button"
                            aria-current={tab.value === shown || undefined}
                            onClick={() => show(tab.value)}
                            className="flex h-full items-center gap-2 rounded-[inherit] pl-1.5 sm:flex-1 sm:gap-2.5"
                          >
                            <span className="grid size-6 shrink-0 place-items-center rounded-md bg-muted text-fg-3 transition-colors group-data-shown/item:bg-surface group-data-shown/item:text-fg group-data-shown/item:shadow-sm sm:size-7">
                              <ContentIcon name={tab.icon} className="size-4" />
                            </span>
                            <span className="group-data-shown/item:font-semibold">{tab.label}</span>
                          </button>
                          <button
                            type="button"
                            aria-pressed={added}
                            aria-label={ui.a11y.addApp.replace('{app}', tab.label)}
                            onClick={() => toggle(tab.value)}
                            className="grid h-full w-9 shrink-0 place-items-center rounded-[inherit] text-fg-3 transition-colors hover:text-fg"
                          >
                            {added ? (
                              <CheckDot className="size-[18px] text-fg" />
                            ) : (
                              <IconCirclePlus className="size-[18px]" stroke={2} aria-hidden="true" />
                            )}
                          </button>
                        </div>
                      )
                    })}
                  </div>
                  <a
                    href={t.demo.moreApps.href}
                    className="flex h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-line-strong border-dashed py-1 pr-3 pl-1.5 font-medium text-fg-3 text-sm transition-colors hover:border-fg/40 hover:text-fg sm:mt-0.5 sm:h-9 sm:gap-2.5 sm:rounded-lg sm:px-1.5"
                  >
                    <span className="grid size-6 shrink-0 place-items-center rounded-md border border-line-strong border-dashed sm:size-7">
                      <IconPlus className="size-4" aria-hidden="true" />
                    </span>
                    <span className="sm:flex-1">{t.demo.moreApps.label}</span>
                    <IconArrowRight className="size-4 shrink-0" aria-hidden="true" />
                  </a>
                </div>
                <LinkButton
                  href={hero.secondary.href}
                  variant="solid"
                  className="outline-sweep shrink-0 rounded-full font-semibold [--sweep-gap:2px] sm:mt-auto sm:rounded-lg sm:before:rounded-[calc(var(--radius-lg)+3px)]"
                >
                  <IconPlus className="size-4" aria-hidden="true" />
                  {t.demo.addFeatures}
                </LinkButton>
              </div>
            </div>
            <DeskPanel ref={panel} feature={shown} view={view} onShow={show} />
          </div>
        </div>
      </div>
    </section>
  )
}

const lights = [
  { color: 'bg-[#ff5f57] border-[#e0443e]', glyph: <path d="M2 2l4 4M6 2L2 6" /> },
  { color: 'bg-[#febc2e] border-[#dea123]', glyph: <path d="M1.5 4h5" /> },
  { color: 'bg-[#28c840] border-[#1aab29]', glyph: <path d="M4 1.5v5M1.5 4h5" /> },
]

function TrafficLights() {
  return (
    <div className="group/lights flex gap-2" aria-hidden="true">
      {lights.map((light) => (
        <span key={light.color} className={`grid size-3 place-items-center rounded-full border ${light.color}`}>
          <svg
            aria-hidden="true"
            viewBox="0 0 8 8"
            className="size-2 stroke-black/60 opacity-0 transition-opacity group-hover/lights:opacity-100"
            strokeWidth="1.2"
            fill="none"
          >
            {light.glyph}
          </svg>
        </span>
      ))}
    </div>
  )
}
