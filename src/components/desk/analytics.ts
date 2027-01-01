import { ashwin, num, rs } from './data'
import { payOf, SLIPS } from './payroll'
import { INVOICES, LEAVES, net, vatOf } from './records'

// The sections, labels and order of the app's Analytics page, worked out from the demo records.

type Format = 'rs' | 'int' | 'float' | 'percent'
type Tone = 'red' | 'orange' | 'green'
export type Card = {
  label: string
  value: number
  format: Format
  previous?: number
  better?: 'up' | 'down'
  trend?: number[]
  tone?: Tone
  note?: string
}
export type Series = { name: string; values: number[]; line?: boolean }
export type Chart = {
  kind: 'bar' | 'line' | 'donut' | 'percentage' | 'ranking'
  title: string
  labels: string[]
  series: Series[]
  format: Format
  colors?: string[]
}
export type Heatmap = { kind: 'heatmap'; title: string; days: Record<string, number> }
export type Figures = { kind: 'figures'; title: string; cards: Card[] }
export type Widget = Chart | Heatmap | Figures
export type Section = { title: string; cards: Card[]; widgets: Widget[] }

export const BLUE = '#318ad8'
export const COLORS = [BLUE, '#17ccef', '#ff7846']
const GREEN = '#47bb74'
const RED = '#f56c6b'

