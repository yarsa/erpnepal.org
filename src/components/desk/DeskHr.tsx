import { useDesk } from './context'
import { DeskRecord } from './DeskRecord'
import { COMPANY, type FeatureKey } from './data'
import { day, edit, link, ro, tick } from './forms'
import { ATTENDANCE, departmentOf, LEAVES } from './records'
import type { Form } from './types'

function leaveForm(i: number): Form {
  const l = LEAVES[i]
  const open = l.status === 'Open'
  return {
    module: 'HR',
    list: 'Leave Application',
    name: l.id,
    title: l.name,
    status: l.status,
    notice: open ? 'Submit this Leave Application to confirm.' : undefined,
    actions: open ? ['print', 'prev', 'next', 'more'] : ['View Ledger', 'print', 'prev', 'next', 'more', 'Cancel'],
    primary: open ? 'Submit' : undefined,
    tabs: [
      {
        label: '',
        sections: [
          open
            ? {
                title: 'Allocated Leaves',
                fold: 'open',
                balances: {
                  head: [
                    'Leave Type',
                    'Total Allocated Leaves',
                    'Expired Leaves',
                    'Used Leaves',
                    'Leaves Pending Approval',
                    'Available Leaves',
                  ],
                  rows: [
                    ['Home Leave', '3', '0', '0', '3', '3'],
                    ['Sick Leave', '3', '0', '1', '0', '2'],
                    ['Maternity Leave', '98', '0', '0', '0', '98'],
                    ['Mourning Leave', '13', '0', '0', '0', '13'],
                    ['Substitute Leave', '2', '0', '1', '0', '1'],
                  ],
                },
              }
            : { title: 'Connections', fold: 'open', links: ['Attendance'], reports: ['Employee Leave Balance'] },
          {
            cols: [
              [open ? edit('Employee', l.employee) : link('Employee', `${l.employee}: ${l.name}`, true), ro('Employee Name', l.name)],
              [
                open ? edit('Leave Type', l.type) : link('Leave Type', l.type, true),
                link('Company', COMPANY, true),
                link('Department', departmentOf(l.employee)),
              ],
            ],
          },
          {
            title: 'Dates & Reason',
            cols: [
              [
                day('From Date', l.from, true),
                day('To Date', l.to, true),
                tick('Half Day'),
                ro('Total Leave Days', `${l.to - l.from + 1}`),
              ],
              [
                { label: 'Reason', value: l.reason, ro: !open, type: 'area' },
                ...(open ? [] : [ro('Leave Balance Before Application', '3')]),
              ],
            ],
          },
          {
            title: 'Approval',
            cols: [
              [tick('Follow via Email', true)],
              [
                day('Posting Date', Math.max(l.from - 1, 1), true),
                open ? edit('Status', l.status, 'select') : ro('Status', l.status, true),
              ],
            ],
          },
        ],
      },
    ],
    activity: [[open ? `${l.name} created this` : 'You submitted this document', '2 days ago']],
  }
}

function attendanceForm(i: number, pickedDay: number): Form {
  const a = ATTENDANCE[i]
  if (i === 0)
    return {
      module: 'HR',
      list: 'Attendance',
      name: 'New Attendance',
      title: 'New Attendance',
      status: 'Not Saved',
      actions: [],
      primary: 'Save',
      tabs: [
        {
          label: '',
          sections: [
            {
              cols: [
                [edit('Series', 'HR-ATT-.YYYY.-', 'select'), edit('Employee', a.employee), edit('Status', a.status, 'select')],
                [{ label: 'Attendance Date', type: 'date', day: pickedDay, reqd: true, picker: true }, link('Company', COMPANY, true)],
              ],
            },
            {
              title: 'Details',
              cols: [
                [{ label: 'Shift', value: '' }],
                [
                  { ...tick('Late Entry'), ro: false },
                  { ...tick('Early Exit'), ro: false },
                ],
              ],
            },
          ],
        },
      ],
    }
  return {
    module: 'HR',
    list: 'Attendance',
    name: a.id,
    title: a.name,
    status: a.status,
    actions: ['print', 'prev', 'next', 'more', 'Cancel'],
    tabs: [
      {
        label: '',
        sections: [
          { title: 'Connections', fold: 'open', links: ['Employee Checkin'] },
          {
            cols: [
              [link('Employee', `${a.employee}: ${a.name}`, true), ro('Employee Name', a.name), ro('Status', a.status, true)],
              [day('Attendance Date', a.day, true), link('Company', COMPANY, true), link('Department', departmentOf(a.employee))],
            ],
          },
          { title: 'Details', cols: [[], [tick('Late Entry'), tick('Early Exit')]] },
        ],
      },
    ],
    activity: [
      ['You submitted this document', 'yesterday'],
      ['You created this', 'yesterday'],
    ],
  }
}

/** Leave applications and attendance. */
export default function DeskHr({ feature, at }: { feature: FeatureKey; at: number }) {
  const { attendanceDay } = useDesk()
  if (feature === 'hr') return <DeskRecord feature={feature} at={at} count={LEAVES.length} form={leaveForm(at)} />
  return <DeskRecord feature={feature} at={at} count={ATTENDANCE.length} form={attendanceForm(at, attendanceDay)} />
}
