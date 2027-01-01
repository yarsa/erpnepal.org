import { IconArrowUpRight, IconCircleCheck, IconList, IconLock } from '@tabler/icons-react'
import { useState } from 'react'
import { cn } from '../../lib/cn'
import { useDesk } from './context'
import { DeskFrame } from './DeskFrame'
import { ashwin, COMPANY } from './data'
import { CBMS, INVOICES } from './records'
import { from, type Grid } from './types'
import { Btn, box, DeskGrid, heading, Pill } from './ui'

const SIGN_IN: Grid = {
  cols: [
    { label: 'Company', reqd: true, strong: true },
    { label: 'Username', reqd: true, from: from.xl },
    { label: 'Password', reqd: true },
    { label: 'PAN/VAT Number', reqd: true },
  ],
  rows: [[COMPANY, 'abctraders', '**********', '601000099']],
}
const ENDPOINTS = [
  ['Sales', 'https://cbapi.ird.gov.np/api/bill'],
  ['Returns', 'https://cbapi.ird.gov.np/api/billreturn'],
]

/** The CBMS Settings page: status, counts and IRD's replies. */
export default function DeskCbms() {
  const { calendar, show } = useDesk()
  const [on, setOn] = useState(true)
  const [StatusIcon, tone, title, line] = !on
    ? ([IconLock, 'bg-muted text-fg-3', 'Turned off', 'Submitted invoices are not sent to IRD. Your sign-in details are kept.'] as const)
    : ([
        IconCircleCheck,
        'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400',
        'Sending to IRD',
        'Every invoice this month reached IRD. The last one was just now.',
      ] as const)
  const stats = [
    { label: 'Reached IRD', value: INVOICES.length, sub: 'Submitted invoices' },
    { label: 'Failed', value: 0, sub: 'None' },
    { label: 'Not Sent', value: 0, sub: 'None waiting' },
    { label: 'Last Accepted', value: '16:42', sub: ashwin(INVOICES[0].day)[calendar] },
  ]
  return (
    <DeskFrame module="Nepal Compliance" trail={['CBMS Settings']} title="CBMS Settings" actions={['more']} primary="Save">
      <div className={box}>
        <div className="border-line border-b p-4">
          <div className={cn(box, 'flex flex-wrap items-center gap-3 p-4')}>
            <span className={cn('grid size-11 shrink-0 place-items-center rounded-full', tone)}>
              <StatusIcon className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-48 flex-1" aria-live="polite">
              <p className="font-semibold text-fg text-lg">{title}</p>
              <p className="text-[13px] text-fg-3">{line}</p>
            </div>
            <label className="flex h-7 items-center gap-2 rounded-lg border border-line px-2 text-[13px] text-fg">
              <input type="checkbox" checked={on} onChange={() => setOn(!on)} className="size-3.5 accent-fg" />
              Send Invoices to IRD CBMS
            </label>
            <Btn label="Taxpayer Portal" after={IconArrowUpRight} />
          </div>
          {on && (
            <dl className="mt-4 grid grid-cols-2 gap-y-4 @min-[600px]:grid-cols-4">
              {stats.map((s, i) => (
                <div
                  key={s.label}
                  className={cn('border-line', i % 2 && 'border-l pl-3', i === 2 && '@min-[600px]:border-l @min-[600px]:pl-3')}
                >
                  <dt className="text-[13px] text-fg-3">{s.label}</dt>
                  <dd className="mt-0.5 font-semibold text-fg text-lg tabular-nums">{s.value}</dd>
                  <dd className="text-fg-3 text-xs tabular-nums">{s.sub}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
        <div className="grid gap-5 p-4 @min-[600px]:grid-cols-[minmax(0,1fr)_16rem]">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className={cn(heading, 'mr-auto')}>Didn't Reach IRD</p>
              <Btn label="All Unsynced" onClick={() => show('cbms', 'table')} />
            </div>
            <p className={cn(box, 'mt-3 flex items-center gap-2 p-3 text-fg-3 text-sm')}>
              <span className="size-2 rounded-full bg-emerald-600" aria-hidden="true" />
              Nothing. Every invoice this month reached IRD.
            </p>
            <p className={cn(heading, 'mt-6 mb-3')}>IRD Sign-in</p>
            <DeskGrid grid={SIGN_IN} />
            <p className={cn(heading, 'mt-6 flex items-center gap-2')}>
              IRD Endpoints <IconLock className="size-4 text-fg-3" aria-hidden="true" />
            </p>
            <dl className={cn(box, 'mt-3 divide-y divide-line text-sm')}>
              {ENDPOINTS.map(([label, url]) => (
                <div key={label} className="flex items-center gap-3 p-3">
                  <dt className="w-16 shrink-0 font-medium text-fg">{label}</dt>
                  <dd className="min-w-0 flex-1 truncate rounded-lg bg-subtle px-2.5 py-1 text-fg-3">{url}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className={cn(box, 'min-w-0 self-start bg-subtle')}>
            <p className="flex h-9 items-center gap-2 border-line border-b px-3 font-semibold text-fg text-sm">
              <IconList className="size-4" aria-hidden="true" />
              IRD Replies
            </p>
            <ul className="divide-y divide-line text-xs">
              {INVOICES.slice(0, 6).map((r) => (
                <li key={r.id} className="flex gap-2 px-3 py-2">
                  <Pill tone="green">200</Pill>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-fg">{r.id}</span>
                    <span className="block truncate text-fg-3">{CBMS.response.replace('200 - ', '')}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </DeskFrame>
  )
}
