import { DeskRecord } from './DeskRecord'
import { salarySlip } from './forms'
import { SLIPS } from './payroll'

export default function DeskPayroll({ at }: { at: number }) {
  return <DeskRecord feature="payroll" at={at} count={SLIPS.length} form={salarySlip(at)} />
}
