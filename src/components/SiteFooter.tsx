import { IconArrowUpRight, IconBrandGithub } from '@tabler/icons-react'
import { homePath, useStrings } from '../lib/i18n'
import { compact, useStats } from '../lib/stats'
import { Badge } from './ui/badge'
import { LinkButton } from './ui/button'

const isExternal = (href: string) => /^https?:/.test(href)
// min-h-10 gives each link a 40 px tap target without changing the look.
const link = 'group inline-flex min-h-10 items-center gap-1 text-fg-3 transition-colors hover:text-fg'

interface FooterLink {
  label: string
  href: string
  badge?: string
}

function LinkGroup({ id, title, items }: { id: string; title: string; items: readonly FooterLink[] }) {
  return (
    <nav aria-labelledby={id}>
      <h2 id={id} className="font-medium text-fg text-sm">
        {title}
      </h2>
      <ul className="mt-3">
        {items.map((item) => (
          <li key={item.href}>
            <a href={item.href} rel={isExternal(item.href) ? 'noopener' : undefined} className={link}>
              {item.label}
              {item.badge && (
                <Badge tone="amber" size="sm" className="ml-1">
                  {item.badge}
                </Badge>
              )}
              {isExternal(item.href) && (
                <IconArrowUpRight
                  className="size-3.5 opacity-60 transition group-hover:translate-x-px group-hover:-translate-y-px group-hover:opacity-100"
                  aria-hidden="true"
                />
              )}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export function SiteFooter() {
  const { locale, t, ui } = useStrings()
  const stats = useStats()
  const stars = stats.stars != null ? compact.format(stats.stars) : null
  const credit = t.footer.credit
  const github = t.footer.links[0]
  return (
    <footer className="inverse inverse-black overflow-hidden bg-surface text-fg dark:bg-black">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 pt-16 pb-12 md:px-8 md:pt-20 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div className="max-w-sm">
          <a href={homePath[locale]} className="inline-flex items-center gap-2.5 font-semibold text-lg">
            <span className="grid size-10 place-items-center rounded-lg border border-line-strong bg-muted">
              <img src="/assets/nepal-compliance.svg" width="24" height="24" alt="" className="invert" />
            </span>
            Nepal Compliance
          </a>
          <p className="mt-4 text-fg-3">{t.footer.tagline}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <LinkButton href={ui.install.href} variant="solid">
              {ui.install.label}
            </LinkButton>
            <LinkButton
              href={github.href}
              rel="noopener"
              aria-label={stars ? `${ui.a11y.github}, ${stars} ${ui.a11y.stars}` : ui.a11y.github}
            >
              <IconBrandGithub className="size-4" aria-hidden="true" />
              {github.label}
              {stars && <span className="text-fg-3 tabular-nums">{stars}</span>}
            </LinkButton>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3">
          <LinkGroup id="footer-site" title={ui.a11y.site} items={t.footer.site} />
          <LinkGroup id="footer-solutions" title={ui.a11y.solutions} items={t.footer.solutions} />
          <LinkGroup id="footer-project" title={ui.a11y.project} items={t.footer.links} />
        </div>
      </div>

      {/* The name set large and fading into the panel; decorative, so hidden from assistive tech. */}
      <div className="@container mx-auto max-w-6xl select-none px-5 md:px-8" aria-hidden="true">
        <p className="footer-wordmark whitespace-nowrap pb-2 font-semibold leading-none tracking-tight">Nepal Compliance</p>
      </div>

      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <div className="flex flex-col gap-2 border-line border-t py-6 text-fg-3 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p>
            {credit.before}
            <a
              href={credit.href}
              rel="noopener"
              className="text-fg-2 underline decoration-line-strong underline-offset-4 transition-colors hover:text-fg"
            >
              {credit.name}
            </a>
            {credit.after}
          </p>
          <a href="#top" className="inline-flex min-h-10 shrink-0 items-center transition-colors hover:text-fg">
            {ui.backToTop}
          </a>
        </div>
      </div>
    </footer>
  )
}
