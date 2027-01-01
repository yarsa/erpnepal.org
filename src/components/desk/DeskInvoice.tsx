import { DeskRecord } from './DeskRecord'
import { ashwin, type FeatureKey, num, rs } from './data'
import { day, inWords, link, ro, tick } from './forms'
import { CBMS, INVOICES, type Invoice, net, totalOf, vatOf } from './records'
import { type Form, from, type Section } from './types'

function invoiceForm(r: Invoice, audit: boolean): Form {
  const total = totalOf(r)
  const due = r.status === 'Paid' ? 0 : r.status === 'Partly Paid' ? total / 2 : total
  const dueDay = Math.min(r.day + 7, 31)
  const details: Section[] = [
    {
      cols: [
        [
          link('Customer', r.customer),
          ro('CBMS Status', CBMS.status),
          ro('CBMS Response', CBMS.response),
          ...(r.pan ? [ro('Tax Id', r.pan)] : []),
          ro('Company Tax ID', '601000099'),
        ],
        [day('Posting Date', r.day, true), ro('Posting Time', '14:22:18'), day('Payment Due Date', dueDay, true)],
        [
          tick('Include Payment (POS)'),
          tick('Is Return (Credit Note)'),
          tick('Is Rate Adjustment Entry (Debit Note)', false, 'Issue a debit note with 0 qty against an existing Sales Invoice'),
        ],
      ],
    },
    { title: 'Accounting Dimensions', fold: 'closed', cols: [[link('Cost Center', 'Main - AT')], []] },
    {
      title: 'Currency and Price List',
      fold: 'closed',
      cols: [
        [link('Currency', 'NPR', true), ro('Exchange Rate', '1', true)],
        [link('Price List', 'Standard Selling', true), link('Price List Currency', 'NPR', true)],
      ],
    },
    {
      title: 'Items',
      cols: [[tick('Update Stock')]],
      grids: [
        {
          label: 'Items',
          download: true,
          cols: [
            { label: 'No.', from: from.sm },
            { label: 'Item', strong: true },
            { label: 'Quantity', right: true, strong: true },
            { label: 'Rate (NPR)', reqd: true, right: true, strong: true, from: from.md },
            { label: 'Amount (NPR)', reqd: true, right: true, strong: true },
          ],
          rows: [['1', r.item, num(r.qty, 0), rs(r.rate), rs(net(r))]],
        },
      ],
    },
    { cols: [[ro('Total Quantity', num(r.qty, 0))], [ro('Total (NPR)', rs(net(r)))]] },
    ...(r.exempt
      ? []
      : [
          {
            title: 'Taxes and Charges',
            cols: [[link('Sales Taxes and Charges Template', 'Nepal Tax')], []],
            grids: [
              {
                label: 'Sales Taxes and Charges',
                cols: [
                  { label: 'No.', from: from.sm },
                  { label: 'Type', reqd: true, strong: true },
                  { label: 'Account Head', reqd: true, strong: true, from: from.md },
                  { label: 'Tax Rate', right: true, from: from.md },
                  { label: 'Amount (NPR)', right: true },
                  { label: 'Total (NPR)', right: true, from: from.lg },
                ],
                rows: [['1', 'On Net Total', 'VAT - AT', '13', rs(vatOf(r)), rs(total)]],
              },
            ],
          } satisfies Section,
        ]),
    {
      title: 'Taxable Summary',
      cols: [
        [
          ro('Taxable Amount', rs(r.exempt ? 0 : net(r))),
          { ...ro('Excise Duty', rs(0)), help: 'Included in item rates' },
          ro('Non-Taxable Amount', rs(r.exempt ? net(r) : 0)),
        ],
        [
          ro('13% VAT', rs(vatOf(r))),
          ro('Bill Total', rs(total)),
          tick('Receive Without TDS', false, 'Customer paid in full'),
          ro('Subtotal', rs(net(r))),
        ],
      ],
    },
    {
      title: 'Totals',
      cols: [
        [],
        [
          ro('Grand Total (NPR)', rs(total), true),
          ro('Rounded Total (NPR)', rs(Math.round(total))),
          ro('In Words (NPR)', inWords(total)),
          ro('Outstanding Amount (NPR)', rs(due)),
        ],
      ],
    },
    {
      title: 'Additional Discount',
      fold: 'closed',
      cols: [[ro('Apply Additional Discount On', 'Grand Total')], [ro('Additional Discount Amount (NPR)', rs(0))]],
    },
  ]
  return {
    module: 'Accounting',
    list: 'Sales Invoice',
    name: r.id,
    title: r.customer,
    status: r.status,
    actions: ['View', 'Create', 'print', 'prev', 'next', 'more'],
    tabs: [
      { label: 'Details', sections: audit ? [{ cols: [[link('Customer', r.customer)], [day('Posting Date', r.day, true)]] }] : details },
      { label: 'Payments', sections: [{ title: 'Advance Payments', cols: [[tick('Allocate Advances Automatically (FIFO)')]] }] },
      {
        label: 'Address & Contact',
        sections: [
          {
            title: 'Billing Address',
            cols: [[link('Customer Address', `${r.customer}-Billing`), ro('Address', 'Kathmandu, Nepal')], [link('Territory', 'Nepal')]],
          },
        ],
      },
      {
        label: 'Terms',
        sections: [
          {
            title: 'Payment Terms',
            grids: [
              {
                label: 'Payment Schedule',
                cols: [
                  { label: 'No.', from: from.sm },
                  { label: 'Due Date', reqd: true },
                  { label: 'Invoice Portion', right: true, from: from.md },
                  { label: 'Payment Amount (NPR)', right: true },
                ],
                rows: [['1', ashwin(dueDay).bs, '100%', rs(total)]],
              },
            ],
          },
        ],
      },
      { label: 'More Info', sections: [{ title: 'Additional Info', cols: [[ro('Status', r.status)], [ro('Remarks', 'No Remarks')]] }] },
      {
        label: 'Connections',
        sections: [
          { title: 'Payment', links: ['Payment Entry', 'Payment Request'] },
          { title: 'Returns', links: ['Sales Invoice'] },
        ],
      },
    ],
    activity: audit
      ? [
          [`Administrator changed the value of CBMS Status from Pending to ${CBMS.status}`, '3 minutes ago'],
          ['Sita Gurung submitted this document', '4 minutes ago'],
          [`Sita Gurung changed the value of Quantity from ${r.qty + 1} to ${r.qty} in row #1`, '6 minutes ago'],
          ['Sita Gurung created this', '9 minutes ago'],
        ]
      : [
          ['You submitted this document', '4 minutes ago'],
          ['You created this', '9 minutes ago'],
        ],
  }
}

/** A Sales Invoice, or the same invoice reduced to its history for the audit trail. */
export default function DeskInvoice({ feature, at }: { feature: FeatureKey; at: number }) {
  return <DeskRecord feature={feature} at={at} count={INVOICES.length} form={invoiceForm(INVOICES[at], feature === 'audit')} />
}
