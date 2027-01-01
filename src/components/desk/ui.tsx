import {
  type Icon,
  IconCheck,
  IconChevronLeft,
  IconChevronRight,
  IconDots,
  IconPencil,
  IconPrinter,
  IconRefresh,
  IconSelector,
  IconSettings,
} from '@tabler/icons-react'
import type { ReactNode } from 'react'
import type { Calendar } from '../../lib/calendar'
import { cn } from '../../lib/cn'
import { useDesk } from './context'
import type { Grid, PillTone } from './types'

// The app's own controls. They follow its look, not the site's buttons and badges.

export const box = 'rounded-[10px] border border-line bg-surface'
export const heading = 'font-semibold text-base text-fg'
export const control = 'rounded-lg bg-muted px-2.5 text-fg text-sm placeholder:text-fg-3'

export function Btn({
  label,
  icon: Before,
  after: After,
  solid,
  className,
  onClick,
}: {
  label: string
  icon?: Icon
  after?: Icon
  solid?: boolean
  className?: string
  onClick?: () => void
}) {
  const { demoOnly } = useDesk()
  return (
    <button
      type="button"
      onClick={onClick ?? demoOnly}
      className={cn(
        'inline-flex h-7 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 text-sm transition-colors',
        solid ? 'bg-inverse text-on-inverse hover:opacity-85' : 'bg-muted text-fg hover:bg-line-strong',
        className,
      )}
    >
      {Before && <Before className="size-3.5" aria-hidden="true" />}
      {label}
      {After && <After className="size-3.5" aria-hidden="true" />}
    </button>
  )
}

export function IconBtn({ label, icon: I, className, onClick }: { label: string; icon: Icon; className?: string; onClick?: () => void }) {
  const { demoOnly } = useDesk()
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick ?? demoOnly}
      className={cn(
        'inline-grid size-7 shrink-0 place-items-center rounded-lg bg-muted text-fg transition-colors hover:bg-line-strong',
        className,
      )}
    >
      <I className="size-4" aria-hidden="true" />
    </button>
  )
}

export const headIcons: Record<string, [Icon, string]> = {
  print: [IconPrinter, 'Print'],
  prev: [IconChevronLeft, 'Previous document'],
  next: [IconChevronRight, 'Next document'],
  more: [IconDots, 'Menu'],
  refresh: [IconRefresh, 'Refresh'],
}

const tones: Record<PillTone, string> = {
  gray: 'bg-muted text-fg-2',
  blue: 'bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300',
  green: 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
  red: 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300',
  orange: 'bg-orange-50 text-orange-700 dark:bg-orange-950 dark:text-orange-300',
  yellow: 'bg-yellow-50 text-yellow-800 dark:bg-yellow-950 dark:text-yellow-300',
}
export function Pill({ tone = 'gray', children }: { tone?: PillTone; children: ReactNode }) {
  return (
    <span className={cn('inline-flex h-5 shrink-0 items-center whitespace-nowrap rounded-full px-2 text-xs', tones[tone])}>{children}</span>
  )
}

/** A checkbox nobody can change, as on a submitted record. */
export function Tick({ on, className }: { on?: boolean; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn('grid size-3.5 shrink-0 place-items-center rounded border border-line-strong bg-muted', on && 'bg-fg-3', className)}
    >
      {on && <IconCheck className="size-2.5 text-on-inverse" stroke={3} />}
    </span>
  )
}

export function CalendarSwitch({ dark }: { dark?: boolean }) {
  const { calendar, setCalendar } = useDesk()
  const options: [Calendar, string][] = [
    ['bs', 'BS'],
    ['ad', 'AD'],
  ]
  return (
    <span className="flex shrink-0 rounded-full bg-surface p-0.5 font-semibold text-[11px] leading-none">
      {options.map(([value, label]) => (
        <button
          key={value}
          type="button"
          aria-pressed={calendar === value}
          onClick={() => setCalendar(value)}
          className={cn(
            'rounded-full px-2 py-1 text-fg-3',
            calendar === value && (dark ? 'bg-inverse text-on-inverse' : 'bg-line-strong text-fg'),
          )}
        >
          {label}
        </button>
      ))}
    </span>
  )
}

/** A child table, as it looks inside a form. */
export function DeskGrid({ grid }: { grid: Grid }) {
  const { demoOnly } = useDesk()
  const edge = 'w-7 min-w-7 border-line px-0 text-center'
  return (
    <div className="min-w-0">
      {grid.label && <p className="mb-1.5 text-[13px] text-fg-2">{grid.label}</p>}
      <div className="overflow-hidden rounded-lg border border-line">
        <table className="w-full text-[13px]">
          <thead className="bg-muted text-fg-3">
            <tr className="h-8">
              <th aria-label="Selected" className={edge}>
                <Tick className="mx-auto" />
              </th>
              {grid.cols.map((c) => (
                <th
                  key={c.label}
                  scope="col"
                  className={cn('whitespace-nowrap border-line border-l px-2 font-normal', c.right ? 'text-right' : 'text-left', c.from)}
                >
                  {c.label}
                  {c.reqd && <span className="text-red-500"> *</span>}
                </th>
              ))}
              <th aria-label="Columns" className={cn(edge, 'border-l')}>
                <IconSettings className="mx-auto size-3.5" aria-hidden="true" />
              </th>
            </tr>
          </thead>
          <tbody>
            {grid.rows.map((row) => (
              <tr key={row.join()} className="h-9 border-line border-t text-fg">
                <td className={edge}>
                  <Tick className="mx-auto" />
                </td>
                {grid.cols.map((c, i) => (
                  <td
                    key={c.label}
                    className={cn(
                      'border-line border-l px-2 py-1.5 leading-snug',
                      c.right && 'whitespace-nowrap text-right tabular-nums',
                      c.strong && 'font-semibold',
                      c.from,
                    )}
                  >
                    {row[i]}
                  </td>
                ))}
                <td className={cn(edge, 'border-l')}>
                  <button type="button" aria-label="Edit row" onClick={demoOnly} className="grid size-full place-items-center py-1.5">
                    <IconPencil className="size-3.5" aria-hidden="true" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {grid.download && (
        <div className="mt-2 flex justify-end">
          <Btn label="Download" />
        </div>
      )}
    </div>
  )
}

export const Selector = () => (
  <IconSelector className="pointer-events-none absolute top-1/2 right-2 size-3.5 -translate-y-1/2 text-fg-2" aria-hidden="true" />
)