export const MONTHS = ['Shrawan 2083', 'Bhadra 2083', 'Ashwin 2083']
const LENGTHS: [month: string, days: number][] = [
  ['2083-04', 31],
  ['2083-05', 31],
  ['2083-06', 31],
  ['2083-07', 30],
  ['2083-08', 29],
  ['2083-09', 30],
  ['2083-10', 29],
  ['2083-11', 30],
  ['2083-12', 30],
  ['2084-01', 31],
  ['2084-02', 31],
  ['2084-03', 32],
]
/** Every day of fiscal year 2083/84 in BS, from Shrawan 1 to the end of Ashadh. */
export const YEAR = LENGTHS.flatMap(([month, days]) => Array.from({ length: days }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`))
const monthOf = (date: string) => LENGTHS.findIndex(([month]) => date.startsWith(month))
// Shrawan 1, 2083 is a Friday.
const FIRST_DAY = 5
/** 0 is Sunday and 6 is Saturday. */
export const weekday = (date: string) => (YEAR.indexOf(date) + FIRST_DAY) % 7
const dates = (from: string, to: string) => YEAR.slice(YEAR.indexOf(from), YEAR.indexOf(to) + 1)

export const format = (value: number, as: Format) =>
  as === 'rs' ? rs(value, 0) : as === 'percent' ? `${num(value, 1)}%` : num(value, as === 'float' ? 1 : 0)
export function short(value: number) {
  const [size, unit] = value >= 1e5 ? [1e5, 'L'] : value >= 1e3 ? [1e3, 'K'] : [1, '']
  return `${+(value / size).toFixed(1)}${unit}`
}
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0)
const share = (part: number, values: number[]) => Math.round((part / sum(values)) * 100)

type Sale = { date: string; customer: string; amount: number; vat: number; country: string }
const sale = (date: string, customer: string, amount: number, exempt = false, country = 'Nepal'): Sale => ({
  date,
  customer,
  amount,
  vat: exempt ? 0 : amount * 0.13,
  country,
})
const SALES: Sale[] = [
  sale('2083-04-04', 'Chitwan Dairy', 130000),
  sale('2083-04-08', 'Pokhara Retail', 95000),
  sale('2083-04-13', 'Kathmandu Supplies', 115000),
  sale('2083-04-18', 'Lumbini Agro', 80000),
  sale('2083-04-18', 'Everest Foods', 52000),
  sale('2083-04-27', 'Demo Traders', 28000),
  sale('2083-05-03', 'Chitwan Dairy', 135000),
  sale('2083-05-03', 'Pokhara Retail', 98000),
  sale('2083-05-10', 'Kathmandu Supplies', 102000),
  sale('2083-05-17', 'Lumbini Agro', 97000),
  sale('2083-05-20', 'Lumbini Agro', -5000),
  sale('2083-05-22', 'Sagarmatha Trading', 117000),
  sale('2083-05-24', 'Siliguri Stores', 39000, true, 'India'),
  sale('2083-05-29', 'Bhaktapur Crafts', 20000),
  ...INVOICES.map((r) => ({ date: ashwin(r.day).bs, customer: r.customer, amount: net(r), vat: vatOf(r), country: 'Nepal' })),
]

/** A return is a sale below zero. It lowers the totals but is not an invoice. */
const INVOICED = SALES.filter((s) => s.amount > 0)
const RETURNED = SALES.filter((s) => s.amount < 0)
const FAILED = [1, 1, 0]
const NOT_SENT = 1

const byMonth = (value: (s: Sale) => number) => MONTHS.map((_, i) => sum(SALES.filter((s) => monthOf(s.date) === i).map(value)))
/** Totals by name, largest first. */
function grouped<T>(rows: T[], name: (row: T) => string, value: (row: T) => number) {
  const totals: Record<string, number> = {}
  for (const row of rows) totals[name(row)] = (totals[name(row)] ?? 0) + value(row)
  const sorted = Object.entries(totals).sort((a, b) => b[1] - a[1])
  return { labels: sorted.map((e) => e[0]), values: sorted.map((e) => e[1]) }
}
const chart = (kind: Chart['kind'], title: string, labels: string[], series: Series[], as: Format = 'rs', colors?: string[]): Chart => ({
  kind,
  title,
  labels,
  series,
  format: as,
  colors,
})
const count = (label: string, value = 0): Card => ({ label, value, format: 'int' })
const money = (label: string, value = 0, more: Partial<Card> = {}): Card => ({ label, value, format: 'rs', ...more })

const sales = byMonth((s) => s.amount)
const outputVat = byMonth((s) => s.vat)
const customers = grouped(
  SALES,
  (s) => s.customer,
  (s) => s.amount,
)
const countries = grouped(
  INVOICED,
  (s) => s.country,
  (s) => s.amount,
)
const taxable = sum(SALES.filter((s) => s.vat).map((s) => s.amount))
const perDay: Record<string, number> = {}
for (const s of INVOICED) perDay[s.date] = (perDay[s.date] ?? 0) + 1

const bought = [122000, 161000, 150000]
const inputVat = bought.map((n) => n * 0.13)
const payable = outputVat.map((n, i) => n - inputVat[i])

// Everyone gets the festival allowance in Ashwin, before Dashain.
const months = MONTHS.map((_, i) => SLIPS.map((slip) => ({ department: slip.department, ...payOf(slip, i === 2) })))
type Pay = (typeof months)[number][number]
const payroll = (value: (pay: Pay) => number) => months.map((slips) => sum(slips.map(value)))
const gross = payroll((pay) => pay.gross)
const netPay = payroll((pay) => pay.net)
const incomeTax = payroll((pay) => pay.tax)
const ssf = payroll((pay) => pay.ssf + pay.employerSsf)
const departments = grouped(
  months.flat(),
  (pay) => pay.department,
  (pay) => pay.gross,
)

type Off = { type: string; from: string; to: string }
const TAKEN: Off[] = [
  { type: 'Sick Leave', from: '2083-04-14', to: '2083-04-14' },
  { type: 'Substitute Leave', from: '2083-05-04', to: '2083-05-04' },
  { type: 'Home Leave', from: '2083-05-08', to: '2083-05-10' },
  ...LEAVES.filter((l) => l.status === 'Approved').map((l) => ({ type: l.type, from: ashwin(l.from).bs, to: ashwin(l.to).bs })),
]
const leaves = grouped(
  TAKEN,
  (l) => l.type,
  (l) => dates(l.from, l.to).length,
)
// Everyone is present on a working day, except for approved leave and one half day on Ashwin 20.
const LAST = ashwin(20).bs
const present = Object.fromEntries(
  dates(YEAR[0], LAST)
    .filter((d) => weekday(d) !== 6)
    .map((d) => [d, SLIPS.length - TAKEN.filter((l) => l.from <= d && d <= l.to).length - (d === LAST ? 1 : 0)]),
)

const synced = INVOICED.length - sum(FAILED) - NOT_SENT

export const SECTIONS: Section[] = [
  {
    title: 'Sales',
    cards: [
      money('Net Sales', sum(sales), { better: 'up', previous: 1433600, trend: sales }),
      money('Output VAT', sum(outputVat), { previous: 178380, trend: outputVat }),
      { ...count('Invoices', INVOICED.length), better: 'up', previous: 18 },
      money('Average Invoice', sum(sales) / INVOICED.length),
      money('Returns', -sum(RETURNED.map((s) => s.amount)), { tone: 'orange', note: 'Review' }),
      count('Cancelled Invoices'),
      { ...count('Invoices Without Buyer PAN', INVOICED.filter((s) => s.country !== 'Nepal').length), tone: 'orange', note: 'Review' },
    ],
    widgets: [
      chart('bar', 'Sales and Output VAT by Month', MONTHS, [
        { name: 'Net Sales', values: sales },
        { name: 'Output VAT', values: outputVat },
      ]),
      chart('ranking', 'Top Customers', customers.labels, [{ name: 'Net Sales', values: customers.values }]),
      chart(
        'donut',
        'Taxable vs Non-Taxable',
        ['Taxable', 'Non-Taxable', 'Excise'],
        [{ name: 'Amount', values: [taxable, sum(sales) - taxable, 0] }],
      ),
      chart('percentage', 'Sales by Country', countries.labels, [{ name: 'Net Sales', values: countries.values }]),
      { kind: 'heatmap', title: 'Invoices per Day', days: perDay },
    ],
  },
  {
    title: 'IRD CBMS',
    cards: [
      count('Synced', synced),
      { ...count('Failed', sum(FAILED)), tone: 'red', note: 'Resend' },
      { ...count('Not Sent', NOT_SENT), tone: 'orange', note: 'Pending' },
      { label: 'Success Rate', value: (synced * 100) / (synced + sum(FAILED)), format: 'percent' },
    ],
    widgets: [
      chart(
        'donut',
        'Sync Status',
        ['Synced', 'Failed', 'Not Sent'],
        [{ name: 'Invoices', values: [synced, sum(FAILED), NOT_SENT] }],
        'int',
        [GREEN, RED, COLORS[2]],
      ),
      chart('bar', 'Failures by Month', MONTHS, [{ name: 'Failed', values: FAILED }], 'int', [RED]),
    ],
  },
  {
    title: 'Purchases',
    cards: [
      money('Net Purchases', sum(bought), { previous: 381000, trend: bought }),
      money('Input VAT', sum(inputVat), { previous: 49530, trend: inputVat }),
      count('Imports'),
      money('From Non-VAT Suppliers'),
      count('PAN / Abbreviated Bills'),
      count('Excluded from IRD Register'),
      money('Returns'),
    ],
    widgets: [
      chart('bar', 'Purchases and Input VAT by Month', MONTHS, [
        { name: 'Net Purchases', values: bought },
        { name: 'Input VAT', values: inputVat },
      ]),
      chart('donut', 'Taxable vs Non-Taxable', ['Taxable', 'Non-Taxable', 'Excise'], [{ name: 'Amount', values: [sum(bought), 0, 0] }]),
      chart(
        'ranking',
        'Top Suppliers',
        ['Himal Distributors', 'Birgunj Wholesale', 'Valley Furniture', 'Koshi Hardware', 'Terai Grains'],
        [{ name: 'Net Purchases', values: [142000, 108000, 86000, 62000, 35000] }],
      ),
    ],
  },
  {
    title: 'VAT and TDS',
    cards: [
      money('Output VAT', sum(outputVat), { previous: 178380, trend: outputVat }),
      money('Input VAT', sum(inputVat), { previous: 49530, trend: inputVat }),
      money('Net VAT Payable', sum(payable), { previous: 128850, better: 'down', trend: payable, tone: 'red', note: 'Due' }),
      money('TDS Withheld on Purchases', 3900),
      money('Customer TDS Receivable', 2940),
    ],
    widgets: [
      chart('bar', 'VAT by Month', MONTHS, [
        { name: 'Output VAT', values: outputVat },
        { name: 'Input VAT', values: inputVat },
        { name: 'Net Payable', values: payable, line: true },
      ]),
    ],
  },
  {
    title: 'Payroll',
    cards: [
      money('Gross Pay', sum(gross), { previous: 1027000, trend: gross }),
      money('Net Pay', sum(netPay), { previous: 842000, trend: netPay }),
      money('Taxable Salary', sum(payroll((pay) => pay.taxable))),
      money('Income Tax Deducted', sum(incomeTax), { trend: incomeTax }),
      money('SSF Contributions', sum(ssf), { trend: ssf }),
      count('Active Employees', SLIPS.length),
    ],
    widgets: [
      chart('bar', 'Gross and Net Pay by Month', MONTHS, [
        { name: 'Gross Pay', values: gross },
        { name: 'Net Pay', values: netPay },
      ]),
      chart('line', 'Income Tax and SSF by Month', MONTHS, [
        { name: 'Income Tax', values: incomeTax },
        { name: 'SSF', values: ssf },
      ]),
      chart('donut', 'Salary Cost by Department', departments.labels, [{ name: 'Gross Pay', values: departments.values }]),
      chart('bar', 'Leave Taken by Type', leaves.labels, [{ name: 'Days', values: leaves.values }], 'float'),
      { kind: 'heatmap', title: 'Attendance per Day', days: present },
    ],
  },
  {
    title: 'Compliance',
    cards: [
      count('Customers Without PAN', 1),
      count('Suppliers Without PAN'),
      {
        label: 'Fiscal Year Elapsed',
        value: (dates(YEAR[0], ashwin(31).bs).length * 100) / YEAR.length,
        format: 'percent',
      },
    ],
    widgets: [chart('bar', 'Audit Log Changes by Month', MONTHS, [{ name: 'Changes', values: [48, 63, 71] }], 'int')],
  },
]

export const flagged = (card: Card) => (card.tone === 'red' || card.tone === 'orange') && card.value > 0
const isMonthly = (w: Widget) => 'labels' in w && w.labels === MONTHS
export const isEmpty = (w: Chart) => !w.series.some((s) => s.values.some(Boolean))

/** The cards and charts one section shows, chosen the way the app chooses them. */
export function viewOf({ cards, widgets }: Section) {
  const score = (c: Card) => (c.trend ? 2 : 0) + (c.previous ? 1 : 0)
  const top = cards
    .filter((c) => !flagged(c) || score(c))
    .sort((a, b) => score(b) - score(a))
    .slice(0, 4)
  const rest = cards.filter((c) => !top.includes(c) && !flagged(c))
  return {
    top: cards.filter((c) => top.includes(c)),
    widgets: rest.length ? [...widgets, { kind: 'figures', title: 'Other Figures', cards: rest } satisfies Figures] : widgets,
  }
}

const charts = SECTIONS.flatMap((s) => s.widgets).filter((w): w is Chart => 'series' in w)
const first = (title: string): Series => charts.find((w) => w.title === title)?.series[0] ?? { name: '', values: [] }
export const OVERVIEW = {
  top: SECTIONS.flatMap((s) => {
    const card = s.cards.find((c) => c.better && c.trend) ?? s.cards.find((c) => c.trend)
    return card ? [{ card, section: s.title }] : []
  }),
  widgets: [
    chart('bar', 'Money In and Out', MONTHS, [
      first('Sales and Output VAT by Month'),
      first('Purchases and Input VAT by Month'),
      first('Gross and Net Pay by Month'),
    ]),
    ...charts.filter((w) => w.kind === 'ranking' || (w.kind === 'donut' && w.colors)),
  ],
}

/** Rows of three: a month chart takes two, a breakdown one, a calendar the whole row. */
export function layout(widgets: Widget[]) {
  const width = (w: Widget) => {
    if (w.kind === 'heatmap') return 3
    if (w.kind === 'figures') return w.cards.length > 3 ? 2 : 1
    return w.kind === 'percentage' || isMonthly(w) ? 2 : 1
  }
  const queue = [...widgets]
  const placed: { widget: Widget; span: number }[] = []
  while (queue.length) {
    let room = 3
    while (room) {
      const i = queue.findIndex((w) => width(w) <= room)
      if (i < 0) break
      const [widget] = queue.splice(i, 1)
      placed.push({ widget, span: width(widget) })
      room -= width(widget)
    }
    placed[placed.length - 1].span += room
  }
  return placed
}

const WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
/** The line under a chart's title. */
export function insight(w: Widget) {
  if (w.kind === 'figures') return ''
  if (w.kind === 'heatmap') {
    const totals = WEEK.map((_, day) => sum(Object.keys(w.days).map((d) => (weekday(d) === day ? w.days[d] : 0))))
    return `${Object.keys(w.days).length} active days, busiest on ${WEEK[totals.indexOf(Math.max(...totals))]}`
  }
  if (isEmpty(w)) return ''
  const { values } = w.series[0]
  const top = Math.max(...values)
  if (w.kind === 'ranking') return `Top 3 make ${share(sum(values.slice(0, 3)), values)}% of the total`
  if (w.kind === 'donut' || w.kind === 'percentage') return `${w.labels[values.indexOf(top)]} is ${share(top, values)}%`
  if (!top) return ''
  if (!isMonthly(w)) return `${format(sum(values), w.format)} in total`
  return `Highest in ${w.labels[values.indexOf(top)].split(' ')[0]}, ${w.format === 'rs' ? `Rs ${short(top)}` : format(top, w.format)}`
}
