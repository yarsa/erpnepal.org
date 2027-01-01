import { SLIPS } from './payroll'

export type Invoice = {
  id: string
  customer: string
  pan: string
  day: number
  item: string
  qty: number
  rate: number
  exempt: boolean
  status: string
}
const invoice = (
  n: number,
  customer: string,
  pan: string,
  day: number,
  item: string,
  qty: number,
  rate: number,
  status: string,
  more: Partial<Invoice> = {},
): Invoice => ({ id: `ACC-SINV-2083-000${n}`, customer, pan, day, item, qty, rate, status, exempt: false, ...more })

export const INVOICES: Invoice[] = [
  invoice(43, 'Lumbini Agro', '601000005', 24, 'Water Pump', 6, 25000, 'Unpaid'),
  invoice(42, 'Demo Traders', '601000007', 20, 'Office Chair', 4, 2500, 'Paid'),
  invoice(41, 'Bhaktapur Crafts', '601000008', 15, 'Desk Lamp', 20, 1500, 'Paid'),
  invoice(40, 'Chitwan Dairy', '601000006', 12, 'Deep Freezer', 5, 30000, 'Partly Paid'),
  invoice(39, 'Pokhara Retail', '601000004', 9, 'Office Desk', 10, 11500, 'Paid'),
  invoice(38, 'Everest Foods', '601000002', 8, 'Rice Cooker', 8, 3500, 'Paid'),
  invoice(37, 'Kathmandu Supplies', '601000003', 5, 'Laptop', 3, 46000, 'Unpaid'),
  invoice(36, 'Sagarmatha Trading', '601000001', 3, 'Rice, 50 kg', 20, 2900, 'Paid', { exempt: true }),
]
export const net = (r: Invoice) => r.qty * r.rate
export const vatOf = (r: Invoice) => (r.exempt ? 0 : net(r) * 0.13)
export const totalOf = (r: Invoice) => net(r) + vatOf(r)
export const CBMS = { status: 'Success', response: '200 - Invoice successfully recorded in CBMS' }

const leave = (n: number, e: number, name: string, type: string, from: number, to: number, status: string, reason: string) => ({
  id: `HR-LAP-2083-${String(n).padStart(5, '0')}`,
  employee: `HR-EMP-0000${e}`,
  name,
  type,
  from,
  to,
  status,
  reason,
})
export const LEAVES = [
  leave(12, 2, 'Aarav Shrestha', 'Sick Leave', 11, 11, 'Approved', 'Fever'),
  leave(11, 3, 'Sita Gurung', 'Home Leave', 25, 27, 'Open', 'Going home before Dashain'),
  leave(10, 5, 'Maya Tamang', 'Home Leave', 8, 9, 'Approved', 'Family event'),
  leave(9, 4, 'Bikash Thapa', 'Sick Leave', 2, 3, 'Approved', 'Dental treatment'),
]

export const departmentOf = (employee: string) => SLIPS.find((s) => s.employee === employee)?.department ?? ''

const attended = (n: number, e: number, name: string, day: number, status: string) => ({
  id: `HR-ATT-2083-00${n}`,
  employee: `HR-EMP-0000${e}`,
  name,
  day,
  status,
})
/** The first one is the new, unsaved form; the list starts after it. */
export const ATTENDANCE = [
  attended(218, 2, 'Aarav Shrestha', 20, 'Present'),
  attended(217, 3, 'Sita Gurung', 20, 'Present'),
  attended(216, 4, 'Bikash Thapa', 20, 'Half Day'),
  attended(215, 5, 'Maya Tamang', 20, 'Present'),
  attended(214, 6, 'Ram Bahadur', 20, 'Present'),
  attended(213, 2, 'Aarav Shrestha', 19, 'Present'),
  attended(212, 3, 'Sita Gurung', 19, 'Present'),
]

