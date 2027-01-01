import { IconCalendarMonth, IconFilter2, IconHeart, IconMessageCircle, IconSortDescending } from '@tabler/icons-react'
import { useState } from 'react'
import { cn } from '../../lib/cn'
import { useDesk } from './context'
import { DeskFrame } from './DeskFrame'
import { type FeatureKey, num } from './data'
import { indexOf } from './records'
import { tableOf } from './tables'
import { type Col, type Table, toneOf } from './types'
import { Btn, box, CalendarSwitch, control, Pill, Selector } from './ui'

/** The comparisons a report's column filters take: >5, <10, =324 and 5:10. Anything else is a text search. */
function matches(cell: string, wanted: string) {
  const n = Number(cell.replace(/,/g, ''))
  const range = wanted.match(/^\s*([\d.]+)\s*:\s*([\d.]+)\s*$/)
  if (range) return n >= Number(range[1]) && n <= Number(range[2])
  const compare = wanted.match(/^\s*([><=])\s*([\d.]+)\s*$/)
  if (compare) {
    const limit = Number(compare[2])
    return compare[1] === '>' ? n > limit : compare[1] === '<' ? n < limit : n === limit
  }
  return cell.toLowerCase().includes(wanted.trim().toLowerCase())
}

function useFilters(table: Table) {
  const [wanted, setWanted] = useState<Record<string, string>>({})
  const keys = Object.fromEntries(table.filters)
  const rows = table.rows.filter((row) =>
    Object.entries(wanted).every(([name, text]) => !text || matches(row[keys[name] ?? name] ?? '', text)),
  )
  return { rows, wanted, set: (name: string, text: string) => setWanted({ ...wanted, [name]: text }) }
}

const end = (col: Col) => col.type === 'money' && 'text-right'

