import { useLang } from '../context/LanguageContext'

export default function LanguageToggle() {
  const { lang, setLang } = useLang()
  const base = 'min-h-[44px] px-3 text-[13px] md:min-h-[40px]'
  const on = 'bg-[#0B2239] font-semibold text-white'
  const off = 'bg-white text-slate-700'
  return (
    <div role="group" aria-label="Language" dir="ltr" className="flex overflow-hidden rounded-lg border border-slate-300 bg-white">
      <button type="button" aria-pressed={lang === 'en'} onClick={() => setLang('en')} className={`${base} ${lang === 'en' ? on : off}`}>
        EN
      </button>
      <button type="button" aria-pressed={lang === 'ur'} onClick={() => setLang('ur')} className={`${base} ${lang === 'ur' ? on : off}`}>
        اردو
      </button>
    </div>
  )
}