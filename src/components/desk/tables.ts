import type { Calendar } from '../../lib/calendar'
import { ashwin, COMPANY, type FeatureKey, num, rs } from './data'
import { SLIPS, STRUCTURE } from './payroll'
import { ATTENDANCE, CBMS, DEALS, fileOf, INVOICES, ITEMS, LEAVES, net, PAPERS, PUNCHES, totalOf, vatOf } from './records'
import { type Col, from, type Table } from './types'

// Columns, filters and buttons are copied from the app's own lists and reports.

const LIST = ['List View', 'refresh', 'more']
const PERSON: Col = { key: 'title', label: 'Employee Name', type: 'title' }
const STATUS: Col = { key: 'status', label: 'Status', type: 'pill' }
const ID: Col = { key: 'id', label: 'ID', from: from.lg }
const PEOPLE: [string, string][] = [
  ['ID', 'id'],
  ['Employee', 'employee'],
  ['Employee Name', 'title'],
]
const TIMES = ['16:42', '11:08', '17:25', '10:31', '14:05', '12:50', '15:16', '09:47']

export function tableOf(feature: FeatureKey, calendar: Calendar): Table {
  const date = (day: number) => ashwin(day)[calendar]
  switch (feature) {
    case 'payroll':
      return {
        kind: 'list',
        module: 'Payroll',
        title: 'Salary Slip',
        actions: LIST,
        primary: 'Add Salary Slip',
        opens: 'payroll',
        filters: [...PEOPLE, ['Company', 'company'], ['Department', 'department'], ['Salary Structure', 'structure']],
        cols: [PERSON, STATUS, { key: 'employee', label: 'Employee', from: from.sm }, ID],
        rows: SLIPS.map((s) => ({
          id: s.id,
          title: s.name,
          status: 'Submitted',
          employee: s.employee,
          company: COMPANY,
          department: s.department,
          structure: STRUCTURE,
        })),
      }
    case 'hr':
      return {
        kind: 'list',
        module: 'HR',
        title: 'Leave Application',
        actions: LIST,
        primary: 'Add Leave Application',
        opens: 'hr',
        filters: [...PEOPLE, ['Leave Type', 'type'], ['Status', 'status']],
        cols: [PERSON, STATUS, { key: 'from', label: 'From Date', from: from.sm }, ID],
        rows: LEAVES.map((l) => ({ id: l.id, title: l.name, status: l.status, employee: l.employee, type: l.type, from: date(l.from) })),
      }
    case 'dates':
      return {
        kind: 'list',
        module: 'HR',
        title: 'Attendance',
        actions: ['Mark Attendance', ...LIST],
        primary: 'Add Attendance',
        opens: 'dates',
        filters: [...PEOPLE, ['Status', 'status']],
        cols: [PERSON, STATUS, { key: 'date', label: 'Attendance Date', from: from.sm }, ID],
        rows: ATTENDANCE.slice(1).map((a) => ({ id: a.id, title: a.name, status: a.status, employee: a.employee, date: date(a.day) })),
      }
    case 'billing':
    case 'cbms': {
      const cbms = feature === 'cbms'
      return {
        kind: 'list',
        module: 'Accounting',
        title: 'Sales Invoice',
        actions: ['List View', 'Bulk Update Nepali Dates', 'refresh', 'more'],
        primary: 'Add Sales Invoice',
        opens: 'billing',
        seen: true,
        filters: [
          ['ID', 'id'],
          ['Title', 'title'],
          ['Customer', 'title'],
          ['Company', 'company'],
          [cbms ? 'CBMS Status' : 'Status', 'status'],
        ],
        cols: [
          { key: 'title', label: 'Title', type: 'title' },
          cbms ? { ...STATUS, label: 'CBMS Status' } : STATUS,
          cbms
            ? { key: 'response', label: 'CBMS Response', from: from.md }
            : { key: 'total', label: 'Grand Total', type: 'money', from: from.sm },
          cbms ? { ...ID, from: from.xl } : ID,
        ],
        rows: INVOICES.map((r) => ({
          id: r.id,
          title: r.customer,
          company: COMPANY,
          status: cbms ? CBMS.status : r.status,
          response: CBMS.response,
          total: rs(totalOf(r)),
        })),
      }
    }
    case 'analytics':
      return {
        kind: 'report',
        module: 'Nepal Compliance',
        title: 'Party-wise Sales Register',
        actions: ['Actions', 'refresh', 'more'],
        opens: 'billing',
        total: true,
        filters: ['company', 'from', 'to', 'Customer'].map((f) => [f, f]),
        filled: { company: COMPANY, from: date(1), to: date(31) },
        cols: [
          { key: 'party', label: 'Customer', type: 'link', width: '11rem' },
          { key: 'pan', label: 'PAN', type: 'money', width: '7rem' },
          { key: 'taxable', label: 'Taxable Sales', type: 'money', width: '8rem' },
          { key: 'exempt', label: 'Non-Taxable Sales', type: 'money', width: '8rem' },
          { key: 'vat', label: 'VAT', type: 'money', width: '7rem' },
          { key: 'total', label: 'Total', type: 'money', width: '8rem' },
        ],
        rows: [...INVOICES]
          .sort((a, b) => totalOf(b) - totalOf(a))
          .map((r) => ({
            id: r.id,
            party: r.customer,
            pan: r.pan,
            taxable: num(r.exempt ? 0 : net(r), 3),
            exempt: num(r.exempt ? net(r) : 0, 3),
            vat: num(vatOf(r), 3),
            total: num(totalOf(r), 3),
          })),
      }
    case 'biometric':
      return {
        kind: 'list',
        module: 'Nepal Compliance',
        title: 'Attendance Device Log',
        actions: LIST,
        opens: 'biometric',
        filters: [
          ['ID', 'id'],
          ['Device', 'device'],
          ['Device User ID', 'title'],
          ['Status', 'status'],
        ],
        cols: [
          { key: 'title', label: 'Device User ID', type: 'title' },
          STATUS,
          { key: 'device', label: 'Device', from: from.sm },
          { key: 'time', label: 'Punch Time', from: from.md },
          { key: 'type', label: 'Log Type', from: from.lg },
          { ...ID, from: from.xl },
        ],
        rows: PUNCHES.map((p) => ({
          id: p.id,
          title: p.user,
          status: 'Processed',
          device: p.device,
          time: `${date(20)} ${p.time}`,
          type: p.type,
        })),
      }
    case 'certification':
      return {
        kind: 'list',
        module: 'Nepal Compliance',
        title: 'IRD Certification',
        actions: LIST,
        opens: 'certification',
        filters: [
          ['Document', 'title'],
          ['Group', 'group'],
          ['Status', 'status'],
        ],
        cols: [
          { key: 'title', label: 'Document', type: 'title' },
          STATUS,
          { key: 'group', label: 'Group', from: from.md },
          { key: 'file', label: 'File', from: from.lg },
        ],
        rows: PAPERS.flatMap((p) =>
          p.docs.map(([name, english]) => ({ id: english, title: name, status: 'Uploaded', group: p.group, file: fileOf(english) })),
        ),
      }
    case 'crm':
      return {
        kind: 'list',
        module: 'CRM',
        title: 'Opportunity',
        actions: LIST,
        primary: 'Add Opportunity',
        opens: 'crm',
        filters: [
          ['ID', 'id'],
          ['Party', 'title'],
          ['Sales Stage', 'stage'],
          ['Status', 'status'],
        ],
        cols: [
          { key: 'title', label: 'Title', type: 'title' },
          STATUS,
          { key: 'stage', label: 'Sales Stage', from: from.md },
          { key: 'amount', label: 'Opportunity Amount', type: 'money', from: from.sm },
          { ...ID, from: from.xl },
        ],
        rows: DEALS.map((d) => ({ id: d.id, title: d.party, stage: d.stage, status: d.status, amount: rs(d.amount) })),
      }
    case 'stock': {
      const left = (i: (typeof ITEMS)[number]) => i.opening + i.bought - i.sold
      return {
        kind: 'report',
        module: 'Stock',
        title: 'Stock Balance',
        actions: ['Actions', 'refresh', 'more'],
        opens: 'stock',
        filters: ['company', 'from', 'to', 'Item Group', 'Item', 'Warehouse'].map((f) => [f, f]),
        filled: { company: COMPANY, from: date(1), to: date(31), Warehouse: 'Stores - AT' },
        summary: [
          { label: 'Items', value: `${ITEMS.length}`, tone: 'blue' },
          {
            label: 'Balance Value',
            value: rs(
              ITEMS.reduce((sum, i) => sum + left(i) * i.cost, 0),
              0,
            ),
          },
          { label: 'Out of Stock', value: '0', tone: 'green' },
        ],
        cols: [
          { key: 'id', label: 'Item', type: 'link', width: '8rem' },
          { key: 'group', label: 'Item Group', width: '7rem' },
          { key: 'opening', label: 'Opening Qty', type: 'money', width: '6.5rem' },
          { key: 'in', label: 'In Qty', type: 'money', width: '5rem' },
          { key: 'out', label: 'Out Qty', type: 'money', width: '5rem' },
          { key: 'left', label: 'Balance Qty', type: 'money', width: '6rem' },
          { key: 'value', label: 'Balance Value', type: 'money', width: '8rem' },
        ],
        rows: ITEMS.map((i) => ({
          id: i.id,
          group: i.group,
          opening: num(i.opening, 0),
          in: num(i.bought, 0),
          out: num(i.sold, 0),
          left: num(left(i), 0),
          value: num(left(i) * i.cost),
        })),
      }
    }
    case 'audit':
      return {
        kind: 'report',
        title: 'Audit Trail',
        actions: ['Actions', 'refresh', 'more'],
        opens: 'audit',
        filters: ['Company', 'Report', 'Period', 'User', 'DocType'].map((f) => [f, f]),
        filled: { Company: COMPANY, Report: 'Detail Report', Period: 'This Month' },
        cols: [
          { key: 'time', label: 'Date and Time', width: '10.5rem' },
          { key: 'type', label: 'DocType', width: '7rem' },
          { key: 'id', label: 'Document Name', type: 'open', width: '11rem' },
          { key: 'made', label: 'Creation Date', width: '7rem' },
          { key: 'posted', label: 'Posting Date', width: '7rem' },
          { key: 'side', label: 'Party Type', width: '6.5rem' },
          { key: 'party', label: 'Party Name', width: '10.5rem' },
          { key: 'amount', label: 'Amount', type: 'money', width: '6.5rem' },
          { key: 'by', label: 'Created By', width: '7.5rem' },
        ],
        rows: INVOICES.map((r, i) => ({
          id: r.id,
          time: `${ashwin(r.day).bs} ${TIMES[i]}:12`,
          type: 'Sales Invoice',
          made: date(r.day),
          posted: date(r.day),
          side: 'Customer',
          party: r.customer,
          amount: num(totalOf(r)),
          by: i % 3 ? 'Sita Gurung' : 'Ram Bahadur',
        })),
      }
    case 'accounting': {
      const rows = [...INVOICES].reverse()
      const taxable = rows.filter((r) => !r.exempt).length
      return {
        kind: 'report',
        module: 'Accounting',
        title: 'Sales Register IRD',
        actions: ['Download IRD Format', 'Actions', 'refresh', 'more'],
        opens: 'billing',
        total: true,
        filters: ['company', 'आर्थिक वर्ष', 'month', 'from', 'to', 'ग्राहक', 'बीजक नं.', 'Error Type'].map((f) => [f, f]),
        filled: { company: COMPANY, month: 'आश्विन २०८३', from: date(1), to: date(31) },
        summary: [
          { label: 'Total Sales', value: `${rows.length}`, tone: 'blue' },
          { label: 'कर छुटको बिक्री', value: `${rows.length - taxable}` },
          { label: 'करयोग्य बिक्री', value: `${taxable}`, tone: 'blue' },
          { label: 'निकासी', value: '0' },
          { label: 'Zero Value Sales', value: '0' },
          { label: 'Invoices With Errors', value: '0', tone: 'green' },
        ],
        cols: [
          { key: 'date', label: 'मिति', width: '7rem' },
          { key: 'id', label: 'बीजक नं.', type: 'link', width: '11rem' },
          { key: 'party', label: 'खरिदकर्ताको नाम', width: '10.5rem' },
          { key: 'pan', label: 'खरिदकर्ताको स्थायी लेखा नम्बर', type: 'money', width: '6.5rem' },
          { key: 'total', label: 'जम्मा बिक्री / निकासी (रु)', type: 'money', width: '7rem' },
          { key: 'exempt', label: 'स्थानीय कर छुटको बिक्री (रु)', type: 'money', width: '7rem' },
          { key: 'taxable', label: 'करयोग्य बिक्री मूल्य (रु)', type: 'money', width: '7rem' },
          { key: 'vat', label: 'करयोग्य बिक्री कर (रु)', type: 'money', width: '6.5rem' },
        ],
        rows: rows.map((r) => ({
          id: r.id,
          date: date(r.day),
          party: r.customer,
          pan: r.pan,
          total: num(totalOf(r), 3),
          exempt: num(r.exempt ? net(r) : 0, 3),
          taxable: num(r.exempt ? 0 : net(r), 3),
          vat: num(vatOf(r), 3),
        })),
      }
    }
  }
}
