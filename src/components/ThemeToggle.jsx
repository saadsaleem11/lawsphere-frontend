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
// The new theme spreads out in a circle from the button; older browsers get a soft colour fade.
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

  function toggle(e) {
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

    const r = e.currentTarget.getBoundingClientRect()
    const x = r.left + r.width / 2
    const y = r.top + r.height / 2
    const end = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
    const t = document.startViewTransition(swap)
    t.ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
        { duration: 550, easing: 'cubic-bezier(.4, 0, .2, 1)', pseudoElement: '::view-transition-new(root)' },
      )
    })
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