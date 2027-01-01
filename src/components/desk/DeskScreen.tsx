import { lazy } from 'react'
import type { View } from './context'
import type { FeatureKey } from './data'
import { Later } from './Later'

const loadInvoice = () => import('./DeskInvoice')
const loadPayroll = () => import('./DeskPayroll')
/** Fetches the pages the tour opens, so they show without a wait. */
export const loadTour = () => Promise.all([loadInvoice(), loadPayroll()])

// No page is in the first download: the window shows its outline until Analytics arrives.
const DeskAnalytics = lazy(() => import('./DeskAnalytics'))
const DeskTable = lazy(() => import('./DeskTable'))
const DeskHome = lazy(() => import('./DeskHome'))
const DeskCbms = lazy(() => import('./DeskCbms'))
const DeskInvoice = lazy(loadInvoice)
const DeskPayroll = lazy(loadPayroll)
const DeskHr = lazy(() => import('./DeskHr'))
const DeskMore = lazy(() => import('./DeskMore'))

type Props = { feature: FeatureKey; view: View; at: number }

function Page({ feature, view, at }: Props) {
  if (view === 'table') return <DeskTable feature={feature} />
  if (feature === 'accounting') return <DeskHome />
  if (feature === 'analytics') return <DeskAnalytics />
  if (feature === 'cbms') return <DeskCbms />
  if (feature === 'payroll') return <DeskPayroll at={at} />
  if (feature === 'hr' || feature === 'dates') return <DeskHr feature={feature} at={at} />
  if (feature === 'billing' || feature === 'audit') return <DeskInvoice feature={feature} at={at} />
  return <DeskMore feature={feature} at={at} />
}

/** The app's own loading outline: four figures and a chart. */
function Outline() {
  return (
    <div className="h-(--desk-height) space-y-4 px-4 pt-14 md:px-6" aria-hidden="true">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {['a', 'b', 'c', 'd'].map((key) => (
          <div key={key} className="h-28 rounded-[10px] bg-muted/60" />
        ))}
      </div>
      <div className="h-60 rounded-[10px] bg-muted/60" />
    </div>
  )
}

/** One page of the app: a form, a list, a report or the workspace. */
export function DeskScreen(props: Props) {
  return (
    <Later fallback={props.feature === 'analytics' ? <Outline /> : <div className="h-(--desk-height)" />}>
      <Page key={props.feature} {...props} />
    </Later>
  )
}