function DeskList({ table }: { table: Table }) {
  const { open } = useDesk()
  const { rows, wanted, set } = useFilters(table)
  const [picked, setPicked] = useState<string[]>([])
  const [size, setSize] = useState(20)
  const all = rows.length > 0 && rows.every((row) => picked.includes(row.id))
  const meta = 'hidden whitespace-nowrap pr-2.5 text-right @min-[720px]:table-cell'
  return (
    <div className={box}>
      <div className="flex items-start gap-2 border-line border-b p-2.5">
        <div className="flex min-w-0 flex-1 flex-wrap gap-2">
          {table.filters.map(([name, key]) =>
            key === 'status' ? (
              <span key={name} className="relative w-32">
                <select
                  aria-label={name}
                  value={wanted[name] ?? ''}
                  onChange={(event) => set(name, event.target.value)}
                  className={cn(control, 'h-7 w-full appearance-none pr-7', !wanted[name] && 'text-fg-3')}
                >
                  <option value="">{name}</option>
                  {[...new Set(table.rows.map((row) => row.status))].map((status) => (
                    <option key={status}>{status}</option>
                  ))}
                </select>
                <Selector />
              </span>
            ) : (
              <input
                key={name}
                type="text"
                aria-label={name}
                placeholder={name}
                value={wanted[name] ?? ''}
                onChange={(event) => set(name, event.target.value)}
                className={cn(control, 'h-7 w-32')}
              />
            ),
          )}
        </div>
        <Btn label="Filter" icon={IconFilter2} className="hidden @min-[640px]:inline-flex" />
        <Btn label="Last Updated On" icon={IconSortDescending} className="hidden @min-[640px]:inline-flex" />
      </div>
      <div className="p-2.5">
        <table className="w-full text-sm">
          <thead>
            <tr className="h-8 text-[13px] text-fg-2 *:bg-muted *:font-normal">
              <th className="w-9 rounded-l-lg pl-2.5 text-left">
                <input
                  type="checkbox"
                  aria-label="Select all"
                  checked={all}
                  onChange={() => setPicked(all ? [] : rows.map((row) => row.id))}
                  className="block size-3.5 accent-fg"
                />
              </th>
              {table.cols.map((col) => (
                <th key={col.key} scope="col" className={cn('whitespace-nowrap px-1.5 text-left', end(col), col.from)}>
                  {col.label}
                </th>
              ))}
              <th className="rounded-r-lg">
                <span className={cn(meta, '@min-[720px]:flex items-center justify-end gap-2')}>
                  {rows.length} of {table.rows.length}
                  <IconHeart className="size-3.5" aria-hidden="true" />
                </span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="relative h-10 border-line border-b text-fg-3 last:border-b-0 hover:bg-subtle">
                <td className="pl-2.5">
                  <input
                    type="checkbox"
                    aria-label={`Select ${row.id}`}
                    checked={picked.includes(row.id)}
                    onChange={() => setPicked(picked.includes(row.id) ? picked.filter((id) => id !== row.id) : [...picked, row.id])}
                    className="relative z-[1] block size-3.5 accent-fg"
                  />
                </td>
                {table.cols.map((col) => (
                  <td key={col.key} className={cn('whitespace-nowrap px-1.5 tabular-nums', end(col), col.from)}>
                    {col.type === 'title' ? (
                      <button
                        type="button"
                        onClick={() => open(table.opens, indexOf(row.id))}
                        className={cn('text-left text-fg after:absolute after:inset-0', !table.seen && 'font-semibold')}
                      >
                        {row[col.key]}
                      </button>
                    ) : col.type === 'pill' ? (
                      <Pill tone={toneOf(row[col.key])}>{row[col.key]}</Pill>
                    ) : (
                      row[col.key]
                    )}
                  </td>
                ))}
                <td aria-hidden="true">
                  <span className={cn(meta, '@min-[720px]:flex items-center justify-end gap-1.5 text-[13px]')}>
                    <span className="mr-1 text-xs">2 w</span>
                    <IconMessageCircle className="size-3.5" />0 · <IconHeart className="size-3.5" />
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <p className="py-12 text-center text-fg-3 text-sm">No {table.title} found with matching filters.</p>}
      </div>
      <div className="border-line border-t p-2.5">
        <div className="inline-flex overflow-hidden rounded-lg border border-line bg-subtle text-sm">
          {[20, 100, 500, 2500].map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={n === size}
              onClick={() => setSize(n)}
              className={cn('h-7 px-2.5 text-fg-2 tabular-nums', n === size && 'bg-surface text-fg shadow-sm')}
            >
              {n}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

const summaryTones = { blue: 'text-sky-600 dark:text-sky-400', green: 'text-emerald-600 dark:text-emerald-400' }

function DeskReport({ table }: { table: Table }) {
  const { open } = useDesk()
  const { rows, wanted, set } = useFilters({ ...table, filters: [] })
  const digits = table.total ? 3 : 2
  const total = (key: string) =>
    num(
      rows.reduce((sum, row) => sum + Number(row[key].replace(/,/g, '')), 0),
      digits,
    )
  const cell = 'truncate border-line border-l px-2'
  return (
    <div className={box}>
      <div className="flex flex-wrap gap-2 p-2.5">
        {table.filters.map(([name]) => {
          const value = table.filled?.[name]
          const dated = name === 'from' || name === 'to'
          return (
            <span
              key={name}
              className={cn(
                control,
                'relative flex h-7 items-center gap-1.5 tabular-nums',
                value ? 'text-fg' : 'text-fg-3',
                dated ? 'w-44 pr-1' : 'w-36',
              )}
            >
              <span className="min-w-0 flex-1 truncate">{value ?? name}</span>
              {name === 'month' && <IconCalendarMonth className="size-3.5" aria-hidden="true" />}
              {(name === 'Report' || name === 'Period') && <Selector />}
              {dated && <CalendarSwitch />}
            </span>
          )
        })}
      </div>
      {table.summary && (
        <dl className="flex gap-4 overflow-x-auto border-line border-t px-2.5 py-2 text-center">
          {table.summary.map((s, i) => (
            <div key={s.label} className={cn('mx-auto shrink-0 rounded-lg px-2 py-1.5', !i && 'bg-muted')}>
              <dt className="whitespace-nowrap text-fg-2 text-xs">{s.label}</dt>
              <dd className={cn('mt-1 font-semibold text-fg text-sm tabular-nums', s.tone && summaryTones[s.tone])}>{s.value}</dd>
            </div>
          ))}
        </dl>
      )}
      <div className="overflow-x-auto border-line border-t">
        <table
          className="w-full table-fixed text-[13px]"
          style={{ minWidth: `calc(2.5rem + ${table.cols.map((col) => col.width).join(' + ')})` }}
        >
          <colgroup>
            <col className="w-10" />
            {table.cols.map((col) => (
              <col key={col.key} style={{ width: col.width }} />
            ))}
          </colgroup>
          <thead>
            <tr className="h-8 bg-muted text-fg-2">
              <th aria-label="Row" />
              {table.cols.map((col) => (
                <th key={col.key} scope="col" title={col.label} className={cn(cell, 'text-left font-normal')}>
                  {col.label}
                </th>
              ))}
            </tr>
            <tr className="h-8 border-line border-b">
              <td />
              {table.cols.map((col) => (
                <td key={col.key} className="border-line border-l px-1.5">
                  <input
                    type="text"
                    aria-label={`Filter ${col.label}`}
                    value={wanted[col.key] ?? ''}
                    onChange={(event) => set(col.key, event.target.value)}
                    className="h-5 w-full rounded-full bg-muted px-2 text-fg text-xs"
                  />
                </td>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={row.id} className="h-8 border-line border-b text-fg tabular-nums hover:bg-subtle">
                <td className="text-center text-fg-3">{i + 1}</td>
                {table.cols.map((col) => (
                  <td key={col.key} className={cn(cell, end(col))}>
                    {col.type === 'link' || col.type === 'open' ? (
                      <button
                        type="button"
                        onClick={() => open(table.opens, indexOf(row.id))}
                        className={cn('underline-offset-2 hover:underline', col.type === 'link' && 'underline')}
                      >
                        {row[col.key]}
                      </button>
                    ) : (
                      row[col.key]
                    )}
                  </td>
                ))}
              </tr>
            ))}
            {table.total && (
              <tr className="h-8 font-semibold text-fg tabular-nums">
                <td />
                {table.cols.map((col, i) => (
                  <td key={col.key} className={cn(cell, end(col))}>
                    {i === 0 ? 'Total' : col.type === 'money' && col.key !== 'pan' ? total(col.key) : ''}
                  </td>
                ))}
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="border-line border-t px-2.5 py-2 text-fg-3 text-xs">
        For comparison, use &gt;5, &lt;10 or =324. For ranges, use 5:10 (for values between 5 &amp; 10).
      </p>
    </div>
  )
}

/** A list or report from the app, with its page head. */
export default function DeskTable({ feature }: { feature: FeatureKey }) {
  const { calendar } = useDesk()
  const table = tableOf(feature, calendar)
  const Body = table.kind === 'list' ? DeskList : DeskReport
  return (
    <DeskFrame
      module={table.module}
      trail={table.kind === 'list' ? [table.title] : []}
      title={table.title}
      actions={table.actions}
      primary={table.primary}
    >
      <Body table={table} />
    </DeskFrame>
  )
}
