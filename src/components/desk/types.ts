import type { FeatureKey } from './data'

// The shape of a form, list or report, close to how the app describes its own.

/** Classes that bring a column in once its screen is wide enough. */
export const from = {
  sm: 'hidden @min-[480px]:table-cell',
  md: 'hidden @min-[560px]:table-cell',
  lg: 'hidden @min-[640px]:table-cell',
  xl: 'hidden @min-[720px]:table-cell',
}

export type Field = {
  label: string
  value?: string
  reqd?: boolean
  /** Read-only, as on a submitted record. */
  ro?: boolean
  link?: boolean
  help?: string
  type?: 'date' | 'select' | 'check' | 'area'
  day?: number
  /** The one date a visitor can change; its picker starts open. */
  picker?: boolean
}
export type Grid = {
  label?: string
  cols: { label: string; reqd?: boolean; right?: boolean; strong?: boolean; from?: string }[]
  rows: string[][]
  download?: boolean
}
export type Section = {
  title?: string
  /** `closed` sections start folded, `open` ones can be folded. */
  fold?: 'open' | 'closed'
  cols?: Field[][]
  grids?: Grid[]
  balances?: { head: string[]; rows: string[][] }
  links?: string[]
  reports?: string[]
}
export type PillTone = 'gray' | 'blue' | 'green' | 'red' | 'yellow' | 'orange'
export type Form = {
  module: string
  list: string
  name: string
  title: string
  status: string
  notice?: string
  actions: string[]
  primary?: string
  start?: number
  tabs: { label: string; sections: Section[] }[]
  activity?: [string, string][]
}

type Cell = string
export type Col = { key: string; label: string; type?: 'title' | 'pill' | 'money' | 'link' | 'open'; from?: string; width?: string }
export type Table = {
  kind: 'list' | 'report'
  module?: string
  title: string
  actions: string[]
  primary?: string
  /** Filter label to the row key it looks in. */
  filters: [string, string][]
  filled?: Record<string, string>
  cols: Col[]
  rows: Record<string, Cell>[]
  summary?: { label: string; value: string; tone?: 'blue' | 'green' }[]
  opens: FeatureKey
  /** Read records lose their bold title in the app's lists. */
  seen?: boolean
  total?: boolean
}

const statusTones: Record<string, PillTone> = {
  Paid: 'green',
  Unpaid: 'orange',
  'Partly Paid': 'yellow',
  Approved: 'green',
  Open: 'orange',
  Present: 'green',
  'Half Day': 'orange',
  'Not Saved': 'orange',
  Submitted: 'blue',
  Success: 'green',
  Uploaded: 'green',
  Processed: 'green',
  Converted: 'green',
  Quotation: 'blue',
  Enabled: 'blue',
}
export const toneOf = (status: string): PillTone => statusTones[status] ?? 'gray'
