import { type Icon, IconChevronRight, IconList, IconPlus, IconRefresh, IconSelector } from '@tabler/icons-react'
import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { useDesk } from './context'
import { Btn, headIcons, IconBtn } from './ui'

const menus = ['View', 'Create', 'Actions', 'List View']
const phone = ['prev', 'next', 'refresh']
const icons: Record<string, Icon> = { 'List View': IconList, Refresh: IconRefresh }

/** The top of every page of the app: breadcrumbs, title and buttons. */
export function DeskFrame({
  module,
  trail = [],
  title,
  pill,
  actions = [],
  primary,
  act = {},
  onList,
  children,
}: {
  module?: string
  trail?: string[]
  title: string
  pill?: ReactNode
  actions?: string[]
  primary?: string
  act?: Record<string, () => void>
  /** Where the first breadcrumb leads, on a page that came from a list. */
  onList?: () => void
  children: ReactNode
}) {
  const { show } = useDesk()
  const adds = primary?.startsWith('Add')
  return (
    <div className="border-line border-b px-4 pb-6 last:border-b-0 md:px-6">
      {module && (
        <div className="-mx-4 flex h-10 items-center gap-2 border-line border-b px-4 text-[13px] text-fg md:-mx-6 md:px-6">
          <button type="button" className="shrink-0 hover:underline" onClick={() => show('accounting', 'document')}>
            {module}
          </button>
          {trail.map((name, i) => (
            <span key={name} className={cn('flex items-center gap-2', i === trail.length - 1 ? 'min-w-0' : 'shrink-0')}>
              <IconChevronRight className="size-3 shrink-0 text-fg-3" aria-hidden="true" />
              {onList && i === 0 ? (
                <button type="button" className="hover:underline" onClick={onList}>
                  {name}
                </button>
              ) : (
                <span className="truncate text-fg-3">{name}</span>
              )}
            </span>
          ))}
        </div>
      )}
      <div className="@container">
        <div className="flex min-h-14 items-center gap-2">
          <p className="min-w-0 truncate font-bold text-fg text-lg">{title}</p>
          {pill}
          <div className="ml-auto flex shrink-0 gap-2">
            {actions.map((name) =>
              headIcons[name] ? (
                <IconBtn
                  key={name}
                  icon={headIcons[name][0]}
                  label={headIcons[name][1]}
                  onClick={act[name]}
                  className={cn(!phone.includes(name) && 'hidden @min-[480px]:inline-grid')}
                />
              ) : (
                <Btn
                  key={name}
                  label={name}
                  solid={name === 'Create'}
                  icon={icons[name]}
                  after={menus.includes(name) ? IconSelector : undefined}
                  className={cn(
                    name !== 'Refresh' && (name.startsWith('Bulk') ? 'hidden @min-[760px]:inline-flex' : 'hidden @min-[560px]:inline-flex'),
                  )}
                />
              ),
            )}
            {primary && (
              <Btn solid label={primary} icon={adds ? IconPlus : undefined} className={cn(adds && 'hidden @min-[560px]:inline-flex')} />
            )}
          </div>
        </div>
        {children}
      </div>
    </div>
  )
}
