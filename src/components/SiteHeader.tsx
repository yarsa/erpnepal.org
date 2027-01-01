import { IconBrandGithub, IconMoon, IconStar, IconSun } from '@tabler/icons-react'
import { useEffect, useState } from 'react'
import { repo } from '../content/repo.ts'
import { cn } from '../lib/cn'
import { homePath, useStrings } from '../lib/i18n'
import { compact, useStats } from '../lib/stats'
import { FeaturesMenu } from './FeaturesMenu'
import { MobileMenuSlot } from './MobileMenuSlot'
import { SearchSlot } from './SearchSlot'
import { Button, LinkButton } from './ui/button'

// The next 6 am or 6 pm, when the automatic day/night theme takes over again.
function nextSwitch(now = new Date()) {
  const next = new Date(now)
  const hour = now.getHours()
  next.setHours(hour < 6 ? 6 : hour < 18 ? 18 : 30, 0, 0, 0)
  return next.getTime()
}

function toggleTheme() {
  const root = document.documentElement
  const dark = root.dataset.theme !== 'dark'
  if (dark) root.dataset.theme = 'dark'
  else delete root.dataset.theme
  try {
    localStorage.setItem('theme', dark ? 'dark' : 'light')
    localStorage.setItem('themeUntil', String(nextSwitch()))
  } catch {}
}

export function SiteHeader({ path }: { path: string }) {
  const { locale, t, ui } = useStrings()
  const stats = useStats()
  const stars = stats.stars != null ? compact.format(stats.stars) : null

  // Transparent at the top so it blends with the hero; a floating card once scrolled.
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Only the homepage has a Nepali version; elsewhere नेपाली is shown disabled with a hint.
  const isHome = path === '' || path === 'ne/'
  const isGuide = path.startsWith('guides/') && path !== 'guides/'
  const isCurrent = (href: string) => path.startsWith(href.replace(/^\//, ''))
  const pill = (active: boolean) =>
    cn(
      'rounded-full px-2.5 py-1',
      active ? 'bg-surface font-medium text-fg shadow-sm' : 'font-medium text-fg-2 transition-colors hover:text-fg',
    )

  return (
    <header className="sticky top-0 z-30">
      <div
        className={cn(
          'relative isolate mx-auto flex h-16 max-w-6xl transition-transform duration-400',
          scrolled && 'translate-y-1',
          'items-center gap-2 px-4 max-[359px]:gap-1.5 max-[359px]:px-3 sm:gap-4 sm:px-5 md:gap-8 md:px-8 xl:gap-7',
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            '-z-10 absolute inset-x-2 inset-y-1 rounded-2xl border border-line-strong bg-surface shadow-md transition-[opacity,scale] duration-400 xl:inset-x-3',
            scrolled ? 'scale-100 opacity-100' : 'pointer-events-none opacity-0 xl:scale-x-105',
          )}
        >
          {isGuide && <span className="read-progress" />}
        </span>
        <a
          href={homePath[locale]}
          className="flex min-w-0 items-center gap-2 font-bold text-fg text-lg max-[374px]:gap-1.5 max-[374px]:text-base max-[339px]:text-sm max-[339px]:tracking-tight sm:gap-2.5 sm:text-xl xl:shrink-0"
        >
          <img
            src="/assets/nepal-compliance.svg"
            width="34"
            height="34"
            alt=""
            className="size-[30px] shrink-0 sm:size-[34px] dark:invert"
          />
          <span className="truncate">Nepal Compliance</span>
        </a>

        {/* The full nav needs ~1040 px beside the controls, so it starts at xl. */}
        <nav aria-label={ui.a11y.main} className="hidden h-11 items-stretch gap-6 xl:flex">
          {ui.nav.map((item) => {
            const className = cn(
              '-mb-px flex items-center whitespace-nowrap border-b-2 text-[15px] transition-colors hover:text-fg',
              isCurrent(item.href) ? 'border-fg font-semibold text-fg' : 'border-transparent font-medium text-fg-2',
            )
            return item.href === '/features/' ? (
              <FeaturesMenu key={item.href} label={item.label} className={className} />
            ) : (
              <a key={item.href} href={item.href} aria-current={isCurrent(item.href) ? 'page' : undefined} className={className}>
                {item.label}
              </a>
            )
          })}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
          <SearchSlot />
          <nav className="hidden items-center rounded-full bg-muted p-0.5 text-sm sm:flex" aria-label={ui.a11y.language}>
            {(['en', 'ne'] as const).map((l) =>
              l === locale ? (
                <span key={l} lang={l} aria-current="true" className={pill(true)}>
                  {t.language[l]}
                </span>
              ) : isHome || l === 'en' ? (
                <a key={l} href={homePath[l]} lang={l} hrefLang={l} aria-label={l === 'ne' ? 'नेपाली' : 'English'} className={pill(false)}>
                  {t.language[l]}
                </a>
              ) : (
                <span
                  key={l}
                  lang={l}
                  aria-disabled="true"
                  title={t.language.soon}
                  className="cursor-default rounded-full px-2.5 py-1 text-fg-4"
                >
                  {t.language[l]}
                  <span className="sr-only"> ({t.language.soon})</span>
                </span>
              ),
            )}
          </nav>

          {/* Both icons render; CSS shows the right one, so server HTML matches any saved theme. */}
          <Button
            variant="ghost"
            size="icon"
            className="max-sm:hidden"
            aria-label={ui.a11y.theme}
            title={ui.a11y.theme}
            onClick={toggleTheme}
          >
            <IconMoon className="size-4 dark:hidden" aria-hidden="true" />
            <IconSun className="hidden size-4 dark:block" aria-hidden="true" />
          </Button>

          <a
            href={repo}
            rel="noopener"
            aria-label={stars ? `${ui.a11y.github}, ${stars} ${ui.a11y.stars}` : ui.a11y.github}
            className="group hidden h-8 items-stretch overflow-hidden rounded-lg border border-line-strong bg-surface text-fg text-sm transition-colors hover:border-fg/40 sm:inline-flex"
          >
            <span className="grid w-8 place-items-center transition-colors group-hover:bg-muted">
              <IconBrandGithub className="size-4" aria-hidden="true" />
            </span>
            {stars && (
              <span
                className="hidden items-center gap-1 border-line-strong border-l bg-muted px-2 font-medium tabular-nums md:inline-flex"
                aria-hidden="true"
              >
                <IconStar className="size-3.5 group-hover:fill-current" />
                {stars}
              </span>
            )}
          </a>

          <LinkButton href={locale === 'ne' ? '/ne/#get-started' : ui.install.href} variant="solid" className="max-[359px]:px-2.5 sm:ml-1">
            {ui.install.label}
          </LinkButton>

          <MobileMenuSlot toggleTheme={toggleTheme} showLanguage={isHome} />
        </div>
      </div>
    </header>
  )
}
