import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { daysSince, type Stats } from '../src/lib/stats'

const repoApi = 'https://api.github.com/repos/yarsa/nepal-compliance'

async function getJson(url: string, headers: Record<string, string> = {}) {
  try {
    const response = await fetch(url, { headers, signal: AbortSignal.timeout(10000) })
    return response.ok ? await response.json() : null
  } catch {
    return null
  }
}

// Accounts that have committed code, most commits first.
async function getContributors(headers: Record<string, string>) {
  const accounts: { id: number; avatar_url: string; type: string }[] = []
  for (let page = 1; ; page++) {
    const list = await getJson(`${repoApi}/contributors?per_page=100&page=${page}`, headers)
    if (!Array.isArray(list)) return null
    accounts.push(...list)
    if (list.length < 100) return accounts
  }
}

// The total on the repository page also counts co-authors, which the API leaves out.
async function getContributorTotal() {
  try {
    const response = await fetch(
      'https://github.com/yarsa/nepal-compliance/contributors_list?current_repository=nepal-compliance&deferred=true',
      { headers: { 'x-requested-with': 'XMLHttpRequest' }, signal: AbortSignal.timeout(10000) },
    )
    const total = response.ok && (await response.text()).match(/title="([\d,]+)"/)?.[1]
    return total ? Number(total.replaceAll(',', '')) : null
  } catch {
    return null
  }
}

// Profile photos are saved here and published with the site, so visitors never contact GitHub for them.
export const photoDir = new URL('../.cache/people/', import.meta.url)
const FACES = 6
const MAX_BYTES = 60_000
const extensions: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }

async function savePhoto({ id, avatar_url }: { id: number; avatar_url: string }) {
  try {
    const url = new URL(avatar_url)
    if (url.hostname !== 'avatars.githubusercontent.com') return null
    url.searchParams.set('s', '96')
    const response = await fetch(url, { signal: AbortSignal.timeout(10000) })
    const extension = extensions[response.headers.get('content-type') ?? '']
    if (!response.ok || !extension) return null
    const photo = Buffer.from(await response.arrayBuffer())
    if (photo.length > MAX_BYTES) return null
    const name = `${id}.${extension}`
    await writeFile(new URL(name, photoDir), photo)
    return name
  } catch {
    return null
  }
}

async function fetchStats(): Promise<Stats> {
  const token = process.env.GITHUB_TOKEN
  const github: Record<string, string> = token ? { authorization: `Bearer ${token}` } : {}
  const [repo, docker, accounts, total, releases, latest] = await Promise.all([
    getJson(repoApi, github),
    getJson('https://hub.docker.com/v2/repositories/yarsalabs/nepal-compliance/'),
    getContributors(github),
    getContributorTotal(),
    getJson(`${repoApi}/releases?per_page=100`, github),
    // GitHub leaves drafts and beta versions out of this one.
    getJson(`${repoApi}/releases/latest`, github),
  ])
  await mkdir(photoDir, { recursive: true })
  const people = (accounts ?? []).filter((account) => account.type === 'User')
  const photos = await Promise.all(people.slice(0, FACES).map(savePhoto))
  return {
    stars: repo?.stargazers_count ?? null,
    forks: repo?.forks_count ?? null,
    releases: releases?.length ?? null,
    pulls: docker?.pull_count ?? null,
    contributors: total ?? accounts?.length ?? null,
    photos: photos.filter((name) => name !== null),
    latestRelease: latest && { version: latest.tag_name, date: latest.published_at, days: daysSince(latest.published_at) },
  }
}

// Local builds reuse the last complete result for an hour, so rebuilding does
// not spend GitHub's 60-an-hour anonymous limit and blank the numbers. CI
// always fetches fresh. A failed request hides that number, never invents one.
const cacheFile = new URL('../.cache/stats.json', import.meta.url)
const CACHE_MS = 60 * 60 * 1000

export async function loadStats(): Promise<Stats> {
  if (!process.env.CI) {
    try {
      const cached = JSON.parse(await readFile(cacheFile, 'utf8'))
      if (Date.now() - cached.at < CACHE_MS && cached.stats.releases) return cached.stats
    } catch {}
  }
  const stats = await fetchStats()
  if (!process.env.CI && stats.stars != null && stats.forks != null && stats.contributors != null && stats.latestRelease) {
    await mkdir(new URL('.', cacheFile), { recursive: true })
    await writeFile(cacheFile, JSON.stringify({ at: Date.now(), stats }))
  }
  return stats
}
