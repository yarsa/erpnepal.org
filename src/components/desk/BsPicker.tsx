import { IconChevronLeft, IconChevronRight, IconSelector } from '@tabler/icons-react'
import { cn } from '../../lib/cn'
import { ashwin } from './data'

// Ashwin 2083 has 31 days and starts on a Thursday, so the grid opens with four empty cells.
const WEEK = ['आइत', 'सोम', 'मंगल', 'बुध', 'बिहि', 'शुक्र', 'शनि']
const BLANK = ['sun', 'mon', 'tue', 'wed']
const DAYS = Array.from({ length: 31 }, (_, i) => i + 1)
const nepali = (n: number) => String(n).replace(/\d/g, (d) => '०१२३४५६७८९'[+d])

export default function BsPicker({ day, onPick }: { day: number; onPick: (day: number) => void }) {
  return (
    <div className="absolute top-14 left-0 z-10 w-72 max-w-full rounded-[10px] bg-surface shadow-lg" lang="ne">
      <div className="flex h-9 items-center justify-between px-3 text-sm" aria-hidden="true">
        <IconChevronLeft className="size-4" />
        <span className="flex items-center gap-1.5">
          <b className="font-semibold text-fg">२०८३</b>
          <span className="text-fg-4">| 2026</span>
          <IconSelector className="size-3.5" />
        </span>
        <IconChevronRight className="size-4" />
      </div>
      <div className="flex justify-between px-3 pb-2 font-medium text-[13px] text-fg">
        <span>आश्विन</span>
        <span>Sep/Oct</span>
      </div>
      <div className="grid grid-cols-7 border-line border-t text-center">
        {WEEK.map((name, i) => (
          <span key={name} className={cn('grid h-7 place-items-center text-xs', i === 6 ? 'text-red-600' : 'text-fg-2')}>
            {name}
          </span>
        ))}
        {BLANK.map((name) => (
          <span key={name} className="border-line border-t not-first:border-l" />
        ))}
        {DAYS.map((d) => (
          <button
            key={d}
            type="button"
            aria-label={`${d} Ashwin 2083`}
            aria-pressed={d === day}
            onClick={() => onPick(d)}
            className={cn(
              'relative h-10 border-line border-t border-l pt-3 pr-1.5 text-fg text-sm hover:bg-muted',
              (d + 3) % 7 === 0 && 'border-l-0',
              (d + 3) % 7 === 6 && 'text-red-600',
              d === day && 'bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300',
            )}
          >
            <span className="absolute top-0.5 right-1 text-[11px] opacity-70">{Number(ashwin(d).ad.slice(8))}</span>
            {nepali(d)}
          </button>
        ))}
      </div>
      <button type="button" className="h-9 w-full border-line border-t text-sm hover:bg-subtle" onClick={() => onPick(20)}>
        आज
      </button>
    </div>
  )
}
