import { createContext, useContext } from 'react'
import type { Calendar } from '../../lib/calendar'
import type { FeatureKey } from './data'

export type View = 'document' | 'table'

export type Desk = {
  /** False in the pre-rendered HTML, true once the page is interactive. */
  ready: boolean
  calendar: Calendar
  setCalendar: (calendar: Calendar) => void
  /** The date picked on the new attendance form. */
  attendanceDay: number
  setAttendanceDay: (day: number) => void
  /** Tells the visitor that a button only works in the real app. */
  demoOnly: () => void
  show: (feature: FeatureKey, view: View) => void
  /** Opens a record of a feature, by its index. */
  open: (feature: FeatureKey, at: number) => void
}

const nothing = () => {}
export const DeskContext = createContext<Desk>({
  ready: false,
  calendar: 'bs',
  setCalendar: nothing,
  attendanceDay: 20,
  setAttendanceDay: nothing,
  demoOnly: nothing,
  show: nothing,
  open: nothing,
})
export const useDesk = () => useContext(DeskContext)
