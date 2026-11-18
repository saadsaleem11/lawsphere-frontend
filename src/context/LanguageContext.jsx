import { createContext, useContext, useEffect, useState } from 'react'
import { translations } from '../i18n/translations'

const Ctx = createContext(null)
const KEY = 'ls_lang'

function initial() {
  try {
    return localStorage.getItem(KEY) === 'ur' ? 'ur' : 'en'
  } catch {
    return 'en'
  }
}

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(initial)

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr'
  }, [lang])

  function setLang(l) {
    setLangState(l)
    try {
      localStorage.setItem(KEY, l)
    } catch {
      // storage unavailable, the choice lives in memory only
    }
  }

  const t = (key, fallback) => translations[lang][key] ?? translations.en[key] ?? fallback ?? key

  return <Ctx.Provider value={{ lang, setLang, t }}>{children}</Ctx.Provider>
}

export const useLang = () => useContext(Ctx)