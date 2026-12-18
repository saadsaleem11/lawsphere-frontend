import { useEffect, useState } from 'react'
import { Sun, Moon } from 'lucide-react'

const KEY = 'ls_theme'
const media = () => window.matchMedia('(prefers-color-scheme: dark)')

function apply(dark) {
  document.documentElement.classList.toggle('dark', dark)
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#0B1320' : '#FBF9F4')
}

// Light / dark switch. Follows the device until the user picks one, then remembers the choice.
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
    apply(next)
    setDark(next)
    try { localStorage.setItem(KEY, next ? 'dark' : 'light') } catch { /* ignore */ }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={dark ? 'Light mode' : 'Dark mode'}
      className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#DAD5C9] bg-white text-[#B8913F] transition hover:border-[#C9A45C]"
    >
      {dark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  )
}