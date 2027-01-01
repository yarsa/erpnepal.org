import { Tabs } from '@base-ui/react/tabs'
import { Toggle } from '@base-ui/react/toggle'
import { ToggleGroup } from '@base-ui/react/toggle-group'
import { IconArrowRight } from '@tabler/icons-react'
import { type PointerEvent, useEffect, useRef, useState } from 'react'
import { type Calendar, useCalendar } from '../lib/calendar'
import { useFeatureTab } from '../lib/featureTab'
import { useStrings } from '../lib/i18n'
import { ContentIcon } from '../lib/icons'
import { Donut, grays } from './Donut'
import { InvoiceCard } from './InvoiceCard'
import { RecordCard, type Records } from './RecordCard'
import { SlipCard } from './SlipCard'
import { Badge } from './ui/badge'
import { LinkButton } from './ui/button'
import { CheckDot } from './ui/check'

export const chip =
  'inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-full border border-fg/40 border-dashed bg-surface px-3 font-semibold text-fg-2 text-sm transition-colors hover:border-fg/70 hover:text-fg focus-visible:border-fg focus-visible:border-solid focus-visible:text-fg data-active:border-inverse data-active:border-solid data-active:bg-inverse data-active:text-on-inverse'

const segment =
  'min-w-16 rounded-md px-4 py-1.5 text-center text-sm text-fg-3 transition-colors hover:text-fg data-pressed:bg-surface data-pressed:font-medium data-pressed:text-fg data-pressed:shadow-sm'

