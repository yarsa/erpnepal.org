import { IconArrowUp, IconArrowUpRight } from '@tabler/icons-react'
import { homePath, useStrings } from '../lib/i18n'
import { Badge } from './ui/badge'

const isExternal = (href: string) => /^https?:/.test(href)
const rel = (href: string) => (isExternal(href) ? 'noopener' : undefined)

interface FooterLink {
  label: string
  href: string
  badge?: string
}

function LinkGroup({ id, title, items }: { id: string; title: string; items: readonly FooterLink[] }) {
  return (
    <nav aria-labelledby={id}>
      <h2 id={id} className="font-semibold text-base text-fg">
        {title}
      </h2>
      <ul className="mt-2.5 text-[0.9375rem]">
        {items.map((item) => (
          <li key={item.href}>
            <a
              href={item.href}
              rel={rel(item.href)}
              className="group inline-flex min-h-10 items-center gap-1 text-fg-2 transition hover:translate-x-0.5 hover:text-fg hover:underline hover:underline-offset-4 motion-reduce:hover:translate-x-0 md:min-h-[2.0625rem]"
            >
              {item.label}
              {item.badge && (
                <Badge tone="amber" size="sm" className="ml-1">
                  {item.badge}
                </Badge>
              )}
              {isExternal(item.href) && <IconArrowUpRight className="size-3.5 text-fg-3 group-hover:text-fg" aria-hidden="true" />}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export function SiteFooter() {
  const { locale, t, ui } = useStrings()
  const credit = t.footer.credit
  const small = 'inline-flex min-h-10 items-center gap-1 transition-colors hover:text-fg hover:underline hover:underline-offset-4'
  return (
    <footer className="border-line border-t bg-page text-fg">
      {/* Extra space below xl keeps the floating search button off "Back to top". */}
      <div className="mx-auto max-w-6xl px-5 pt-14 pb-20 md:px-8 xl:pb-5">
        <div className="grid gap-10 lg:grid-cols-[15.75rem_minmax(0,1fr)] lg:gap-16">
          <div>
            <a href={homePath[locale]} className="inline-flex items-center gap-2.5 font-semibold text-xl tracking-tight">
              <img src="/assets/nepal-compliance.svg" width="32" height="32" alt="" className="shrink-0 dark:invert" />
              Nepal Compliance
            </a>
            <p className="mt-3.5 max-w-60 text-balance text-base text-fg-2">{t.footer.tagline}</p>
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3">
            <LinkGroup id="footer-site" title={ui.a11y.site} items={t.footer.site} />
            <LinkGroup id="footer-solutions" title={ui.a11y.solutions} items={t.footer.solutions} />
            <LinkGroup id="footer-project" title={ui.a11y.project} items={t.footer.links} />
          </div>
        </div>

        {/* The name set large and fading out; decorative, so hidden from assistive tech. */}
        <div className="@container mt-12 select-none overflow-hidden" aria-hidden="true">
          <p className="footer-wordmark whitespace-nowrap pb-2 font-semibold leading-none tracking-tight">Nepal Compliance</p>
        </div>

        <div className="flex flex-col gap-x-8 gap-y-1 border-line border-t pt-3 text-fg-2 text-sm lg:flex-row lg:items-center lg:justify-between">
          <p className="py-2.5">
            {credit.before}
            <a
              href={credit.href}
              rel="noopener"
              className="text-fg underline decoration-fg-3 underline-offset-4 transition-colors hover:text-fg"
            >
              {credit.name}
            </a>
            {credit.after}
          </p>
          <div className="flex shrink-0 flex-wrap gap-x-7">
            {t.footer.legal.map((item) => (
              <a key={item.href} href={item.href} rel={rel(item.href)} className={small}>
                {item.label}
              </a>
            ))}
            <a href="#top" className={small}>
              {ui.backToTop}
              <IconArrowUp className="size-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
