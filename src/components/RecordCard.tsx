import { Badge } from './ui/badge'

type Row = { label: string; note: string; value: string; ok?: boolean }
export type Records = { heading: string; title: string; columns: string[]; rows: Row[] }

/** A short list of demo records. */
export function RecordCard({ records }: { records: Records }) {
  const { heading, title, columns, rows } = records
  return (
    <div className="p-6">
      <p className="text-fg-4 text-sm">{heading}</p>
      <p className="mt-1 font-medium text-fg text-lg">{title}</p>
      <div className="mt-5 overflow-hidden rounded-lg border border-line">
        <table className="w-full text-sm">
          <thead className="border-line border-b bg-subtle">
            <tr>
              <th scope="col" className="px-3 py-2 text-left font-medium text-fg-4 text-xs">
                {columns[0]}
              </th>
              <th scope="col" className="px-3 py-2 text-right font-medium text-fg-4 text-xs">
                {columns[1]}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((row) => (
              <tr key={row.label}>
                <th scope="row" className="px-3 py-2.5 text-left font-normal">
                  <span className="block font-medium text-fg">{row.label}</span>
                  <span className="block text-fg-4 text-xs">{row.note}</span>
                </th>
                <td className="whitespace-nowrap px-3 py-2.5 text-right">
                  <Badge size="sm" tone={row.ok ? 'green' : 'gray'}>
                    {row.value}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
