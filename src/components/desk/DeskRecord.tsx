import { useDesk } from './context'
import { DeskForm } from './DeskForm'
import { DeskFrame } from './DeskFrame'
import type { FeatureKey } from './data'
import { type Form, toneOf } from './types'
import { Pill } from './ui'

/** A form with its page head. The arrows go through the other records. */
export function DeskRecord({ feature, at, count, form }: { feature: FeatureKey; at: number; count: number; form: Form }) {
  const { open, show } = useDesk()
  const last = count - 1
  // The first attendance record is the unsaved form, so the arrows skip it.
  const first = feature === 'dates' ? 1 : 0
  return (
    <DeskFrame
      module={form.module}
      trail={[form.list, form.name]}
      onList={() => show(feature, 'table')}
      title={form.title}
      pill={<Pill tone={toneOf(form.status)}>{form.status}</Pill>}
      actions={form.actions}
      primary={form.primary}
      act={{ next: () => open(feature, at < last ? at + 1 : first), prev: () => open(feature, at > first ? at - 1 : last) }}
    >
      <DeskForm key={form.name} form={form} />
    </DeskFrame>
  )
}
