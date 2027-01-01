import { type CSSProperties, type ReactNode, useState } from 'react'
import { cn } from '../../lib/cn'
import { BLUE, type Chart, COLORS, type Figures, format, type Heatmap, isEmpty, short, type Widget, weekday, YEAR } from './analytics'

type Tip = { x: number; y: number; title: string; rows: [string, string, string][] }

function Dot({ color }: { color: string }) {
  return <span className="size-2 shrink-0 rounded-full" style={{ background: color }} />
}

function Tooltip({ tip }: { tip: Tip | null }) {
  if (!tip) return null
  const shift = tip.x < 25 ? 0 : tip.x > 75 ? -100 : -50
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute z-10 whitespace-nowrap rounded-lg bg-inverse px-2.5 py-1.5 text-on-inverse text-xs"
      style={{ left: `${tip.x}%`, top: `${tip.y}%`, transform: `translate(${shift}%, -105%)` }}
    >
      <p className="font-medium">{tip.title}</p>
      {tip.rows.map(([name, value, color]) => (
        <p key={name} className="mt-1 flex items-center gap-1.5">
          <Dot color={color} />
          {name}
          <span className="ml-auto pl-3 font-medium tabular-nums">{value}</span>
        </p>
      ))}
    </div>
  )
}

const describe = (c: Chart) =>
  c.series.map((s) => `${s.name}: ${c.labels.map((label, i) => `${label} ${format(s.values[i], c.format)}`).join(', ')}`).join('. ')

function ticksFor(top: number, whole: boolean) {
  const size = 10 ** Math.floor(Math.log10(top))
  const step = [0.2, 0.5, 1, 2].map((n) => n * size).find((n) => top / n <= 5 && (!whole || n >= 1)) ?? size
  return Array.from({ length: Math.ceil(top / step) + 1 }, (_, i) => i * step)
}

function Axis({ chart }: { chart: Chart }) {
  const [at, setAt] = useState<number | null>(null)
  const { labels, series, colors = COLORS } = chart
  const ticks = ticksFor(Math.max(...series.flatMap((s) => s.values)), chart.format === 'int')
  const top = ticks[ticks.length - 1]
  const lines = series.map((s, i) => ({ ...s, color: colors[i] })).filter((s) => chart.kind === 'line' || s.line)
  const bars = series.map((s, i) => ({ ...s, color: colors[i] })).filter((s) => chart.kind === 'bar' && !s.line)
  const middle = (i: number) => ((i + 0.5) / labels.length) * 100
  return (
    <div role="img" aria-label={describe(chart)} className="text-fg-3 text-xs">
      <div className="relative mt-5 ml-9 h-60" onPointerLeave={() => setAt(null)}>
        {ticks.map((tick) => (
          <span
            key={tick}
            className="absolute inset-x-0 border-line border-t"
            style={{ bottom: `${(tick / top) * 100}%`, opacity: tick ? 0.6 : 1 }}
          >
            <span className="absolute right-full -translate-y-1/2 pr-2 tabular-nums">{short(tick)}</span>
          </span>
        ))}
        <div className="absolute inset-0 flex">
          {labels.map((label, i) => (
            <div
              key={label}
              className="flex h-full flex-1 items-end justify-center transition-colors"
              style={{ '--n': i, background: at === i ? 'color-mix(in srgb, currentColor 8%, transparent)' : undefined } as CSSProperties}
              onPointerEnter={() => setAt(i)}
              onPointerDown={() => setAt(i)}
            >
              {bars.map((s) => (
                <span
                  key={s.name}
                  className="chart-up rounded-t"
                  style={{
                    width: `${60 / bars.length}%`,
                    maxWidth: '4rem',
                    height: `${(s.values[i] / top) * 100}%`,
                    background: s.color,
                  }}
                />
              ))}
            </div>
          ))}
        </div>
        {lines.map((s) => (
          <div key={s.name} className="chart-draw pointer-events-none absolute inset-0">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="size-full overflow-visible" aria-hidden="true">
              <polyline
                points={s.values.map((v, i) => `${middle(i)},${100 - (v / top) * 100}`).join(' ')}
                fill="none"
                stroke={s.color}
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            {s.values.map((v, i) => (
              <span
                key={labels[i]}
                className="absolute size-2 rounded-full"
                style={{ background: s.color, left: `${middle(i)}%`, bottom: `${(v / top) * 100}%`, transform: 'translate(-50%, 50%)' }}
              />
            ))}
          </div>
        ))}
        <Tooltip
          tip={
            at === null
              ? null
              : {
                  x: middle(at),
                  y: 40,
                  title: labels[at],
                  rows: series.map((s, i) => [s.name, format(s.values[at], chart.format), colors[i]]),
                }
          }
        />
      </div>
      <div className="mt-2 ml-9 flex text-center">
        {labels.map((label) => (
          <span key={label} className="flex-1">
            {label.replace(' 2083', '')}
          </span>
        ))}
      </div>
      <p className="mt-3 ml-9 flex flex-wrap gap-4 text-fg-2">
        {series.map((s, i) => (
          <span key={s.name} className="flex items-center gap-1.5">
            <Dot color={colors[i]} />
            {s.name}
          </span>
        ))}
      </p>
    </div>
  )
}

