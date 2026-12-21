// Reads a CNIC or Bar Council licence card from a photo, in the browser.
// The text reader (Tesseract.js) is loaded from a CDN the first time it is needed, so it adds nothing
// to the app until someone scans a card. Every value it finds is only a suggestion: the person checks
// and corrects it, and the admin still verifies lawyers.

const CDN = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js'
let loading = null

function loadReader() {
  if (typeof window !== 'undefined' && window.Tesseract) return Promise.resolve(window.Tesseract)
  if (!loading) {
    loading = new Promise((resolve, reject) => {
      const s = document.createElement('script')
      s.src = CDN
      s.async = true
      s.onload = () => (window.Tesseract ? resolve(window.Tesseract) : reject(new Error('reader')))
      s.onerror = () => { loading = null; reject(new Error('reader')) }
      document.head.appendChild(s)
    })
  }
  return loading
}

// Grey, larger and higher-contrast copies read much better than raw phone photos.
function prepare(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const scale = Math.min(2.5, Math.max(1, 1800 / img.width))
      const c = document.createElement('canvas')
      c.width = Math.round(img.width * scale)
      c.height = Math.round(img.height * scale)
      const g = c.getContext('2d')
      g.filter = 'grayscale(1) contrast(1.35)'
      g.drawImage(img, 0, 0, c.width, c.height)
      URL.revokeObjectURL(url)
      resolve(c)
    }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('image')) }
    img.src = url
  })
}

// Returns the text on the card. onProgress gets a number from 0 to 100.
export async function readCardText(file, onProgress = () => {}) {
  const [T, canvas] = await Promise.all([loadReader(), prepare(file)])
  const worker = await T.createWorker('eng', 1, {
    logger: (m) => { if (m.status === 'recognizing text') onProgress(Math.round(m.progress * 100)) },
  })
  try {
    const { data } = await worker.recognize(canvas)
    return data.text || ''
  } finally {
    worker.terminate()
  }
}

// ── Picking the details out of the text ──

// In number-like words, letters the reader often confuses with digits are turned back into digits.
const digitsOnly = (s) => s.replace(/[Oo]/g, '0').replace(/[Il|!]/g, '1').replace(/[Ss]/g, '5').replace(/B/g, '8').replace(/Z/g, '2')

const lines = (text) => text.split(/\r?\n/).map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean)

// Every date on the card, as yyyy-mm-dd, in the order they appear. Cards print dd.mm.yyyy or dd-mm-yyyy.
function datesIn(text) {
  const out = []
  const re = /([0-9OoIlSB]{1,2})\s?[./-]\s?([0-9OoIlSB]{1,2})\s?[./-]\s?([0-9OoIlSB]{4})/g
  let m
  while ((m = re.exec(text))) {
    const [d, mo, y] = [m[1], m[2], m[3]].map((x) => Number(digitsOnly(x)))
    if (d >= 1 && d <= 31 && mo >= 1 && mo <= 12 && y >= 1900 && y <= 2100) {
      out.push({ iso: `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`, at: m.index })
    } else {
      re.lastIndex = m.index + 1 // e.g. "814.08.1995" where a number ran into the date: try again one place on
    }
  }
  return out
}