function DemoPanel({ value }: { value: string }) {
  const { t } = useStrings()
  const { calendar } = useCalendar()
  const d = t.dates
  const cards: Record<string, Records> = t.demo.cards
  if (cards[value]) return <RecordCard records={cards[value]} />
  switch (value) {
    case 'billing':
      return <InvoiceCard />
    case 'payroll':
      return (
        <>
          <SlipCard />
          <div className="border-line border-t px-6 pt-5 pb-6">
            <p className="text-fg-4 text-sm">{t.demo.slip.chart.title}</p>
            <Donut
              className="mt-4"
              center={t.demo.slip.chart.center}
              slices={t.demo.slip.chart.slices.map((s, i) => ({ ...s, color: grays[i] }))}
            />
          </div>
        </>
      )
    case 'hr':
      return (
        <div className="p-6">
          <p className="text-fg-4 text-sm">{t.demo.leave.heading}</p>
          <p className="mt-1 font-medium text-fg text-lg">
            {t.demo.leave.fiscalYear} {d.fiscalStart[calendar]}
          </p>
          <div className="mt-5 overflow-hidden rounded-lg border border-line">
            <table className="w-full text-sm">
              <thead className="border-line border-b bg-subtle">
                <tr>
                  <th scope="col" className="px-3 py-2 text-left font-medium text-fg-4 text-xs">
                    {t.demo.columns.item}
                  </th>
                  <th scope="col" className="px-3 py-2 text-left font-medium text-fg-4 text-xs text-right">
                    {t.demo.columns.days}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {t.demo.leave.rows.map((row) => (
                  <tr key={row.label}>
                    <th scope="row" className="px-3 py-2.5 text-left font-normal text-fg-2">
                      {row.label}
                    </th>
                    <td className="px-3 py-2.5 text-right">
                      <Badge size="sm" className="tabular-nums">
                        {row.value}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )
    case 'accounting':
      return (
        <div className="p-6">
          <p className="text-fg-4 text-sm">{t.demo.vat.heading}</p>
          <p className="mt-1 font-medium text-fg text-lg">{t.demo.vat.period}</p>
          <div className="mt-5 overflow-hidden rounded-lg border border-line">
            <table className="w-full text-sm">
              <thead className="border-line border-b bg-subtle">
                <tr>
                  <th scope="col" className="px-3 py-2 text-left font-medium text-fg-4 text-xs">
                    {t.demo.columns.item}
                  </th>
                  <th scope="col" className="px-3 py-2 text-left font-medium text-fg-4 text-xs text-right">
                    {t.demo.columns.amount}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {t.demo.vat.rows.map((row) => (
                  <tr key={row.label}>
                    <th scope="row" className="px-3 py-2.5 text-left font-normal text-fg-2">
                      {row.label}
                    </th>
                    <td className="px-3 py-2.5 text-right text-fg tabular-nums">{row.amount}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="border-line border-t">
                <tr>
                  <th scope="row" className="px-3 py-2.5 text-left font-semibold text-fg">
                    {t.demo.vat.total.label}
                  </th>
                  <td className="px-3 py-2.5 text-right font-semibold text-fg tabular-nums">{t.demo.vat.total.amount}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )
    case 'cbms':
      return (
        <div className="p-6">
          <div className="flex items-center gap-2">
            <p className="text-fg-4 text-sm">{t.demo.cbms.heading}</p>
            <Badge size="sm" className="tabular-nums">
              {t.demo.cbms.rows.length}
            </Badge>
          </div>
          <div className="mt-4 overflow-hidden rounded-lg border border-line">
            <table className="w-full text-sm">
              <thead className="border-line border-b bg-subtle">
                <tr>
                  <th scope="col" className="px-3 py-2 text-left font-medium text-fg-4 text-xs">
                    {t.demo.columns.document}
                  </th>
                  <th scope="col" className="px-3 py-2 text-left font-medium text-fg-4 text-xs text-right">
                    {t.demo.columns.status}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {t.demo.cbms.rows.map((row) => (
                  <tr key={row.doc}>
                    <th scope="row" className="px-3 py-2.5 text-left font-normal">
                      <span className="block font-medium text-fg tabular-nums">{row.doc}</span>
                      <span className="block text-fg-4 text-xs">
                        {row.type} · {d.invoice[calendar]}
                      </span>
                    </th>
                    <td className="px-3 py-2.5 text-right">
                      <Badge size="sm" tone="green">
                        {row.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )
    default:
      return (
        <div className="p-6">
          <div className="flex items-center gap-2">
            <p className="text-fg-4 text-sm">{t.demo.audit.heading}</p>
            <Badge size="sm" className="tabular-nums">
              {t.demo.audit.rows.length}
            </Badge>
          </div>
          <div className="mt-4 overflow-hidden rounded-lg border border-line">
            <table className="w-full table-fixed text-sm">
              <thead className="border-line border-b bg-subtle">
                <tr>
                  <th scope="col" className="w-[55%] px-3 py-2 text-left font-medium text-fg-4 text-xs">
                    {t.demo.columns.document}
                  </th>
                  <th scope="col" className="px-3 py-2 text-left font-medium text-fg-4 text-xs text-right">
                    {t.demo.columns.action}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {t.demo.audit.rows.map((row) => (
                  <tr key={`${row.doc}-${row.action}`}>
                    <th scope="row" className="px-3 py-2.5 text-left font-normal">
                      <span className="block truncate font-medium text-fg tabular-nums">{row.doc}</span>
                      <span className="block truncate text-fg-4 text-xs">
                        {d.invoice[calendar]} · {row.user}
                      </span>
                    </th>
                    <td className="px-3 py-2.5 text-right">
                      {/* Green only for the CBMS sync, the one success state; the rest are neutral. */}
                      <Badge
                        size="sm"
                        tone={row.action === t.demo.invoice.status ? 'green' : 'gray'}
                        className="h-auto min-h-5 whitespace-normal py-0.5 text-right max-sm:rounded-md sm:whitespace-nowrap"
                      >
                        {row.action}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )
  }
}

const SWITCH_MS = 3000

/** Opens the next tab every few seconds while the section is in view and nobody is using it. */
function useAutoSwitch(tabs: string[], active: string, select: (tab: string) => void) {
  const ref = useRef<HTMLDivElement>(null)
  const [playing, setPlaying] = useState(false)
  const [inView, setInView] = useState(false)
  const [held, setHeld] = useState(false)
  useEffect(() => {
    // A link to one tab, or a wish for less motion, keeps the section still.
    setPlaying(!location.hash.startsWith('#feature-') && !matchMedia('(prefers-reduced-motion: reduce)').matches)
    if (!ref.current) return
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.4 })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])
  const next = tabs[(tabs.indexOf(active) + 1) % tabs.length]
  useEffect(() => {
    if (!playing || !inView || held) return
    const timer = window.setTimeout(() => select(next), SWITCH_MS)
    return () => window.clearTimeout(timer)
  }, [playing, inView, held, next, select])
  const hold = {
    onPointerEnter: (e: PointerEvent) => e.pointerType === 'mouse' && setHeld(true),
    onPointerLeave: () => setHeld(false),
    onFocus: () => setHeld(true),
    onBlur: () => setHeld(false),
  }
  return { ref, stop: () => setPlaying(false), hold }
}

export function FeatureExplorer() {
  const { t } = useStrings()
  const { calendar, setCalendar } = useCalendar()
  const f = t.features
  const { active, select } = useFeatureTab()
  const { ref, stop, hold } = useAutoSwitch(
    f.tabs.map((tab) => tab.value),
    active,
    select,
  )

  return (
    <section id="features" className="bg-subtle dark:bg-black" aria-labelledby="features-title">
      <div className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-24">
        <h2 id="features-title" className="heading text-3xl md:text-4xl">
          {f.title}
        </h2>

        <Tabs.Root
          ref={ref}
          value={active}
          onValueChange={(v) => {
            stop()
            select(String(v))
          }}
          className="mt-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Tabs.List aria-label={f.tabsLabel} className="flex flex-wrap gap-2">
              {f.tabs.map((tab) => (
                <Tabs.Tab key={tab.value} value={tab.value} className={chip}>
                  <ContentIcon name={tab.icon} className="size-4" />
                  {tab.label}
                </Tabs.Tab>
              ))}
            </Tabs.List>
            <div className="flex items-center gap-3">
              <span className="text-fg-3 text-sm" id="calendar-label">
                {f.dateLabel}
              </span>
              <ToggleGroup
                value={[calendar]}
                onValueChange={(v) => v[0] && setCalendar(v[0] as Calendar)}
                aria-labelledby="calendar-label"
                className="flex rounded-lg bg-muted p-0.5"
              >
                <Toggle value="bs" className={segment}>
                  {f.calendar.bs}
                </Toggle>
                <Toggle value="ad" className={segment}>
                  {f.calendar.ad}
                </Toggle>
              </ToggleGroup>
            </div>
          </div>

          {/* Every panel stays in the HTML (keepMounted), so search engines see all of them.
              They share one grid cell, so the page below never moves when the tab changes. */}
          <div className="mt-6 grid" {...hold}>
            {f.tabs.map((tab) => (
              <Tabs.Panel
                key={tab.value}
                value={tab.value}
                keepMounted
                className="feature-panel grid overflow-hidden rounded-2xl border border-line bg-surface shadow-sm lg:grid-cols-[1fr_1.1fr]"
              >
                {/* Anchor for #feature-<tab> links. */}
                <div id={`feature-${tab.value}`} className="flex flex-col p-6 md:p-8 lg:p-10">
                  <span className="grid size-10 place-items-center rounded-lg bg-muted text-fg" aria-hidden="true">
                    <ContentIcon name={tab.icon} className="size-5" />
                  </span>
                  <h3 className="heading mt-5 text-2xl md:text-3xl">{tab.label}</h3>
                  {tab.nepali && (
                    <p lang="ne" className="mt-1 text-fg-3">
                      {tab.nepali}
                    </p>
                  )}
                  <ul className="mt-6 space-y-3.5">
                    {tab.points.map((point) => (
                      <li key={point} className="flex gap-3 text-fg-2 text-lg">
                        <CheckDot className="mt-1 size-5 text-fg" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-8 lg:mt-auto lg:pt-8">
                    <LinkButton href={tab.link} size="lg">
                      {f.docsLabel}
                      <IconArrowRight className="size-4" aria-hidden="true" />
                    </LinkButton>
                  </div>
                </div>

                {/* Demo cards: illustrative records with demo data only. */}
                <div className="border-line border-t bg-subtle p-4 md:p-6 lg:border-t-0 lg:border-l">
                  <figure className="relative max-h-[27rem] overflow-y-auto rounded-2xl border border-line bg-surface">
                    <Badge size="sm" className="absolute top-4 right-4">
                      {t.demo.tag}
                    </Badge>
                    <DemoPanel value={tab.value} />
                  </figure>
                </div>
              </Tabs.Panel>
            ))}
          </div>
        </Tabs.Root>
      </div>
    </section>
  )
}
