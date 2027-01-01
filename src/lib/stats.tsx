import { createContext, type ReactNode, useContext } from 'react'

export interface Stats {
  stars: number | null
  forks: number | null
  releases: number | null
  pulls: number | null
  contributors: number | null
  /** File names in /assets/people/, most commits first, without bots. */
  photos: string[]
  /** `days` is its age at build time, so the first render matches the served page. */
  latestRelease: { version: string; date: string; days: number } | null
}

export const emptyStats: Stats = {
  stars: null,
  forks: null,
  releases: null,
  pulls: null,
  contributors: null,
  photos: [],
  latestRelease: null,
}

const StatsContext = createContext<Stats>(emptyStats)

export function StatsProvider({ stats, children }: { stats: Stats; children: ReactNode }) {
  return <StatsContext.Provider value={stats}>{children}</StatsContext.Provider>
}

export const daysSince = (date: string) => Math.max(0, Math.floor((Date.now() - Date.parse(date)) / 86_400_000))

export const useStats = () => useContext(StatsContext)

export const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 })
