import {
  type Icon,
  IconBuildingBank,
  IconCheck,
  IconCreditCard,
  IconLayoutDashboard,
  IconPlugConnected,
  IconShieldCheck,
  IconShoppingBag,
  IconUsers,
} from '@tabler/icons-react'
import { type CSSProperties, type ReactNode, useState } from 'react'
import { cn } from '../../lib/cn'
import { Draw, Spark } from './AnalyticsChart'
import { BLUE, type Card, flagged, format, insight, layout, OVERVIEW, SECTIONS, viewOf } from './analytics'
import { useDesk } from './context'
import { DeskFrame } from './DeskFrame'
import { COMPANY } from './data'
import { CountUp, useGrow } from './grow'
import { box, control } from './ui'

const ICONS: Record<string, Icon> = {
  Overview: IconLayoutDashboard,
  Sales: IconCreditCard,
  'IRD CBMS': IconPlugConnected,
  Purchases: IconShoppingBag,
  'VAT and TDS': IconBuildingBank,
  Payroll: IconUsers,
  Compliance: IconShieldCheck,
}
const DOTS = { red: '#e03636', orange: '#e86c13', green: '#59ba8b' }
const good = 'text-emerald-700 dark:text-emerald-400'
const bad = 'text-red-700 dark:text-red-300'
const ALERTS = SECTIONS.flatMap((s) => s.cards.filter(flagged).map((card) => ({ card, section: s.title })))

function Change({ card }: { card: Card }) {
  if (!card.previous) return null
  const change = ((card.value - card.previous) / card.previous) * 100
  const tone = card.better && (change > 0 === (card.better === 'up') ? good : bad)
  return (
    <p className="mt-0.5 truncate text-fg-3 text-xs">
      <span className={cn('tabular-nums', tone)}>
        {change > 0 ? '▲' : '▼'} {format(Math.abs(change), 'percent')}
      </span>{' '}
      vs last year
    </p>
  )
}

function Kpi({ card, onClick }: { card: Card; onClick?: () => void }) {
  const Tag = onClick ? 'button' : 'div'
  const { ref, grow, seen } = useGrow<HTMLDivElement & HTMLButtonElement>()
  return (
    <Tag
      ref={ref}
      data-grow={grow}
      type={onClick && 'button'}
      onClick={onClick}
      className={cn(box, 'flex min-w-0 flex-col overflow-hidden text-left')}
    >
      <span className="block w-full p-3">
        <span className="flex items-center gap-1.5 text-[13px] text-fg-2">
          <span className="truncate">{card.label}</span>
          {card.tone && <span className="size-2 shrink-0 rounded-full" style={{ background: DOTS[card.tone] }} />}
        </span>
        <span className="mt-1 block truncate font-semibold text-fg text-lg tabular-nums">
          <CountUp value={card.value} seen={seen} format={(n) => format(n, card.format)} />
        </span>
        <Change card={card} />
        {card.format === 'percent' && (
          <span className="mt-2 block h-1 overflow-hidden rounded-full bg-muted">
            <span className="chart-right block h-full" style={{ width: `${card.value}%`, background: BLUE }} />
          </span>
        )}
      </span>
      <Spark values={card.trend} className="mt-auto" />
    </Tag>
  )
}

