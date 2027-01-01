import type { MouseEvent } from 'react'

// The next 6 am or 6 pm, when the automatic day/night theme takes over again.
function nextSwitch(now = new Date()) {
  const next = new Date(now)
  const hour = now.getHours()
  next.setHours(hour < 6 ? 6 : hour < 18 ? 18 : 30, 0, 0, 0)
  return next.getTime()
}

function switchTheme() {
  const root = document.documentElement
  const dark = root.dataset.theme !== 'dark'
  if (dark) root.dataset.theme = 'dark'
  else delete root.dataset.theme
  try {
    localStorage.setItem('theme', dark ? 'dark' : 'light')
    localStorage.setItem('themeUntil', String(nextSwitch()))
  } catch {}
}

/** Switches the theme with a circle that opens from the click to the whole page. */
export function toggleTheme(event: MouseEvent<HTMLElement>) {
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return switchTheme()
  let { clientX: x, clientY: y } = event
  // A keyboard click has no position, so start from the middle of the button.
  if (event.detail === 0) {
    const box = event.currentTarget.getBoundingClientRect()
    x = box.left + box.width / 2
    y = box.top + box.height / 2
  }
  const root = document.documentElement
  root.style.setProperty('--theme-origin', `${x}px ${y}px`)
  // Colours change at once inside the circle; their usual fades would blur its edge.
  root.dataset.switching = ''
  document.startViewTransition(switchTheme).finished.finally(() => delete root.dataset.switching)
}
