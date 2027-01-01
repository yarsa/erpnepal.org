import type { Calendar } from '../../lib/calendar'

// Demo data for one company and one month, Ashwin 2083. Every screen reads it, so the totals agree.
// The other records are in records.ts.
export const COMPANY = 'ABC Traders'

export type FeatureKey =
  | 'accounting'
  | 'analytics'
  | 'audit'
  | 'billing'
  | 'biometric'
  | 'cbms'
  | 'certification'
  | 'crm'
  | 'hr'
  | 'dates'
  | 'payroll'
  | 'stock'

const two = (n: number) => String(n).padStart(2, '0')

/** A day of Ashwin 2083, which starts on 17 September 2026. */
export function ashwin(day: number): Record<Calendar, string> {
  return { bs: `2083-06-${two(day)}`, ad: new Date(Date.UTC(2026, 8, 16 + day)).toISOString().slice(0, 10) }
}

export const num = (n: number, digits = 2) =>
  new Intl.NumberFormat('en-IN', { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n)
export const rs = (n: number, digits = 2) => `Rs ${num(n, digits)}`