/** A donut or one split bar, with the amounts listed below it. */
function Parts({ chart }: { chart: Chart }) {
  const [at, setAt] = useState<number | null>(null)
  const { labels, series, colors = COLORS, kind } = chart
  const { values } = series[0]
  const total = values.reduce((a, b) => a + b, 0)
  const parts = labels
    .map((label, i) => ({
      label,
      value: values[i],
      color: colors[i],
      share: (values[i] / total) * 100,
      before: (values.slice(0, i).reduce((a, b) => a + b, 0) / total) * 100,
    }))
    .filter((p) => p.value)
  const hover = (i: number) => ({ opacity: at === null || at === i ? 1 : 0.35, transition: 'opacity .15s' })
  return (
    <div onPointerLeave={() => setAt(null)}>
      <div role="img" aria-label={describe(chart)}>
        {kind === 'donut' ? (
          <svg viewBox="0 0 160 160" className="mx-auto h-40" aria-hidden="true">
            <g transform="translate(160) scale(-1 1) rotate(-90 80 80)" fill="none" strokeWidth="38">
              {parts.map((p, i) => (
                <circle
                  key={p.label}
                  className="chart-turn"
                  cx="80"
                  cy="80"
                  r="56"
                  pathLength="100"
                  stroke={p.color}
                  strokeDasharray={`${p.share} 100`}
                  strokeDashoffset={-p.before}
                  style={hover(i)}
                  onPointerEnter={() => setAt(i)}
                />
              ))}
            </g>
          </svg>
        ) : (
          <div className="chart-draw flex h-5 overflow-hidden rounded-lg">
            {parts.map((p, i) => (
              <span key={p.label} style={{ width: `${p.share}%`, background: p.color, ...hover(i) }} onPointerEnter={() => setAt(i)} />
            ))}
          </div>
        )}
      </div>
      <ul className="mt-4 space-y-2 text-[13px]">
        {parts.map((p, i) => (
          <li key={p.label} className="flex items-center gap-2" style={hover(i)} onPointerEnter={() => setAt(i)}>
            <Dot color={p.color} />
            <span className="min-w-0 flex-1 truncate text-fg">{p.label}</span>
            <span className="text-fg-2 tabular-nums">{format(p.value, chart.format)}</span>
            <span className="w-9 text-right text-fg-3 text-xs tabular-nums">{Math.round(p.share)}%</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Ranking({ chart }: { chart: Chart }) {
  const [all, setAll] = useState(false)
  const { values } = chart.series[0]
  const total = values.reduce((a, b) => a + b, 0)
  return (
    <>
      <ol className="space-y-2.5 text-[13px]">
        {chart.labels.slice(0, all ? undefined : 5).map((name, i) => (
          <li key={name} style={{ '--n': all ? 0 : i } as CSSProperties} className="flex gap-2">
            <span className="w-4 shrink-0 text-fg-3 text-xs tabular-nums">{i + 1}</span>
            <span className="min-w-0 flex-1">
              <span className="flex justify-between gap-2">
                <span className="truncate text-fg">{name}</span>
                <span className="shrink-0 text-fg-2 tabular-nums">{format(values[i], chart.format)}</span>
              </span>
              <span className="mt-1.5 flex items-center gap-2 text-fg-3 text-xs tabular-nums">
                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                  <span className="chart-right block h-full rounded-full bg-fg-3" style={{ width: `${(values[i] / values[0]) * 100}%` }} />
                </span>
                {Math.round((values[i] / total) * 100)}%
              </span>
            </span>
          </li>
        ))}
      </ol>
      {!all && values.length > 5 && (
        <button type="button" className="mt-3 text-[13px] text-fg-2 hover:underline" onClick={() => setAll(true)}>
          Show all {values.length}
        </button>
      )}
    </>
  )
}

const HEAT = ['#e3f1fd', '#70b6f0', '#007be0', '#005ca3']
const CELL = 12
const NAMES = ['Baishakh', 'Jestha', 'Ashadh', 'Shrawan', 'Bhadra', 'Ashwin', 'Kartik', 'Mangsir', 'Poush', 'Magh', 'Falgun', 'Chaitra']
// Short names as the app writes them, so Ashwin and Ashadh stay apart.
const SHORT = ['Bai', 'Jes', 'Asa', 'Shr', 'Bha', 'Asw', 'Kar', 'Man', 'Pou', 'Mag', 'Fal', 'Cha']
const monthName = (date: string) => NAMES[Number(date.slice(5, 7)) - 1]

function Calendar({ heatmap }: { heatmap: Heatmap }) {
  const [at, setAt] = useState<number | null>(null)
  const offset = weekday(YEAR[0])
  const most = Math.max(...Object.values(heatmap.days))
  const column = (i: number) => Math.floor((i + offset) / 7)
  const wide = (column(YEAR.length - 1) + 1) * CELL + 28
  const tall = 7 * CELL + 16
  const shade = (date: string) => {
    const level = Math.ceil(((heatmap.days[date] ?? 0) / most) * HEAT.length)
    return level ? { fill: HEAT[level - 1] } : undefined
  }
  const number = at === null ? 0 : (heatmap.days[YEAR[at]] ?? 0)
  return (
    <div className="overflow-x-auto text-fg-3">
      <div className="relative" style={{ minWidth: wide }} onPointerLeave={() => setAt(null)}>
        <svg
          viewBox={`0 0 ${wide} ${tall}`}
          className="chart-draw w-full"
          role="img"
          aria-label={`${heatmap.title}, one square for each day`}
        >
          <g fill="currentColor" fontSize="9">
            {YEAR.map((date, i) =>
              date.endsWith('-01') ? (
                <text key={date} x={28 + column(i) * CELL} y="8">
                  {SHORT[Number(date.slice(5, 7)) - 1]}
                </text>
              ) : null,
            )}
            {['Mon', 'Wed', 'Fri'].map((name, i) => (
              <text key={name} x="0" y={16 + (i * 2 + 1) * CELL + 9}>
                {name}
              </text>
            ))}
          </g>
          {YEAR.map((date, i) => (
            <rect
              key={date}
              x={28 + column(i) * CELL}
              y={16 + ((i + offset) % 7) * CELL}
              width="10"
              height="10"
              rx="2"
              fill="var(--muted)"
              style={shade(date)}
              onPointerEnter={() => setAt(i)}
            />
          ))}
        </svg>
        <Tooltip
          tip={
            at === null
              ? null
              : {
                  x: ((28 + column(at) * CELL + 5) / wide) * 100,
                  y: ((16 + ((at + offset) % 7) * CELL) / tall) * 100,
                  title: `${number} on ${monthName(YEAR[at])} ${Number(YEAR[at].slice(8))}, ${YEAR[at].slice(0, 4)}`,
                  rows: [],
                }
          }
        />
      </div>
      <p className="mt-3 flex items-center gap-1 text-xs" aria-hidden="true">
        Less
        {['var(--muted)', ...HEAT].map((color) => (
          <span key={color} className="size-2.5 rounded-sm" style={{ background: color }} />
        ))}
        More
      </p>
    </div>
  )
}

function Rows({ figures }: { figures: Figures }) {
  return (
    <dl className="divide-y divide-line text-[13px]">
      {figures.cards.map((card) => (
        <div key={card.label} className="flex justify-between gap-3 py-2">
          <dt className="truncate text-fg-2">{card.label}</dt>
          <dd className="shrink-0 font-medium text-fg tabular-nums">{format(card.value, card.format)}</dd>
        </div>
      ))}
    </dl>
  )
}

export function Spark({ values, className }: { values?: number[]; className?: string }) {
  if (!values?.some(Boolean)) return null
  const top = Math.max(...values)
  const points = values.map((v, i) => `${(i / (values.length - 1)) * 100},${30 - (v / top) * 26}`).join(' ')
  return (
    <svg
      viewBox="0 0 100 32"
      preserveAspectRatio="none"
      className={cn('chart-draw h-10 w-full', className)}
      style={{ color: BLUE }}
      aria-hidden="true"
    >
      <polygon points={`0,32 ${points} 100,32`} fill="currentColor" opacity="0.12" />
      <polyline points={points} fill="none" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

export function Draw({ widget }: { widget: Widget }): ReactNode {
  if (widget.kind === 'figures') return <Rows figures={widget} />
  if (widget.kind === 'heatmap') return <Calendar heatmap={widget} />
  if (isEmpty(widget)) return <p className="py-6 text-center text-[13px] text-fg-3">No data for this period</p>
  if (widget.kind === 'ranking') return <Ranking chart={widget} />
  if (widget.kind === 'bar' || widget.kind === 'line') return <Axis chart={widget} />
  return <Parts chart={widget} />
}
