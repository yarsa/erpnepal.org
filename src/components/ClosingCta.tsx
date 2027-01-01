import { IconArrowRight } from '@tabler/icons-react'
import { useStrings } from '../lib/i18n'
import { LinkButton } from './ui/button'

export function ClosingCta() {
  const { t } = useStrings()
  const { title, action } = t.closing
  return (
    <section
      id="closing"
      aria-labelledby="closing-title"
      className="relative overflow-hidden px-5 pt-10 pb-20 text-center sm:h-[calc(13.5rem+22vw)] sm:pb-0"
    >
      {/* Lazy and hidden below sm, so phones don't download the drawing. */}
      <img
        src="/assets/art/kathmandu-valley.svg"
        alt=""
        width={1440}
        height={520}
        loading="lazy"
        decoding="async"
        className="absolute inset-x-0 -bottom-px hidden h-auto w-full max-w-none select-none sm:block dark:hue-rotate-180 dark:invert"
      />
      <div className="relative">
        <h2 id="closing-title" className="heading text-4xl md:text-5xl">
          {title}
        </h2>
        <LinkButton
          href={action.href}
          variant="solid"
          size="xl"
          className="mt-6 dark:bg-orange-700 dark:font-semibold dark:text-white dark:hover:bg-orange-800 dark:hover:opacity-100"
        >
          {action.label}
          <IconArrowRight className="size-4" aria-hidden="true" />
        </LinkButton>
      </div>
    </section>
  )
}
