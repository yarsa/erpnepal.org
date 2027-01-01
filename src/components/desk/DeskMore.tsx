import { DeskBiometric } from './DeskBiometric'
import { DeskCertification } from './DeskCertification'
import { DeskRecord } from './DeskRecord'
import { type FeatureKey, num, rs } from './data'
import { day, link, ro, tick } from './forms'
import { DEALS, ITEMS } from './records'
import type { Form } from './types'

const HEAD = ['print', 'prev', 'next', 'more']
function dealForm(i: number): Form {
  const d = DEALS[i]
  return {
    module: 'CRM',
    list: 'Opportunity',
    name: d.id,
    title: d.party,
    status: d.status,
    actions: ['Create', ...HEAD],
    tabs: [
      {
        label: 'Details',
        sections: [
          {
            cols: [
              [ro('Opportunity From', 'Customer', true), link('Party', d.party, true), ro('Opportunity Type', 'Sales')],
              [ro('Status', d.status, true), link('Opportunity Owner', 'Sita Gurung'), link('Sales Stage', d.stage)],
              [day('Expected Closing Date', d.day), ro('Probability (%)', `${d.chance}`)],
            ],
          },
          { title: 'Opportunity Value', cols: [[link('Currency', 'NPR')], [ro('Opportunity Amount (NPR)', rs(d.amount))]] },
          { title: 'Organization', fold: 'closed', cols: [[link('Territory', 'Nepal')], [link('Customer Group', 'Commercial')]] },
        ],
      },
      { label: 'Contacts', sections: [{ cols: [[link('Contact Person', `${d.party} Office`)], [ro('City', 'Kathmandu')]] }] },
      { label: 'Connections', sections: [{ links: ['Quotation', 'Request for Quotation', 'Supplier Quotation'] }] },
    ],
    activity: [
      [`Sita Gurung changed the value of Sales Stage to ${d.stage}`, '2 hours ago'],
      ['Sita Gurung created this', '3 days ago'],
    ],
  }
}

function itemForm(i: number): Form {
  const item = ITEMS[i]
  const left = item.opening + item.bought - item.sold
  return {
    module: 'Stock',
    list: 'Item',
    name: item.id,
    title: item.id,
    status: 'Enabled',
    actions: ['View', 'Actions', ...HEAD],
    tabs: [
      {
        label: 'Details',
        sections: [
          {
            title: 'Stock Levels',
            fold: 'open',
            balances: {
              head: ['Warehouse', 'Opening Qty', 'In Qty', 'Out Qty', 'Balance Qty'],
              rows: [['Stores - AT', ...[item.opening, item.bought, item.sold, left].map((n) => num(n, 0))]],
            },
          },
          {
            cols: [
              [ro('Item Code', item.id, true), link('Item Group', item.group, true), link('Default Unit of Measure', 'Nos', true)],
              [tick('Maintain Stock', true), ro('Valuation Rate (NPR)', rs(item.cost)), ro('Standard Selling Rate (NPR)', rs(item.price))],
            ],
          },
        ],
      },
      {
        label: 'Tax',
        sections: [{ cols: [[link('Item Tax Template', item.group === 'Grocery' ? 'VAT Exempt - AT' : 'Nepal Tax - AT')], []] }],
      },
      { label: 'Connections', sections: [{ links: ['Sales Invoice', 'Purchase Invoice', 'Stock Entry'] }] },
    ],
    activity: [['You created this', 'last month']],
  }
}

/** The pages that open less often, kept together so they load as one. */
export default function DeskMore({ feature, at }: { feature: FeatureKey; at: number }) {
  if (feature === 'biometric') return <DeskBiometric />
  if (feature === 'certification') return <DeskCertification />
  if (feature === 'crm') return <DeskRecord feature={feature} at={at} count={DEALS.length} form={dealForm(at)} />
  return <DeskRecord feature={feature} at={at} count={ITEMS.length} form={itemForm(at)} />
}
