import { flushSync } from 'react-dom'
import { useLang } from '../context/LanguageContext'

// Waits until the browser has painted the next frame, so the Urdu translation and
// the right-to-left layout are both in place before the cross-fade finishes.
const nextFrame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))

export default function LanguageToggle() {
  const { lang, setLang } = useLang()

  // Same soft cross-fade as the light/dark switch.
  function change(next) {
    if (next === lang) return
    const swap = () => {
      document.documentElement.lang = next
      document.documentElement.dir = next === 'ur' ? 'rtl' : 'ltr'
      flushSync(() => setLang(next))
      return nextFrame()
    }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce || !document.startViewTransition) {
      const root = document.documentElement
      if (!reduce) root.classList.add('theme-fade')
      swap()
      setTimeout(() => root.classList.remove('theme-fade'), 450)
      return
    }
    document.startViewTransition(swap)
  }

  const base = 'min-h-[44px] px-3 text-[13px] transition-colors duration-300 md:min-h-[40px]'
  const on = 'bg-[#0B2239] font-semibold text-white'
  const off = 'bg-white text-slate-700'
  return (
    <div role="group" aria-label="Language" dir="ltr" className="flex overflow-hidden rounded-lg border border-slate-300 bg-white">
      <button type="button" aria-pressed={lang === 'en'} onClick={() => change('en')} className={`${base} ${lang === 'en' ? on : off}`}>
        EN
      </button>
      <button type="button" aria-pressed={lang === 'ur'} onClick={() => change('ur')} className={`${base} ${lang === 'ur' ? on : off}`}>
        اردو
      </button>
    </div>
  )
}
