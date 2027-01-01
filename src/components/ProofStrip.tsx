import {
  type Icon,
  IconArrowUpRight,
  IconDownload,
  IconGitFork,
  IconHeartHandshake,
  IconShieldCheck,
  IconStar,
  IconTag,
  IconUsers,
} from '@tabler/icons-react'
import { Fragment, useEffect, useRef, useState } from 'react'
import { repo } from '../content/repo.ts'
import { useStrings } from '../lib/i18n'
import { daysSince, useStats } from '../lib/stats'
import { LinkButton } from './ui/button'

const COUNT_MS = 1200
const number = new Intl.NumberFormat('en-IN')

/** Counts up once, when it scrolls into view. The page arrives with the final number, and screen readers always get it. */
function CountUp({ value }: { value: number }) {
  const [shown, setShown] = useState(value)
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    // Already on screen or passed: going back to zero now would be a flash.
    if (el.getBoundingClientRect().top < innerHeight) return
    let frame = 0
    setShown(0)
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      const start = performance.now()
      const tick = (now: number) => {
        const part = Math.min(Math.max((now - start) / COUNT_MS, 0), 1)
        setShown(Math.round(value * (1 - (1 - part) ** 3)))
        if (part < 1) frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    })
    observer.observe(el)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [value])
  return (
    <>
      <span ref={ref} aria-hidden="true">
        {number.format(shown)}
      </span>
      <span className="sr-only">{number.format(value)}</span>
    </>
  )
}

/** How long ago, like "3 weeks ago". Starts from the age at build time, then corrects itself for an older page. */
function ReleaseAge({ date, days: builtDays }: { date: string; days: number }) {
  const { today, ago } = useStrings().t.proof
  const [days, setDays] = useState(builtDays)
  useEffect(() => setDays(daysSince(date)), [date])
  const [unit, length] =
    days < 7
      ? (['day', 1] as const)
      : days < 30
        ? (['week', 7] as const)
        : days < 365
          ? (['month', 30.4] as const)
          : (['year', 365] as const)
  const n = Math.round(days / length)
  return (
    <time dateTime={date} title={date.slice(0, 10)} className="ml-auto whitespace-nowrap text-fg-3 text-sm">
      {days === 0 ? today : ago[unit][n === 1 ? 0 : 1].replace('{n}', String(n))}
    </time>
  )
}

const boxClass =
  'flex items-center gap-2.5 rounded-2xl border border-line px-5 py-4 transition-colors hover:border-line-strong md:px-6 lg:px-5 xl:px-6'
const contributorsUrl = `${repo}/graphs/contributors`

/** One sentence of build-time numbers, then the people behind them. A number that failed to load is left out. */
export function ProofStrip() {
  const { t } = useStrings()
  const { stars, forks, releases, pulls, contributors, photos, latestRelease } = useStats()
  const p = t.proof
  const all: [icon: Icon, value: number | null, text: string, href: string][] = [
    [IconUsers, contributors, p.people, contributorsUrl],
    [IconStar, stars, p.stars, `${repo}/stargazers`],
    [IconGitFork, forks, p.forks, `${repo}/forks`],
    [IconTag, releases, p.releases, `${repo}/releases`],
    [IconDownload, pulls && Math.floor(pulls / 100) * 100, p.pulls, 'https://hub.docker.com/r/yarsalabs/nepal-compliance'],
  ]
  // Docker counts every pull, repeats included, so it is shown rounded down with a plus.
  const facts = all.filter(([, value]) => value != null)
  const policies: [icon: Icon, label: string, href: string][] = [
    [IconHeartHandshake, p.conduct, `${repo}/blob/master/CODE_OF_CONDUCT.md`],
    [IconShieldCheck, p.security, `${repo}/security/policy`],
  ]
  return (
    <section aria-labelledby="proof-title">
      <div className="mx-auto max-w-6xl px-5 py-14 md:px-8 md:py-20">
        <h2 id="proof-title" className="sr-only">
          {p.label}
        </h2>
        {facts.length > 0 && (
          <p className="font-medium text-[1.625rem] text-fg-3 leading-[1.55] tracking-tight text-pretty md:text-[2.5rem] md:leading-[1.45]">
            {facts.map(([FactIcon, value, text, href], i) => {
              const [before, after] = text.split('{n}')
              return (
                <Fragment key={href}>
                  {i > 0 && (i === facts.length - 1 ? p.and : ', ')}
                  {before}
                  <a
                    href={href}
                    rel="noopener"
                    className="inline-flex h-[1.25em] items-center gap-[0.25em] rounded-[0.35em] border border-line-strong bg-subtle px-[0.35em] align-[-0.03em] font-semibold text-orange-600 leading-none transition-colors hover:border-orange-500 dark:text-orange-400"
                  >
                    <FactIcon className="size-[0.66em] shrink-0" aria-hidden="true" />
                    <span className="tabular-nums">
                      <CountUp value={value ?? 0} />
                      {FactIcon === IconDownload && '+'}
                    </span>
                  </a>
                  {after}
                </Fragment>
              )
            })}
            {p.end}
          </p>
        )}
        <div className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-4 rounded-2xl border border-line bg-subtle p-5 md:px-6">
          {photos.length > 0 && contributors != null && (
            <a href={contributorsUrl} rel="noopener" aria-label={p.contributors} className="flex rounded-full pl-2.5">
              {photos.map((name) => (
                <img
                  key={name}
                  src={`/assets/people/${name}`}
                  alt=""
                  width={44}
                  height={44}
                  loading="lazy"
                  decoding="async"
                  className="-ml-2.5 size-11 rounded-full border-2 border-subtle bg-muted object-cover"
                />
              ))}
              {contributors > photos.length && (
                <span className="-ml-2.5 grid size-11 place-items-center rounded-full border-2 border-subtle bg-muted font-semibold text-fg text-sm">
                  +{contributors - photos.length}
                </span>
              )}
            </a>
          )}
          <p className="min-w-48 flex-1 text-fg-3">{p.invite}</p>
          <LinkButton href={repo} size="lg" className="group">
            <IconStar className="size-4 transition-colors group-hover:fill-orange-500 group-hover:text-orange-500" aria-hidden="true" />
            {p.star}
          </LinkButton>
        </div>
        <ul className="mt-3 grid gap-3 lg:auto-cols-fr lg:grid-flow-col">
          {latestRelease && (
            <li>
              <a href={`${repo}/releases/tag/${latestRelease.version}`} rel="noopener" className={boxClass}>
                <IconTag className="size-4 shrink-0 text-fg-3" aria-hidden="true" />
                <span className="font-semibold text-fg">{latestRelease.version}</span>
                <span className="rounded-full bg-orange-500/10 px-2 py-0.5 font-medium text-orange-700 text-xs dark:text-orange-400">
                  {p.latest}
                </span>
                <ReleaseAge {...latestRelease} />
              </a>
            </li>
          )}
          {policies.map(([PolicyIcon, label, href]) => (
            <li key={href}>
              <a href={href} rel="noopener" className={boxClass}>
                <PolicyIcon className="size-4 shrink-0 text-fg-3" aria-hidden="true" />
                <span className="font-semibold text-fg">{label}</span>
                <IconArrowUpRight className="ml-auto size-4 shrink-0 text-fg-3" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