// A person's name: letters and spaces only, 2–4 words, not a label printed on the card.
const LABELS = /pakistan|national|identity|card|republic|islamic|gender|country|stay|birth|issue|expiry|signature|holder|number|father|husband|name|council|bar|advocate|licen|enrol|valid|date|member|high court|lower court|government|nadra|male|female/i
function cleanName(s) {
  const v = (s || '').replace(/[^A-Za-z .'-]/g, ' ').replace(/\s+/g, ' ').trim()
  const words = v.split(' ').filter((w) => w.length > 1 || /^[A-Z]$/.test(w))
  if (words.length < 2 || words.length > 5 || LABELS.test(v)) return ''
  return words.map((w) => (w.length > 1 ? w[0].toUpperCase() + w.slice(1).toLowerCase() : w)).join(' ')
}

// The value printed after a label: on the same line ("Name: Ali Khan") or on the next line.
function after(ls, label, skip) {
  for (let i = 0; i < ls.length; i++) {
    if (!label.test(ls[i]) || (skip && skip.test(ls[i]))) continue
    const same = cleanName(ls[i].replace(label, '').replace(/^[\s:.-]+/, ''))
    if (same) return same
    for (let j = i + 1; j < Math.min(i + 3, ls.length); j++) {
      const next = cleanName(ls[j])
      if (next) return next
    }
  }
  return ''
}

const fmtCnic = (d) => `${d.slice(0, 5)}-${d.slice(5, 12)}-${d.slice(12)}`

// CNIC front: name, father's name, CNIC number, date of birth, date of expiry.
export function parseCnic(text) {
  const ls = lines(text)
  let cnic = ''
  const m = text.match(/[0-9OoIlSB]{5}\s?[-–—]?\s?[0-9OoIlSB]{7}\s?[-–—]?\s?[0-9OoIlSB]/)
  if (m) {
    const d = digitsOnly(m[0]).replace(/\D/g, '')
    if (d.length === 13) cnic = fmtCnic(d)
  }
  const dates = datesIn(text).map((x) => x.iso)
  const sorted = [...new Set(dates)].sort()
  // Labels can be lost on a blurry photo; then the first two name-like lines are the name and father's name.
  const plain = ls.map(cleanName).filter(Boolean)
  const name = after(ls, /^\s*name\b/i, /father|husband/i) || after(ls, /\bname\b/i, /father|husband/i) || plain[0] || ''
  const father = after(ls, /(father|husband)\s*name/i) || plain.find((x) => x !== name) || ''
  return {
    name,
    father,
    cnic,
    dob: sorted.length >= 2 ? sorted[0] : '',
    expiry: sorted.length >= 2 ? sorted[sorted.length - 1] : '',
  }
}

// Bar Council licence card: name, enrolment number, Bar Council, valid-until date.
export function parseLicence(text, councils = []) {
  const ls = lines(text)
  const flat = text.replace(/\s+/g, ' ')
  const council = councils.find((c) => new RegExp(c.split(' ')[0], 'i').test(flat) && /bar\s*council/i.test(flat)) || ''
  let enrolment = ''
  const e = flat.match(/(?:enrol+ment|licen[cs]e|registration|reg\.?)\s*(?:no\.?|number|#)?\s*[:.-]?\s*([A-Z]{2,5}\s?[-/]\s?[0-9OoIlS]{2,7}|[0-9OoIlS]{3,7})\b/i)
  if (e) {
    const raw = e[1].replace(/\s+/g, '')
    const cut = raw.search(/[-/][^-/]*$/)
    enrolment = (cut > 0 ? raw.slice(0, cut + 1) + digitsOnly(raw.slice(cut + 1)) : digitsOnly(raw)).toUpperCase()
  }
  const dates = datesIn(text)
  // The date printed after "valid", "upto" or "expiry" is the one that matters; otherwise the latest.
  const lab = flat.search(/valid|up\s*to|upto|expir/i)
  const pick = (lab >= 0 && dates.length ? datesIn(flat).find((d) => d.at > lab) : null)?.iso || [...dates.map((d) => d.iso)].sort().pop() || ''
  const name = after(ls, /\bname\b/i, /father|husband/i) || ls.map(cleanName).find(Boolean) || ''
  return { name, enrolment, council, expiry: pick }
}

// True when two names are the same person, ignoring order, case and short words like "bin".
export function sameName(a, b) {
  const words = (s) => (s || '').toLowerCase().replace(/[^a-z ]/g, ' ').split(' ').filter((w) => w.length > 2).sort()
  const x = words(a)
  const y = words(b)
  if (!x.length || !y.length) return true
  const common = x.filter((w) => y.includes(w)).length
  return common >= Math.min(2, Math.min(x.length, y.length))
}