const deal = (n: number, party: string, amount: number, stage: string, chance: number, day: number, status: string) => ({
  id: `CRM-OPP-2083-000${n}`,
  party,
  amount,
  stage,
  chance,
  day,
  status,
})
export const DEALS = [
  deal(18, 'Janakpur Textiles', 350000, 'Negotiation/Review', 100, 22, 'Converted'),
  deal(17, 'Lumbini Agro', 180000, 'Proposal/Price Quote', 70, 28, 'Quotation'),
  deal(16, 'Ilam Tea House', 95000, 'Negotiation/Review', 100, 18, 'Converted'),
  deal(15, 'Pokhara Retail', 240000, 'Needs Analysis', 50, 30, 'Open'),
  deal(14, 'Dharan Stores', 60000, 'Negotiation/Review', 100, 10, 'Converted'),
]

const item = (name: string, group: string, opening: number, bought: number, sold: number, cost: number, price: number) => ({
  id: name,
  group,
  opening,
  bought,
  sold,
  cost,
  price,
})
/** Quantities sold follow the month's sales invoices. */
export const ITEMS = [
  item('Laptop', 'Electronics', 5, 1, 3, 38000, 46000),
  item('Office Chair', 'Furniture', 4, 16, 4, 2000, 2500),
  item('Deep Freezer', 'Appliances', 6, 2, 5, 24000, 30000),
  item('Water Pump', 'Hardware', 9, 1, 6, 20000, 25000),
  item('Desk Lamp', 'Furniture', 16, 12, 20, 1000, 1500),
  item('Office Desk', 'Furniture', 16, 0, 10, 8500, 11500),
  item('Rice Cooker', 'Appliances', 15, 0, 8, 2600, 3500),
  item('Rice, 50 kg', 'Grocery', 45, 0, 20, 2500, 2900),
]

export const DEVICES = [
  { name: 'Kathmandu Office', ip: '192.168.1.201' },
  { name: 'Pokhara Branch', ip: '192.168.10.201' },
]
export const PUNCHES = [
  'kk3hl2mm7c',
  'kk3nhpigeb',
  'kk3obhoojb',
  'kk3a427uk9',
  'kk2dr0g7pd',
  'kk21h8b9vo',
  'kk2lc05bp0',
  'kk2vpcig3f',
  'kk2amsvaot',
  'kk1ebuonhq',
].map((id, i) => ({
  id,
  user: `${106 - (i % 5)}`,
  device: DEVICES[i % 5 < 2 ? 1 : 0].name,
  type: i < 5 ? 'OUT' : 'IN',
  time: i < 5 ? `17:0${8 - i}` : `09:5${9 - i + 4}`,
}))

/** The documents IRD asks for, as the app lists them. */
const papers = (group: string, hint: string, docs: [string, string][]) => ({ group, hint, docs })
export const PAPERS = [
  papers('Applicant', 'Your application and registration papers', [
    ['स्थायी लेखा नम्बर', 'PAN number'],
    ['अनूसूचि ३ अनुसारको निवेदन', 'Application under Schedule 3'],
    ['अनूसूचि २', 'Schedule 2'],
    ['कम्पनी वा फर्म दर्ता प्रमाणपत्रको प्रतिलिपी', 'Company registration'],
    ['कर चुक्ता प्रमाणपत्रको प्रतिलिपी', 'Tax clearance'],
  ]),
  papers('Software Outputs', 'Printouts and reports from this system, made with the test data', [
    ['Tax Invoice / Invoice', 'Tax invoice'],
    ['बीजकको Reprint गरिएको प्रति', 'Reprinted invoice'],
    ['VAT Sales Register / Sales Report', 'VAT sales register'],
    ['रद्ध बीजकको प्रति', 'Cancelled invoice'],
    ['Audit Trail Report', 'Audit trail report'],
    ['CBMS Test Server Materialized View Report', 'Materialized report'],
  ]),
  papers('Controls and Manuals', 'How data is backed up, guarded and documented', [
    ['Data Backup व्यवस्था', 'Data backup'],
    ['User Manual', 'User manual'],
    ['System Architecture Design', 'System architecture'],
  ]),
]
export const fileOf = (english: string) => `${english.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.pdf`

/** Where a table row leads: its index in the list its form reads. */
export function indexOf(id: string) {
  for (const list of [INVOICES, SLIPS, LEAVES, ATTENDANCE, DEALS, ITEMS]) {
    const i = list.findIndex((r) => r.id === id)
    if (i >= 0) return i
  }
  return 0
}
