import { IconCheck, IconDownload } from '@tabler/icons-react'
import { cn } from '../../lib/cn'
import { useDesk } from './context'
import { DeskFrame } from './DeskFrame'
import { ashwin } from './data'
import { fileOf, PAPERS } from './records'
import { Btn, box, heading } from './ui'

const TOTAL = PAPERS.reduce((sum, p) => sum + p.docs.length, 0)
const STEPS = [
  ['Test Data', 'Masters and invoices made'],
  ['Documents', `${TOTAL} of ${TOTAL} uploaded`],
  ['Package', 'Ready to download'],
]
const TEST_DATA = [
  ['Masters', 'Customer, supplier, item, addresses'],
  ['Invoices', 'Draft sales, purchase and their returns'],
]
const good = 'text-emerald-700 dark:text-emerald-400'

function Done() {
  return (
    <span className="grid size-6 shrink-0 place-items-center rounded-full bg-emerald-50 dark:bg-emerald-950">
      <IconCheck className={cn('size-3.5', good)} stroke={2.5} aria-hidden="true" />
    </span>
  )
}

/** The IRD Certification page, with every document uploaded. */
export function DeskCertification() {
  const { calendar } = useDesk()
  return (
    <DeskFrame module="Nepal Compliance" trail={['IRD Certification']} title="IRD Certification" actions={['more']}>
      <div className={cn(box, 'divide-y divide-line')}>
        <div className="p-4">
          <div className="flex flex-wrap items-center gap-4">
            <svg viewBox="0 0 64 64" className="size-14 shrink-0 text-emerald-600 dark:text-emerald-500" aria-hidden="true">
              <circle cx="32" cy="32" r="26" fill="none" stroke="currentColor" strokeWidth="6" />
              <path d="M22 33l7 7 14-15" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div className="min-w-44 flex-1">
              <p className="text-[13px] text-fg-3">
                {TOTAL} of {TOTAL} documents
              </p>
              <p className="font-semibold text-fg text-lg">Ready to Submit</p>
              <p className="text-[13px] text-fg-3">All documents are ready. Download the package.</p>
            </div>
            <Btn solid label="Download Package" icon={IconDownload} />
          </div>
          <ol className="mt-4 grid gap-3 @min-[560px]:grid-cols-3">
            {STEPS.map(([label, sub]) => (
              <li key={label} className="flex items-center gap-2.5">
                <Done />
                <span>
                  <span className="block font-medium text-fg text-sm">{label}</span>
                  <span className="block text-fg-3 text-xs">{sub}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
        <div className="grid gap-5 p-4 @min-[640px]:grid-cols-[minmax(0,1fr)_15rem]">
          <div className="min-w-0">
            <p className={heading}>Documents</p>
            {PAPERS.map((paper) => (
              <div key={paper.group} className="mt-4">
                <p className="flex gap-2 text-[13px] text-fg-3">
                  <span className="shrink-0 font-medium text-fg">{paper.group}</span>
                  <span className={cn('tabular-nums', good)}>
                    {paper.docs.length}/{paper.docs.length}
                  </span>
                  <span className="truncate">· {paper.hint}</span>
                </p>
                <ul className={cn(box, 'mt-2 divide-y divide-line')}>
                  {paper.docs.map(([name, english]) => (
                    <li key={english} className="flex items-center gap-3 px-3 py-2">
                      <Done />
                      <span className="min-w-0">
                        <span className="block truncate text-fg text-sm">{name}</span>
                        <span className="block truncate text-fg-3 text-xs">
                          {fileOf(english)} · {ashwin(18)[calendar]}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className={cn(box, 'self-start bg-subtle p-4')}>
            <p className={heading}>Test Data</p>
            <p className="mt-1 text-[13px] text-fg-3">Sample records for the IRD software demo.</p>
            <ul className="mt-4 space-y-3">
              {TEST_DATA.map(([label, sub]) => (
                <li key={label} className="text-[13px] text-fg-3">
                  <span className="flex justify-between font-medium text-fg">
                    {label} <span className={good}>Created</span>
                  </span>
                  {sub}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </DeskFrame>
  )
}
