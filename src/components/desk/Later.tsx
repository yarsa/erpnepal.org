import { type ReactNode, Suspense } from 'react'
import { useDesk } from './context'

/** Holds lazy parts back until the page is interactive: the pre-rendered HTML can't wait for their code. */
export function Later({ fallback = null, children }: { fallback?: ReactNode; children: ReactNode }) {
  const { ready } = useDesk()
  return ready ? <Suspense fallback={fallback}>{children}</Suspense> : fallback
}