/** The app shows this only when something needs a look. */
function Important({ alerts, overview }: { alerts: typeof ALERTS; overview: boolean }) {
  const { demoOnly } = useDesk()
  if (!alerts.length) return null
  const columns = [
    { title: 'Urgent', hint: 'Fix now', color: DOTS.red, tone: bad, items: alerts.filter((a) => a.card.tone === 'red') },
    {
      title: 'Warning',
      hint: 'Check soon',
      color: DOTS.orange,
      tone: 'text-orange-700 dark:text-orange-300',
      items: alerts.filter((a) => a.card.tone === 'orange'),
    },
  ]
  return (
    <section>
      <p className="mb-2 font-semibold text-base text-fg">
        Important <span className="font-normal text-[13px] text-fg-3">{alerts.length}</span>
      </p>
      <div className="grid gap-3 @min-[640px]:grid-cols-2">
        {columns.map((col) => (
          <div key={col.title} className={cn(box, 'flex flex-col gap-2 p-2')}>
            <p className="flex items-center gap-1.5 px-1 text-[13px] text-fg-3">
              <span className="size-2 rounded-full" style={{ background: col.color }} />
              <span className={cn('font-semibold text-sm', col.tone)}>{col.title}</span>
              {col.items.length}
              <span className="ml-auto">{col.hint}</span>
            </p>
            {col.items.length > 0 && (
              <div className="grid gap-2 @min-[480px]:grid-cols-2">
                {col.items.map(({ card, section }) => {
                  const I = ICONS[section]
                  return (
                    <button
                      key={card.label}
                      type="button"
                      onClick={demoOnly}
                      className="min-w-0 rounded-lg bg-muted px-3 py-2 text-left text-[13px] transition-colors hover:bg-line-strong"
                    >
                      <span className="flex items-center gap-1.5 text-fg-2">
                        <I className="size-3.5 shrink-0" aria-hidden="true" />
                        <span className="truncate">{overview ? section : card.note}</span>
                      </span>
                      <span className="mt-1 block font-semibold text-fg text-lg tabular-nums">{format(card.value, card.format)}</span>
                      <span className="block truncate text-fg">{overview ? `${card.label} · ${card.note}` : card.label}</span>
                    </button>
                  )
                })}
              </div>
            )}
            {!col.items.length && (
              <p className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-muted py-6 text-[13px] text-fg-2">
                <IconCheck className="size-4" aria-hidden="true" /> All clear
              </p>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}

/** One chart. It draws when it comes into view. */
function Panel({ className, children }: { className?: string; children: ReactNode }) {
  const { ref, grow } = useGrow<HTMLElement>()
  return (
    <section ref={ref} data-grow={grow} className={className}>
      {children}
    </section>
  )
}

/** The Analytics page: an overview and six sections, as in the app. */
export default function DeskAnalytics() {
  const [open, setOpen] = useState('Overview')
  const section = SECTIONS.find((s) => s.title === open)
  const view = section ? viewOf(section) : null
  const alerts = section ? ALERTS.filter((a) => a.section === open) : ALERTS
  return (
    <DeskFrame module="Nepal Compliance" trail={['Analytics']} title={section ? open : 'Analytics'} actions={['Refresh']}>
      <div className="flex flex-wrap gap-1">
        {['Overview', ...SECTIONS.map((s) => s.title)].map((name) => {
          const I = ICONS[name]
          const number = ALERTS.filter((a) => name === 'Overview' || a.section === name).length
          return (
            <button
              key={name}
              type="button"
              aria-pressed={open === name}
              onClick={() => setOpen(name)}
              className={cn(
                'flex h-7 items-center gap-1.5 rounded-lg px-2 text-[13px] transition-colors hover:bg-muted',
                open === name ? 'bg-muted font-medium text-fg' : 'text-fg-2',
              )}
            >
              <I className="size-4" aria-hidden="true" />
              {name}
              {number > 0 && <span className="text-fg-3 text-xs tabular-nums">{number}</span>}
            </button>
          )
        })}
      </div>
      <div className="mt-3 flex flex-wrap gap-2 border-line border-b pb-3">
        {[COMPANY, '2083/84'].map((value) => (
          <span key={value} className={cn(control, 'flex h-7 w-36 items-center')}>
            {value}
          </span>
        ))}
      </div>
      <div key={open} className="mt-4 space-y-4">
        <div
          className="grid grid-cols-2 gap-3 @min-[640px]:grid-cols-(--cards)"
          style={{ '--cards': `repeat(${view?.top.length ?? 4}, minmax(0, 1fr))` } as CSSProperties}
        >
          {view
            ? view.top.map((card) => <Kpi key={card.label} card={card} />)
            : OVERVIEW.top.map(({ card, section: name }) => <Kpi key={card.label} card={card} onClick={() => setOpen(name)} />)}
        </div>
        <Important alerts={alerts} overview={!section} />
        <div className="grid gap-3 @min-[640px]:grid-cols-3">
          {layout(view?.widgets ?? OVERVIEW.widgets).map(({ widget, span }) => (
            <Panel
              key={widget.title}
              className={cn(box, 'min-w-0 p-4', span === 2 && '@min-[640px]:col-span-2', span === 3 && '@min-[640px]:col-span-3')}
            >
              <p className="truncate font-medium text-fg text-sm">{widget.title}</p>
              <p className="mt-0.5 mb-3 truncate text-[13px] text-fg-3">{insight(widget)}</p>
              <Draw widget={widget} />
            </Panel>
          ))}
        </div>
      </div>
    </DeskFrame>
  )
}
