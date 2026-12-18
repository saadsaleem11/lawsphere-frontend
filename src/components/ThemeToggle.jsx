import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { Sun, Moon } from 'lucide-react'

const KEY = 'ls_theme'
const media = () => window.matchMedia('(prefers-color-scheme: dark)')

function apply(dark) {
  document.documentElement.classList.toggle('dark', dark)
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#0B1320' : '#FBF9F4')
}

// Light / dark switch. Follows the device until the user picks one, then remembers the choice.
// The page cross-fades softly into the new theme; older browsers fade the colours instead.
export default function ThemeToggle() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))

  useEffect(() => {
    const m = media()
    const follow = (e) => {
      let saved = null
      try { saved = localStorage.getItem(KEY) } catch { /* ignore */ }
      if (!saved) { apply(e.matches); setDark(e.matches) }
    }
    m.addEventListener('change', follow)
    return () => m.removeEventListener('change', follow)
  }, [])

  function toggle() {
    const next = !dark
    try { localStorage.setItem(KEY, next ? 'dark' : 'light') } catch { /* ignore */ }
    const swap = () => {
      apply(next)
      flushSync(() => setDark(next))
    }

    const root = document.documentElement
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) return swap()

    if (!document.startViewTransition) {
      root.classList.add('theme-fade')
      swap()
      setTimeout(() => root.classList.remove('theme-fade'), 450)
      return
    }

    document.startViewTransition(swap)
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={dark ? 'Light mode' : 'Dark mode'}
      className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-lg border border-[#DAD5C9] bg-white text-[#B8913F] transition hover:border-[#C9A45C] active:scale-95"
    >
      <span key={dark ? 'sun' : 'moon'} className="theme-icon">
        {dark ? <Sun size={18} /> : <Moon size={18} />}
      </span>
    </button>
  )
}