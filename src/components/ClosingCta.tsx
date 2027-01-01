import { IconArrowRight } from '@tabler/icons-react'
import { useState } from 'react'
import { cn } from '../lib/cn'
import { useStrings } from '../lib/i18n'
import { LinkButton } from './ui/button'
import { ValleyClock } from './ValleyClock'

const layers = ['range', 'birds', 'hills', 'water', 'town', 'flags']
// Hidden below sm and lazy, so phones don't download the drawing.
const art = 'absolute -bottom-px hidden h-auto select-none dark:hue-rotate-180 dark:invert'

export function ClosingCta() {
  const { t } = useStrings()
  const [still, setStill] = useState(false)
  const { title, action } = t.closing
  const drawing = cn('inset-x-0 w-full', still ? 'sm:block' : 'sm:motion-reduce:block')
  return (
    <section
      id="closing"
      aria-labelledby="closing-title"
      // The river fades into the footer, so cover the footer's top line.
      className={cn(
        'relative overflow-hidden px-5 pt-10 pb-20 text-center sm:h-[calc(13.5rem+24vw)] sm:pb-0',
        !still && 'sm:motion-safe:-mb-px sm:motion-safe:bg-page',
      )}
    >
      {!still &&
        layers.map((layer) => (
          <img
            key={layer}
            src={`/assets/art/valley/${layer}.svg`}
            alt=""
            width={1560}
            height={550}
            loading="lazy"
            decoding="async"
            onError={() => setStill(true)}
            className={cn(art, 'valley-layer max-w-none sm:motion-safe:block')}
          />
        ))}
      {!still && <ValleyClock viewBox="-60 0 1560 550" className={cn(art, 'valley-layer max-w-none sm:motion-safe:block')} />}
      {/* One static drawing, for reduced motion or if a layer fails to load. */}
      <img
        src="/assets/art/kathmandu-valley.svg"
        alt=""
        width={1440}
        height={520}
        loading="lazy"
        decoding="async"
        className={cn(art, drawing)}
      />
      <ValleyClock viewBox="0 0 1440 520" className={cn(art, drawing)} />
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
