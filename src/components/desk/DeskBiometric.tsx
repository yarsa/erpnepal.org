import { useState } from 'react'
import { cn } from '../../lib/cn'
import { useDesk } from './context'
import { DeskFrame } from './DeskFrame'
import { COMPANY } from './data'
import { DEVICES } from './records'
import { Btn, box, heading, Pill } from './ui'

const STATS = [
  ['2', 'Active Devices'],
  ['just now', 'Sync Tool Last Seen'],
  ['0', 'Not Syncing'],
  ['0', 'Connection Errors'],
  ['0', 'Unmapped Punches'],
  ['0', 'Failed Punches'],
]

/** The Biometric Settings page. */
export function DeskBiometric() {
  const { show } = useDesk()
  const [on, setOn] = useState(true)
  return (
    <DeskFrame
      module="Nepal Compliance"
      trail={['Biometric Settings']}
      title="Biometric Settings"
      pill={<Pill tone={on ? 'blue' : 'gray'}>{on ? 'Enabled' : 'Disabled'}</Pill>}
      actions={['more']}
      primary="Save"
    >
      <div className={cn(box, 'divide-y divide-line')}>
        <div className="p-4">
          <label className="flex items-center gap-2 font-medium text-fg text-sm">
            <input type="checkbox" checked={on} onChange={() => setOn(!on)} className="size-3.5 accent-fg" />
            Enable Biometric Attendance
          </label>
          <p className="mt-1.5 text-[13px] text-fg-3">
            Accept punches from the sync tool and alert HR Managers when a device stops syncing.
          </p>
          {on && (
            <dl className="mt-4 grid grid-cols-2 gap-2.5 @min-[560px]:grid-cols-3">
              {STATS.map(([value, label]) => (
                <div key={label} className={cn(box, 'flex flex-col-reverse px-3.5 py-2.5')}>
                  <dt className="text-[13px] text-fg-3">{label}</dt>
                  <dd className="font-semibold text-fg text-lg tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
        <div className="p-4">
          <div className="flex items-center gap-2">
            <p className={cn(heading, 'mr-auto')}>Devices</p>
            <Btn label="Punch Logs" onClick={() => show('biometric', 'table')} />
          </div>
          <table className="mt-3 w-full text-left text-sm">
            <thead className="border-line border-y text-[13px] text-fg-2">
              <tr className="h-9">
                <th className="font-medium">Device</th>
                <th className="hidden font-medium @min-[560px]:table-cell">Company</th>
                <th className="font-medium">Status</th>
                <th className="hidden font-medium @min-[480px]:table-cell">Last Sync</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {DEVICES.map((device, i) => (
                <tr key={device.name} className="text-fg-2">
                  <th scope="row" className="py-2.5 font-medium text-fg">
                    {device.name}
                    <span className="block font-normal text-[13px] text-fg-3 tabular-nums">
                      ID {i + 1} · {device.ip}
                    </span>
                  </th>
                  <td className="hidden @min-[560px]:table-cell">{COMPANY}</td>
                  <td>
                    <Pill tone="green">Syncing</Pill>
                  </td>
                  <td className="hidden @min-[480px]:table-cell">just now</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="p-4">
          <p className={heading}>Sync Tool</p>
          <p className="mt-2 text-fg-2 text-sm">
            A Python script on an office computer on the same network as the devices. It sends their punch logs here.
          </p>
          <Btn label="Sync Tool Config" className="mt-3" />
        </div>
      </div>
    </DeskFrame>
  )
}
