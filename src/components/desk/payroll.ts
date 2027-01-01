type Pay = { basic: number; allowance: number; overtime?: number; cit?: number; insurance?: number }
const slip = (n: number, name: string, department: string, pay: Pay) => ({
  id: `Sal Slip/HR-EMP-0000${n}/00003`,
  employee: `HR-EMP-0000${n}`,
  name,
  department,
  overtime: 0,
  cit: 0,
  insurance: 0,
  ...pay,
})
/** Overtime is in hours; the other amounts are in rupees a month. */
export const SLIPS = [
  slip(2, 'Aarav Shrestha', 'Sales', { basic: 60000, allowance: 40000, overtime: 8, cit: 5000, insurance: 2000 }),
  slip(3, 'Sita Gurung', 'Sales', { basic: 32000, allowance: 8000, overtime: 6 }),
  slip(4, 'Bikash Thapa', 'Accounts', { basic: 40000, allowance: 10000, cit: 3000 }),
  slip(5, 'Maya Tamang', 'Operations', { basic: 28000, allowance: 6500, overtime: 10 }),
  slip(6, 'Ram Bahadur', 'Operations', { basic: 30000, allowance: 7000, overtime: 4 }),
]
export type Slip = (typeof SLIPS)[number]
export const STRUCTURE = 'Salary Structure Unmarried - SSF - ABC Traders'

// Yearly slabs of the app's income tax formula: the upper limit and the rate above the slab before it.
// SSF contributors don't pay the 1% on the first slab.
const SLABS = [
  [1000000, 0],
  [1500000, 0.1],
  [2500000, 0.2],
  [4000000, 0.27],
  [Number.POSITIVE_INFINITY, 0.29],
]
function monthlyTax(taxable: number) {
  const year = taxable * 12
  let tax = 0
  let floor = 0
  for (const [limit, rate] of SLABS) {
    tax += Math.max(Math.min(year, limit) - floor, 0) * rate
    floor = limit
  }
  return tax / 12
}

type Row = [component: string, amount: number]
const sum = (rows: Row[]) => rows.reduce((total, row) => total + row[1], 0)

/** One month's pay, with the app's own components. A row with no amount is left out, as in the app. */
export function payOf(s: Slip, festival: boolean) {
  const ssf = s.basic * 0.11
  const employerSsf = s.basic * 0.2
  const regular: Row[] = [
    ['Basic Salary', s.basic],
    ['Other Allowance', s.allowance],
    // Half a day's pay for one year of service.
    ['Employee Grade Amount', s.basic / 60],
    // One and a half times the hourly pay, from a 30 day month of 8 hour days.
    ['Overtime', (s.basic / 240) * 1.5 * s.overtime],
    ["Employer's Contribution SSF", employerSsf],
  ]
  const contributions: Row[] = [
    ["Employee's Contribution SSF", ssf],
    ["Employer's Contribution SSF Deduction", employerSsf],
    ['CIT', s.cit],
    ['Insurance', s.insurance],
  ]
  // The app leaves the festival allowance out of this figure.
  const taxable = sum(regular) - sum(contributions)
  const tax = monthlyTax(taxable)
  const earnings = [...regular, ['Festival Allowance', festival ? s.basic : 0] satisfies Row].filter((row) => row[1])
  const deductions = [['Income Tax Unmarried', tax] satisfies Row, ...contributions].filter((row) => row[1])
  const gross = sum(earnings)
  return { earnings, deductions, gross, deducted: sum(deductions), net: gross - sum(deductions), taxable, tax, ssf, employerSsf }
}
