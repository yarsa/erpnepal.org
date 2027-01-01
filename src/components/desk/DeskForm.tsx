import { IconChevronDown, IconChevronUp, IconPlus, IconX } from '@tabler/icons-react'
import { lazy, useState } from 'react'
import { cn } from '../../lib/cn'
import { useDesk } from './context'
import { ashwin } from './data'
import { Later } from './Later'
import type { Field, Form, Section } from './types'
import { Btn, box, CalendarSwitch, control, DeskGrid, heading, IconBtn, Selector, Tick } from './ui'

const BsPicker = lazy(() => import('./BsPicker'))
const Activity = lazy(() => import('./Activity'))

function DateField({ field }: { field: Field }) {
  const { calendar, setAttendanceDay } = useDesk()
  const [picking, setPicking] = useState(Boolean(field.picker))
  const both = ashwin(field.day ?? 1)
  return (
    <>
      <div
        className={cn(
          'flex h-7 items-center gap-2 rounded-lg pr-1 pl-2.5 text-sm tabular-nums',
          field.ro ? 'bg-subtle text-fg-3' : 'bg-muted text-fg',
          field.reqd && 'font-semibold',
          picking && 'ring-2 ring-line-strong',
        )}
      >
        {field.ro ? (
          both[calendar]
        ) : (
          <>
            <button type="button" aria-expanded={picking} className="min-w-0 flex-1 text-left" onClick={() => setPicking(!picking)}>
              {both[calendar]}
            </button>
            <CalendarSwitch dark />
          </>
        )}
      </div>
      <p className="mt-1 pl-1.5 text-fg-3 text-xs tabular-nums">{calendar === 'bs' ? `AD Date: ${both.ad}` : `BS Date: ${both.bs}`}</p>
      {picking && (
        <Later>
          <BsPicker
            day={field.day ?? 1}
            onPick={(day) => {
              setAttendanceDay(day)
              setPicking(false)
            }}
          />
        </Later>
      )}
    </>
  )
}

function DeskField({ field }: { field: Field }) {
  const strong = field.reqd && 'font-semibold'
  const help = field.help && <p className="mt-1.5 text-[13px] text-fg-3 leading-snug">{field.help}</p>
  if (field.type === 'check')
    return (
      <div>
        {field.ro ? (
          <p className="flex items-start gap-2 font-medium text-fg-2 text-sm leading-snug">
            <Tick on={Boolean(field.value)} className="mt-0.5" />
            {field.label}
          </p>
        ) : (
          <label className="flex items-center gap-2 font-medium text-fg-2 text-sm">
            <input type="checkbox" className="size-3.5 accent-fg" />
            {field.label}
          </label>
        )}
        {help}
      </div>
    )
  return (
    <div className="relative min-w-0">
      <p className="mb-1.5 text-[13px] text-fg-2">
        {field.label}
        {field.reqd && <span className="text-red-500"> *</span>}
      </p>
      {field.type === 'date' ? (
        <DateField field={field} />
      ) : field.ro ? (
        <p
          className={cn(
            'min-h-7 break-words rounded-lg bg-subtle px-2.5 py-1 text-sm leading-5',
            field.link ? 'text-fg' : 'text-fg-3',
            strong,
          )}
        >
          {field.value}
        </p>
      ) : field.type === 'area' ? (
        <textarea
          rows={5}
          aria-label={field.label}
          defaultValue={field.value}
          className={cn(control, 'block w-full resize-none py-1.5 leading-5')}
        />
      ) : (
        <span className="relative block">
          <input type="text" aria-label={field.label} defaultValue={field.value} className={cn(control, 'h-7 w-full', strong)} />
          {field.type === 'select' && <Selector />}
        </span>
      )}
      {help}
    </div>
  )
}

