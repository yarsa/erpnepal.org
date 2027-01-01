import { IconBrandGithub, IconMoon, IconStar, IconSun } from '@tabler/icons-react'
import { lazy, Suspense, useEffect, useState } from 'react'
import { repo } from '../content/repo.ts'
import { cn } from '../lib/cn'
import { homePath, useStrings } from '../lib/i18n'
import { ContentIcon } from '../lib/icons'
import { compact, useStats } from '../lib/stats'
import { toggleTheme } from '../lib/theme'
import { MobileMenuSlot } from './MobileMenuSlot'
import { menuIcon, menuTile, NavMenu } from './NavMenu'
import { Button, installOutline, LinkButton } from './ui/button'

// The feature list loads on first hover or focus.
const loadFeatures = () => import('./FeaturesMenuPanel')
const FeaturesMenuPanel = lazy(loadFeatures)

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
    cn('rounded-full px-2.5 py-1', active ? 'bg-surface text-fg shadow-sm' : 'text-fg-2 transition-colors hover:text-fg')

  return (
    <header className="sticky top-0 z-30">
      <div
        className={cn(
          'relative isolate mx-auto flex h-16 max-w-[min(72rem,100%)] transition-[max-width,translate] duration-400',
          // Narrows as it lifts off. Phones have no room to spare, so they keep the full width.
          scrolled && 'translate-y-1 sm:max-w-[min(68rem,100%_-_1.5rem)]',
          'items-center gap-2 px-4 max-[359px]:gap-1.5 max-[359px]:px-3 sm:gap-4 sm:px-5 md:gap-8 md:px-8 xl:gap-7',
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            '-z-10 absolute inset-x-2 inset-y-1 rounded-2xl border border-line-strong bg-surface shadow-md transition-opacity duration-400 xl:inset-x-3',
            scrolled ? 'opacity-100' : 'pointer-events-none opacity-0',
          )}
        >
          {isGuide && <span className="read-progress" />}
        </span>
        <a
          href={homePath[locale]}
          className="flex min-w-0 items-center gap-2 font-semibold text-fg text-lg max-[374px]:gap-1.5 max-[374px]:text-base max-[339px]:text-sm max-[339px]:tracking-tight sm:gap-2.5 sm:text-xl lg:shrink-0"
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

        {/* Below lg the menu button shows these links instead. */}
        <nav aria-label={ui.a11y.main} className="hidden h-11 items-stretch gap-6 lg:flex">
          {ui.nav.map((item) => {
            const current = item.items ? item.items.some((link) => isCurrent(link.href)) : isCurrent(item.href)
            const className = cn(
              // The underline grows from the centre; the current page and an open menu keep it.
              'relative flex items-center whitespace-nowrap text-[15px] transition-colors hover:text-fg',
              'after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:scale-x-0 after:rounded-full after:bg-fg after:transition-transform after:duration-300 hover:after:scale-x-100 focus-visible:after:scale-x-100 aria-expanded:after:scale-x-100',
              current ? 'font-medium text-fg after:scale-x-100' : 'text-fg-2',
            )
            return item.items ? (
              <NavMenu key={item.label} label={item.label} className={className}>
                <ul className="w-80 space-y-1 p-2">
                  {item.items.map((link) => (
                    <li key={link.href}>
                      <a href={link.href} aria-current={isCurrent(link.href) ? 'page' : undefined} className={menuTile}>
                        <span className={menuIcon}>
                          <ContentIcon name={link.icon} className="size-4" />
                        </span>
                        <span>
                          <span className="block font-medium text-fg text-sm">{link.label}</span>
                          <span className="mt-0.5 block text-fg-3 text-xs">{link.body}</span>
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </NavMenu>
            ) : (
              <NavMenu key={item.label} label={item.label} className={className} load={loadFeatures}>
                <Suspense fallback={<div className="h-80 w-[40rem]" />}>
                  <FeaturesMenuPanel />
                </Suspense>
              </NavMenu>
            )
          })}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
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

          {/* Matches the hero's Install button at the top, and turns solid with the floating navbar. */}
          <LinkButton
            href={locale === 'ne' ? '/ne/#get-started' : ui.install.href}
            variant={scrolled ? 'solid' : 'outline'}
            className={cn(
              'h-9 duration-400 max-[359px]:px-2.5 sm:ml-1 sm:h-10 sm:px-4 sm:text-base',
              scrolled ? 'border border-inverse' : installOutline,
            )}
          >
            {ui.install.label}
          </LinkButton>

          <MobileMenuSlot showLanguage={isHome} />
        </div>
      </div>
    </header>
  )
}
