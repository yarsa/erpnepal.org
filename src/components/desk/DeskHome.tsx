import { IconArrowUpRight, IconChevronRight, IconCircleCheck } from '@tabler/icons-react'
import type { CSSProperties } from 'react'
import { cn } from '../../lib/cn'
import { useDesk } from './context'
import { DeskFrame } from './DeskFrame'
import { rs } from './data'
import { CountUp, useGrow } from './grow'
import { INVOICES, net, vatOf } from './records'
import { Btn, box, Pill } from './ui'

const INPUT_VAT = 19500
// Sales and purchases in thousands of rupees.
const MONTHS = [
  ['Shrawan', 500, 122],
  ['Bhadra', 603, 161],
  ['Ashwin', 679, 150],
] as const

/** The Nepal Compliance workspace, for the same month as the Sales Register. */
export default function DeskHome() {
  const { show } = useDesk()
  const top = useGrow<HTMLDivElement>()
  const chart = useGrow<HTMLDivElement>()
  const whole = (n: number) => rs(n, 0)
  const outputVat = INVOICES.reduce((sum, r) => sum + vatOf(r), 0)
  const cards = [
    { label: 'Sales', value: INVOICES.reduce((sum, r) => sum + net(r), 0), note: '▲ 12.6% vs Bhadra', line: '0,26 33,20 66,23 100,9' },
    { label: 'Output VAT', value: outputVat, note: '▲ 10.1% vs Bhadra', line: '0,25 33,21 66,22 100,12' },
    { label: 'Input VAT', value: INPUT_VAT, note: '▼ 6.8% vs Bhadra', line: '0,12 33,15 66,13 100,19' },
  ]
  const figures: [string, number][] = [
    ['Output VAT', outputVat],
    ['Input VAT', INPUT_VAT],
    ['To pay', outputVat - INPUT_VAT],
  ]
  return (
    <DeskFrame module="Nepal Compliance" title="Nepal Compliance">
      <div className={cn(box, 'space-y-3 p-4')}>
        <div ref={top.ref} data-grow={top.grow} className="grid gap-3 @min-[560px]:grid-cols-3">
          {cards.map((card) => (
            <div key={card.label} className={cn(box, 'overflow-hidden')}>
              <div className="px-3 pt-3">
                <p className="flex items-center gap-1.5 text-[13px] text-fg-2">
                  {card.label} <Pill>Ashwin</Pill>
                </p>
                <p className="mt-1 font-semibold text-fg text-lg tabular-nums">
                  <CountUp value={card.value} seen={top.seen} format={whole} />
                </p>
                <p className="text-fg-3 text-xs">{card.note}</p>
              </div>
              <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="chart-draw mt-1 h-10 w-full text-sky-500" aria-hidden="true">
                <polygon points={`0,40 ${card.line} 100,40`} fill="currentColor" opacity="0.12" />
                <polyline points={card.line} fill="none" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
              </svg>
            </div>
          ))}
        </div>
        <div className={cn(box, 'flex flex-wrap items-center gap-x-5 gap-y-3 p-3 text-[13px]')}>
          <div>
            <p className="font-semibold text-fg text-sm">Ashwin VAT return</p>
            <p className="mt-0.5 text-fg-3">File by Kartik 25</p>
          </div>
          {figures.map(([label, value]) => (
            <div key={label}>
              <p className="text-fg-3">{label}</p>
              <p className="mt-0.5 font-medium text-fg text-sm tabular-nums">
                <CountUp value={value} seen={top.seen} format={whole} />
              </p>
            </div>
          ))}
          <Btn label="VAT Return Report" after={IconArrowUpRight} className="@min-[640px]:ml-auto" />
        </div>
        <div className="grid gap-3 @min-[640px]:grid-cols-[minmax(0,1fr)_16rem]">
          <div ref={chart.ref} data-grow={chart.grow} className={cn(box, 'p-3 text-[13px] text-fg-3')}>
            <p className="font-semibold text-fg text-sm">Sales and Purchases by Month</p>
            <p className="mt-0.5">Sales ahead of Purchases in 3 of 3 months</p>
            <div className="mt-4 grid grid-cols-3 text-center text-xs">
              {MONTHS.map(([month, sales, purchases], i) => (
                <div key={month} style={{ '--n': i } as CSSProperties}>
                  <div className="flex h-36 items-end justify-center border-line border-b" aria-hidden="true">
                    <span className="chart-up w-8 bg-sky-500" style={{ height: `${sales / 7}%` }} />
                    <span className="chart-up w-8 bg-cyan-300" style={{ height: `${purchases / 7}%` }} />
                  </div>
                  <p className="mt-2">{month}</p>
                  <p className="sr-only">
                    Sales Rs {sales},000, purchases Rs {purchases},000
                  </p>
                </div>
              ))}
            </div>
            <p className="mt-3 flex gap-5 text-fg-2">
              <span className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-sm bg-sky-500" />
                Sales
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-sm bg-cyan-300" />
                Purchases
              </span>
            </p>
          </div>
          <div className={cn(box, 'p-3 text-[13px] text-fg-3')}>
            <div className="flex justify-between">
              <p className="font-semibold text-fg text-sm">Needs a Look</p>
              <button type="button" className="flex items-center gap-1 text-fg-2" onClick={() => show('cbms', 'table')}>
                All <IconChevronRight className="size-3.5" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-0.5">Nothing this month</p>
            <ul className="mt-5 space-y-2.5 text-fg">
              {[`All ${INVOICES.length} invoices reached IRD`, 'Every invoice has a buyer PAN'].map((line) => (
                <li key={line} className="flex items-center gap-2">
                  <IconCircleCheck className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  {line}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </DeskFrame>
  )
}
