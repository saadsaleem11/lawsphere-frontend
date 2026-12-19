import { flushSync } from 'react-dom'
import { useLang } from '../context/LanguageContext'

// A quick fade just for the language switch (0.2s), faster than the light/dark one.
if (typeof document !== 'undefined' && !document.getElementById('lang-fade-css')) {
  const st = document.createElement('style')
  st.id = 'lang-fade-css'
  st.textContent =
    'html.lang-fast::view-transition-old(root),html.lang-fast::view-transition-new(root){animation-duration:.2s!important;animation-timing-function:ease-out!important}'
  document.head.appendChild(st)
}

export default function LanguageToggle() {
  const { lang, setLang } = useLang()

  function change(next) {
    if (next === lang) return
    const root = document.documentElement
    const swap = () => {
      root.lang = next
      root.dir = next === 'ur' ? 'rtl' : 'ltr'
      flushSync(() => setLang(next))
    }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce || !document.startViewTransition) return swap()
    root.classList.add('lang-fast')
    const vt = document.startViewTransition(swap)
    vt.finished.finally(() => root.classList.remove('lang-fast'))
  }

  const base = 'min-h-[44px] px-3 text-[13px] md:min-h-[40px]'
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
