import { COMPANY, num, rs } from './data'
import { payOf, SLIPS, STRUCTURE } from './payroll'
import type { Field, Form } from './types'

// Labels, order, sections and buttons are copied from the app's own forms.

const ONES =
  ' One Two Three Four Five Six Seven Eight Nine Ten Eleven Twelve Thirteen Fourteen Fifteen Sixteen Seventeen Eighteen Nineteen'.split(' ')
const TENS = '  Twenty Thirty Forty Fifty Sixty Seventy Eighty Ninety'.split(' ')
function spell(n: number): string {
  if (n < 20) return ONES[n]
  const [size, name] = n < 100 ? [10, ''] : n < 1000 ? [100, 'Hundred'] : n < 100000 ? [1000, 'Thousand'] : [100000, 'Lakh']
  const head = n < 100 ? TENS[Math.floor(n / 10)] : `${spell(Math.floor(n / size))} ${name}`
  return `${head} ${spell(n % size)}`.trim()
}
export const inWords = (n: number) => `NPR ${spell(Math.round(n))} only.`

export const ro = (label: string, value: string, reqd = false): Field => ({ label, value, reqd, ro: true })
export const link = (label: string, value: string, reqd = false): Field => ({ label, value, reqd, ro: true, link: true })
export const day = (label: string, d: number, reqd = false): Field => ({ label, type: 'date', day: d, reqd, ro: true })
export const tick = (label: string, on = false, help?: string): Field => ({ label, value: on ? '1' : '', type: 'check', ro: true, help })
export const edit = (label: string, value: string, type?: Field['type']): Field => ({ label, value, type, reqd: true })

export function salarySlip(i: number): Form {
  const s = SLIPS[i]
  const pay = payOf(s, true)
  const before = payOf(s, false)
  const money = (rows: [string, number][]) => rows.map(([name, amount]) => [name, rs(amount)])
  const cols = [
    { label: 'Component', reqd: true, strong: true },
    { label: 'Amount (NPR)', right: true },
  ]
  return {
    module: 'Payroll',
    list: 'Salary Slip',
    name: s.id,
    title: s.name,
    status: 'Submitted',
    actions: ['print', 'prev', 'next', 'more', 'Cancel'],
    start: 2,
    tabs: [
      {
        label: 'Details',
        sections: [
          {
            title: 'Employee Info',
            cols: [
              [
                link('Employee', `${s.employee}: ${s.name}`, true),
                ro('Employee Name', s.name, true),
                link('Company', COMPANY, true),
                link('Department', s.department),
              ],
              [day('Posting Date', 31, true)],
              [ro('Status', 'Submitted'), link('Currency', 'NPR', true)],
            ],
          },
          {
            title: 'Payroll Info',
            cols: [
              [ro('Payroll Frequency', 'Monthly'), day('Start Date', 1), day('End Date', 31)],
              [link('Salary Structure', STRUCTURE, true)],
              [tick('Salary Slip Based on Timesheet')],
            ],
          },
        ],
      },
      {
        label: 'Payment Days',
        sections: [{ cols: [[ro('Working Days', '27', true), ro('Leave Without Pay', '0')], [ro('Payment Days', '27', true)]] }],
      },
      {
        label: 'Earnings & Deductions',
        sections: [
          {
            grids: [
              {
                label: 'Earnings',
                cols,
                rows: money(pay.earnings),
              },
              { label: 'Deductions', cols, rows: money(pay.deductions) },
            ],
          },
          {
            title: 'Totals',
            cols: [
              [ro('Gross Pay (NPR)', rs(pay.gross)), ro('Gross Year To Date (NPR)', rs(before.gross * 2 + pay.gross))],
              [ro('Total Deduction (NPR)', rs(pay.deducted)), { label: 'Taxable Salary', value: num(pay.taxable) }],
            ],
          },
        ],
      },
      {
        label: 'Net Pay Info',
        sections: [
          {
            cols: [
              [ro('Net Pay (NPR)', rs(pay.net)), ro('Rounded Total (NPR)', rs(Math.round(pay.net)))],
              [ro('Year To Date (NPR)', rs(before.net * 2 + pay.net)), ro('Month To Date (NPR)', rs(pay.net))],
            ],
          },
          { cols: [[ro('Total in words', inWords(pay.net))]] },
        ],
      },
    ],
    activity: [
      ['You last edited this', 'yesterday'],
      ['You created this', 'yesterday'],
    ],
  }
}
