import { IconInfoCircle } from '@tabler/icons-react'
import { type Ref, useEffect, useState } from 'react'
import { useCalendar } from '../../lib/calendar'
import { useStrings } from '../../lib/i18n'
import { type Desk, DeskContext, type View } from './context'
import { DeskScreen } from './DeskScreen'
import type { FeatureKey } from './data'

/** The page of the app a visitor picked last. The app's interface is in English in both languages. */
export function DeskPanel({
  feature,
  view,
  onShow,
  ref,
}: {
  feature: FeatureKey
  view: View
  /** Opens a feature in the window in the given view. */
  onShow: (feature: FeatureKey, view: View) => void
  ref: Ref<HTMLDivElement>
}) {
  const { t } = useStrings()
  const { calendar, setCalendar } = useCalendar()
  const [at, setAt] = useState<Record<FeatureKey, number>>({
    accounting: 0,
    analytics: 0,
    audit: 1,
    billing: 1,
    biometric: 0,
    cbms: 0,
    crm: 0,
    hr: 1,
    dates: 0,
    payroll: 0,
    certification: 0,
    stock: 0,
  })
  const [ready, setReady] = useState(false)
  useEffect(() => setReady(true), [])
  const [attendanceDay, setAttendanceDay] = useState(20)
  const [notedAt, setNotedAt] = useState(0)
  useEffect(() => {
    if (!notedAt) return
    const timer = window.setTimeout(() => setNotedAt(0), 4000)
    return () => window.clearTimeout(timer)
  }, [notedAt])

  const desk: Desk = {
    ready,
    calendar,
    setCalendar,
    attendanceDay,
    setAttendanceDay,
    demoOnly: () => setNotedAt(Date.now()),
    show: onShow,
    open: (feature, index) => {
      setAt({ ...at, [feature]: index })
      onShow(feature, 'document')
    },
  }
  return (
    <DeskContext value={desk}>
      {/* As tall as the screen allows, so most pages need little or no scrolling. */}
      <div className="relative min-w-0 flex-1 [--desk-height:clamp(26rem,100svh-17rem,34rem)] sm:[--desk-height:clamp(32rem,100svh-9rem,48rem)]">
        <div ref={ref} lang="en" className="h-(--desk-height) overflow-y-auto bg-surface">
          <DeskScreen feature={feature} view={view} at={at[feature]} />
        </div>
        <div role="status" className="pointer-events-none absolute inset-x-3 bottom-3 z-10 flex justify-end sm:inset-x-4 sm:bottom-4">
          {notedAt > 0 && (
            <p
              key={notedAt}
              className="panel-in flex items-center gap-2 rounded-xl bg-inverse px-3.5 py-2.5 font-medium text-on-inverse text-sm shadow-lg"
            >
              <IconInfoCircle className="size-4 shrink-0" aria-hidden="true" />
              {t.demo.only}
            </p>
          )}
        </div>
      </div>
    </DeskContext>
  )
}
