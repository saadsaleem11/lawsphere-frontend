import { useEffect, useState } from 'react'
import { useLang } from '../context/LanguageContext'
import { phrases, patterns } from './urdu'

// Translates the English text on screen into Urdu when the Urdu toggle is on,
// and puts the English back when it is switched off. Pages need no changes.
// Text people typed (inputs, text areas) is never touched.

const MISSING_KEY = 'ls_missing_urdu'
const ATTRS = ['placeholder', 'aria-label', 'title']
const SKIP = '[data-no-translate], textarea, script, style, code, pre, [contenteditable="true"]'

const lower = new Map(Object.entries(phrases).map(([en, ur]) => [en.toLowerCase(), ur]))

// Turns each pattern such as "Due in {#0} day{s}" into a regular expression.
const compiled = Object.entries(patterns).map(([en, ur]) => {
  const parts = en.split(/(\{#?\d\}|\{s\})/)
  const groups = []
  const source = parts
    .map((p) => {
      if (p === '{s}') { groups.push('s'); return '(s?)' }
      const m = p.match(/^\{(#?\d)\}$/)
      if (m) { groups.push(m[1]); return m[1].startsWith('#') ? '([\\d.,]+)' : '(.+?)' }
      return p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    })
    .join('')
  return { re: new RegExp(`^${source}$`), groups, ur }
})

const word = (s) => phrases[s] || lower.get(s.toLowerCase())

// Dates such as "23 Dec", "Wed, 23 Dec 2026, 10:15 AM" or "Sun · December": only the month and day names change.
const MONTHS = ['جنوری', 'فروری', 'مارچ', 'اپریل', 'مئی', 'جون', 'جولائی', 'اگست', 'ستمبر', 'اکتوبر', 'نومبر', 'دسمبر']
const MONTH_EN = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december']
const DAYS = { sun: 'اتوار', mon: 'پیر', tue: 'منگل', wed: 'بدھ', thu: 'جمعرات', fri: 'جمعہ', sat: 'ہفتہ' }
function dateWord(w) {
  const l = w.toLowerCase()
  if (l === 'am') return 'صبح'
  if (l === 'pm') return 'شام'
  const m = MONTH_EN.findIndex((x) => x === l || (l.length >= 3 && x.startsWith(l) && (l.length === 3 || l === 'sept')))
  if (m >= 0) return MONTHS[m]
  const d = Object.keys(DAYS).find((k) => l === k || (l.startsWith(k) && /^(sun|mon|tues|wednes|thurs|fri|satur)day$/.test(l)))
  return d ? DAYS[d] : null
}
function dateLike(s) {
  const words = s.match(/[A-Za-z]+/g)
  if (!words || !words.every(dateWord)) return null
  return s.replace(/[A-Za-z]+/g, (w) => dateWord(w))
}

// A gap may hold a name or a number, but not an English sentence: that would
// leave half-English, half-Urdu text, so the pattern is skipped instead.
const looksEnglish = (v) => /\b[a-z]{3,}\b/.test(v) && !/[\u0600-\u06FF]/.test(v)

function fill(p, m) {
  let ok = true
  const out = p.ur.replace(/\{(#?\d)\}/g, (_, key) => {
    const v = m[p.groups.indexOf(key) + 1] ?? ''
    if (key.startsWith('#')) return v
    const t = word(v.trim()) || dateLike(v.trim())
    if (t) return t
    if (looksEnglish(v)) ok = false
    // English month and day names inside a gap ("CR-2026-014, 26 Dec 2026") still become Urdu.
    return v.replace(/[A-Za-z]+/g, (w) => dateWord(w) || w)
  })
  return ok ? out : null
}

function lookup(s) {
  const direct = word(s) || dateLike(s)
  if (direct) return direct
  // "Ayesha Khan · 19 Dec 2026, 10:15": translate each part on its own first.
  if (s.includes(' · ')) {
    const parts = s.split(' · ')
    const out = parts.map((x) => lookup(x.trim()) || x)
    if (out.some((x, i) => x !== parts[i])) return out.join(' · ')
  }
  for (const p of compiled) {
    const m = s.match(p.re)
    const out = m && fill(p, m)
    if (out) return out
  }
  const end = s.match(/^(.+?)([.:!?…]+)$/)
  if (end) {
    const t = word(end[1])
    if (t) return t + (end[2] === '.' ? '\u06D4' : end[2])
  }
  if (s.includes(' · ')) {
    const parts = s.split(' · ')
    const out = parts.map((x) => lookup(x.trim()) || x)
    if (out.some((x, i) => x !== parts[i])) return out.join(' · ')
  }
  return null
}

// Words with no Urdu yet are remembered, so they can be added to urdu.js later.
const missing = new Set(readMissing())
let saveTimer = null
function readMissing() {
  try {
    return JSON.parse(localStorage.getItem(MISSING_KEY) || '[]')
  } catch {
    return []
  }
}
function note(s) {
  if (s.length > 150 || s.includes('@') || !/[a-z]{3,}/.test(s)) return
  let i = 0
  const key = s.replace(/\d+([.,]\d+)*/g, () => `{#${i++}}`)
  if (missing.has(key) || missing.size >= 500) return
  missing.add(key)
  clearTimeout(saveTimer)
  saveTimer = setTimeout(() => {
    try {
      localStorage.setItem(MISSING_KEY, JSON.stringify([...missing]))
    } catch {
      // storage unavailable, the list lives in memory only
    }
    window.dispatchEvent(new Event('ls-missing'))
  }, 500)
}

function translate(raw, log = true) {
  const core = raw.trim()
  if (!core || !/[A-Za-z]/.test(core)) return null
  const ur = lookup(core)
  if (!ur) {
    if (log && !/[\u0600-\u06FF]/.test(core)) note(core)
    return null
  }
  return raw.replace(core, ur)
}

const textRec = new WeakMap()
const joinRec = new WeakMap()
const attrRec = new WeakMap()
const touched = new Set()

const skipped = (el) => !el || !!el.closest(SKIP)

// An <option> without a value uses its text as its value; keep the English one.
function keepOptionValue(el, en) {
  if (el && el.tagName === 'OPTION' && !el.hasAttribute('value')) el.setAttribute('value', en.trim())
}

function doText(node, log = true) {
  const cur = node.nodeValue
  const rec = textRec.get(node)
  if (rec && cur === rec.ur) return true
  const ur = translate(cur, log)
  if (!ur || ur === cur) {
    textRec.delete(node)
    return false
  }
  keepOptionValue(node.parentElement, cur)
  textRec.set(node, { en: cur, ur })
  touched.add(node)
  node.nodeValue = ur
  return true
}

// React splits "Showing {n} of {m} entries" into several text pieces; join them first.
function doJoined(el) {
  const nodes = [...el.childNodes]
  const rec = joinRec.get(el)
  const ours = (n, i) => rec && rec.nodes[i] === n && n.nodeValue === rec.set[i]
  if (rec && nodes.length === rec.nodes.length && nodes.every(ours)) return
  const en = nodes.map((n, i) => (ours(n, i) ? rec.en[i] : n.nodeValue))
  const whole = en.join('')
  const ur = translate(whole, false)
  if (!ur) {
    if (rec) nodes.forEach((n, i) => { if (ours(n, i)) n.nodeValue = rec.en[i] })
    joinRec.delete(el)
    const any = nodes.map((n) => doText(n, false)).some(Boolean)
    if (!any) translate(whole, true)
    return
  }
  keepOptionValue(el, whole)
  const set = nodes.map((_, i) => (i === 0 ? ur : ''))
  nodes.forEach((n, i) => { n.nodeValue = set[i] })
  joinRec.set(el, { nodes, en, set })
  touched.add(el)
}

function doAttrs(el) {
  for (const name of ATTRS) {
    const cur = el.getAttribute(name)
    if (!cur) continue
    const recs = attrRec.get(el) || {}
    if (recs[name] && recs[name].ur === cur) continue
    const ur = translate(cur)
    if (!ur) continue
    recs[name] = { en: cur, ur }
    attrRec.set(el, recs)
    touched.add(el)
    el.setAttribute(name, ur)
  }
}

function doElement(el) {
  if (el && el.tagName === 'TEXTAREA' && !el.closest('[data-no-translate]')) return doAttrs(el)
  if (skipped(el)) return
  doAttrs(el)
  const kids = [...el.childNodes]
  const texts = kids.filter((n) => n.nodeType === 3)
  if (kids.length >= 2 && texts.length === kids.length) doJoined(el)
  else texts.forEach((n) => { if (n.nodeValue.trim()) doText(n) })
}

function walk(root) {
  if (root.nodeType === 3) return root.parentElement && doElement(root.parentElement)
  if (root.nodeType !== 1 || skipped(root)) return
  doElement(root)
  const it = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT)
  while (it.nextNode()) doElement(it.currentNode)
}

function restoreAll() {
  for (const item of touched) {
    if (item.nodeType === 3) {
      const rec = textRec.get(item)
      if (rec && item.nodeValue === rec.ur) item.nodeValue = rec.en
      textRec.delete(item)
      continue
    }
    const j = joinRec.get(item)
    if (j) {
      j.nodes.forEach((n, i) => { if (n.nodeValue === j.set[i]) n.nodeValue = j.en[i] })
      joinRec.delete(item)
    }
    const recs = attrRec.get(item)
    if (recs) {
      Object.entries(recs).forEach(([name, r]) => { if (item.getAttribute(name) === r.ur) item.setAttribute(name, r.en) })
      attrRec.delete(item)
    }
  }
  touched.clear()
}

function downloadMissing() {
  const lines = [...missing].map((s) => `  ${JSON.stringify(s)}: '',`)
  const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain' }))
  const a = document.createElement('a')
  a.href = url
  a.download = 'missing-urdu-words.txt'
  a.click()
  URL.revokeObjectURL(url)
}

export default function AutoTranslate() {
  const { lang } = useLang()
  const [count, setCount] = useState(missing.size)

  useEffect(() => {
    if (lang !== 'ur') {
      restoreAll()
      return undefined
    }
    walk(document.body)
    const obs = new MutationObserver((records) => {
      for (const r of records) {
        if (r.type === 'characterData') r.target.parentElement && doElement(r.target.parentElement)
        else if (r.type === 'attributes') doAttrs(r.target)
        else {
          if (r.target.nodeType === 1) doElement(r.target)
          r.addedNodes.forEach(walk)
        }
      }
      obs.takeRecords() // drop the changes this translator just made
    })
    obs.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS })
    return () => obs.disconnect()
  }, [lang])

  useEffect(() => {
    const update = () => setCount(missing.size)
    window.addEventListener('ls-missing', update)
    return () => window.removeEventListener('ls-missing', update)
  }, [])

  // Only while developing (npm run dev), and only in Urdu: a small button to download missing words.
  if (!import.meta.env.DEV || lang !== 'ur' || count === 0) return null
  return (
    <div data-no-translate dir="ltr" className="fixed bottom-24 left-3 z-50 flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2 py-1 text-xs text-amber-900 shadow md:bottom-4">
      <button type="button" onClick={downloadMissing} className="min-h-[32px] rounded-full px-2 font-semibold">
        Missing Urdu: {count} ⬇
      </button>
      <button
        type="button"
        aria-label="Clear the missing list"
        onClick={() => { missing.clear(); try { localStorage.removeItem(MISSING_KEY) } catch { /* ignore */ } setCount(0) }}
        className="min-h-[32px] rounded-full px-2"
      >
        ✕
      </button>
    </div>
  )
}