function FormSection({ section: s }: { section: Section }) {
  const [open, setOpen] = useState(s.fold !== 'closed')
  const Chevron = open ? IconChevronUp : IconChevronDown
  const three = s.cols?.length === 3
  return (
    <section className="border-line border-b p-4 last:border-b-0 @min-[720px]:p-5">
      {s.fold ? (
        <button type="button" aria-expanded={open} className={cn(heading, 'flex items-center gap-2')} onClick={() => setOpen(!open)}>
          {s.title}
          <Chevron className="size-4" aria-hidden="true" />
        </button>
      ) : (
        s.title && <p className={heading}>{s.title}</p>
      )}
      {open && (
        <div className={cn('space-y-5', s.title && 'mt-4')}>
          {s.cols && (
            <div
              className={cn(
                'grid gap-x-7 gap-y-4 @min-[480px]:grid-cols-2',
                // The app's third column sits under the second until there is room for three.
                three && '@min-[480px]:grid-rows-[auto_1fr] @min-[720px]:grid-cols-3 @min-[720px]:grid-rows-none',
              )}
            >
              {s.cols.map((fields, i) => (
                <div
                  // biome-ignore lint/suspicious/noArrayIndexKey: a column is its position
                  key={i}
                  className={cn(
                    'min-w-0 space-y-4 empty:hidden @min-[480px]:empty:block',
                    three && i === 0 && '@min-[480px]:row-span-2 @min-[720px]:row-span-1',
                    three && i === 2 && '@min-[480px]:col-start-2 @min-[720px]:col-start-3',
                  )}
                >
                  {fields.map((field) => (
                    <DeskField key={field.label} field={field} />
                  ))}
                </div>
              ))}
            </div>
          )}
          {s.grids && (
            <div className={cn('grid gap-x-7 gap-y-5', s.grids.length > 1 && '@min-[600px]:grid-cols-2')}>
              {s.grids.map((grid) => (
                <DeskGrid key={grid.label} grid={grid} />
              ))}
            </div>
          )}
          {s.links && (
            <div className="flex flex-wrap gap-x-5 gap-y-2">
              {s.links.map((label) => (
                <span key={label} className="flex gap-2">
                  <Btn label={label} />
                  <IconBtn label={`Add ${label}`} icon={IconPlus} />
                </span>
              ))}
            </div>
          )}
          {s.reports && (
            <div>
              <p className="mb-2.5 font-semibold text-fg text-sm">Reports</p>
              {s.reports.map((label) => (
                <Btn key={label} label={label} />
              ))}
            </div>
          )}
          {s.balances && (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-[13px]">
                <thead>
                  <tr>
                    {s.balances.head.map((label, i) => (
                      <th
                        key={label}
                        scope="col"
                        className={cn(
                          'w-1/6 border border-line px-2 py-2 align-bottom font-semibold text-fg leading-snug',
                          i ? 'text-right' : 'text-left',
                        )}
                      >
                        {label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {s.balances.rows.map(([type, ...days]) => (
                    <tr key={type}>
                      <td className="whitespace-nowrap border border-line px-2 py-2.5 text-fg">{type}</td>
                      {days.map((n, i) => (
                        <td
                          key={s.balances?.head[i + 1]}
                          className={cn(
                            'border border-line px-2 py-2.5 text-right text-fg tabular-nums',
                            i === days.length - 1 && 'text-emerald-700 dark:text-emerald-400',
                          )}
                        >
                          {n}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </section>
  )
}

/** A form from the app. Give it a `key` per record, so its tab and typed text start fresh. */
export function DeskForm({ form }: { form: Form }) {
  const [tab, setTab] = useState(form.start ?? 0)
  const [told, setTold] = useState(false)
  return (
    <>
      {form.notice && !told && (
        <p className="mb-2.5 flex items-center justify-between rounded-lg bg-sky-50 px-3 py-2 text-[13px] text-sky-800 dark:bg-sky-950 dark:text-sky-200">
          {form.notice}
          <button type="button" aria-label="Dismiss" onClick={() => setTold(true)}>
            <IconX className="size-4" aria-hidden="true" />
          </button>
        </p>
      )}
      <div className={cn(box, form.primary === 'Save' && 'min-h-[26rem]')}>
        {form.tabs.length > 1 && (
          <div className="flex gap-6 overflow-x-auto border-line border-b px-4 [scrollbar-width:none] @min-[720px]:px-5">
            {form.tabs.map((t, i) => (
              <button
                key={t.label}
                type="button"
                aria-pressed={i === tab}
                onClick={() => setTab(i)}
                className={cn(
                  '-mb-px shrink-0 whitespace-nowrap border-transparent border-b py-3 text-fg-2 text-sm',
                  i === tab && 'border-fg font-semibold text-fg',
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
        )}
        {form.tabs[tab].sections.map((section, i) => (
          <FormSection key={`${form.tabs[tab].label}-${section.title ?? i}`} section={section} />
        ))}
      </div>
      {form.activity && (
        <Later>
          <Activity items={form.activity} />
        </Later>
      )}
    </>
  )
}
