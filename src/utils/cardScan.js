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

// Reads one card and returns the details found. onProgress gets a number from 0 to 100.
// First pass reads the card as a page. If the name or number is still missing, a second pass reads it as
// scattered text (better for tilted or busy cards) and fills only the gaps.
export async function readCard(file, kind, councils = [], onProgress = () => {}) {
  const [T, canvas] = await Promise.all([loadReader(), prepare(file)])
  let pass = 0
  const worker = await T.createWorker('eng', 1, {
    logger: (m) => { if (m.status === 'recognizing text') onProgress(Math.round((pass === 0 ? 0 : 50) + m.progress * (pass === 0 ? 100 : 50))) },
  })
  const parse = (text) => (kind === 'cnic' ? parseCnic(text) : parseLicence(text, councils))
  try {
    const first = parse((await worker.recognize(canvas)).data.text || '')
    const key = kind === 'cnic' ? ['name', 'cnic'] : ['enrolment', 'expiry']
    if (key.every((k) => first[k])) return first
    pass = 1
    await worker.setParameters({ tessedit_pageseg_mode: '11' })
    const second = parse((await worker.recognize(canvas)).data.text || '')
    return Object.fromEntries(Object.keys(first).map((k) => [k, first[k] || second[k] || '']))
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

// Words printed on cards as labels. Matched as WHOLE words only, so names such as Babar, Akbar or
// Nadra Bibi are never mistaken for labels ("bar", "nadra").
const LABEL_WORDS = new Set(('pakistan national identity card republic islamic gender country stay birth issue expiry ' +
  'signature holder number father husband name council bar advocate licence license enrolment enrollment valid date ' +
  'member court government male female upto validity secretary high lower district punjab sindh balochistan ' +
  'khyber pakhtunkhwa islamabad of the for and identity').split(' '))

// Common words in Pakistani names. A line made of these is very likely the person's name.
const NAME_WORDS = new Set(('muhammad mohammad muhammed ali ahmed ahmad khan hassan hussain husain bibi begum fatima ayesha aisha ' +
  'zainab maryam sana iqbal akbar babar azam asif imran usman umar omer omar bilal hamza saad zeeshan faisal kashif tariq raza ' +
  'riaz shah butt malik chaudhry chaudhary qureshi sheikh shaikh siddiqui javed jawad noor nadia naveed waqas waseem nasir ' +
  'abdul rehman rahman ghulam rasool akhtar aslam yousaf yusuf ibrahim ismail khalid arshad sajid rashid hamid zahid saeed ' +
  'mahmood mehmood nawaz sharif kamran adnan farhan irfan rizwan salman sultan haider abbas zafar anwar shahid amjad ' +
  'mumtaz parveen shabana rubina nasreen kausar kulsoom amna hira mehwish samina saima uzma huma kiran nida sadia ' +
  'mian rana jutt gill bhatti awan niazi khattak afridi baloch memon ansari hashmi naqvi rizvi zaidi jafri gillani').split(' '))

// Letters in a line that look like a name: 2–5 words of letters, none of them a card label.
// Stray one- and two-letter bits at either end (reading noise) are dropped first.
function cleanName(s) {
  let words = (s || '').replace(/[^A-Za-z .'-]/g, ' ').replace(/[.'-]+(\s|$)/g, ' ').split(/\s+/).filter(Boolean)
  while (words.length && words[0].length < 3 && !NAME_WORDS.has(words[0].toLowerCase())) words.shift()
  while (words.length && words[words.length - 1].length < 3 && !NAME_WORDS.has(words[words.length - 1].toLowerCase())) words.pop()
  if (words.length < 2 || words.length > 5) return ''
  if (words.some((w) => LABEL_WORDS.has(w.toLowerCase()))) return ''
  if (words.filter((w) => w.length >= 3 && /[aeiouy]/i.test(w)).length < 2) return ''
  return words.map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase()).join(' ')
}

// How much a cleaned line looks like a real name: known name words count most.
function nameScore(n) {
  if (!n) return -1
  const words = n.toLowerCase().split(' ')
  const known = words.filter((w) => NAME_WORDS.has(w)).length
  return known * 3 + (known === words.length ? 2 : 0) - words.filter((w) => w.length < 3).length
}

// Label lines, allowing for common misreads: "Nome", "Narne", "Fother Name".
const NAME_LABEL = /^\W{0,3}(n[aoe0][mn]{1,2}e?|narne)\b/i
const FATHER_LABEL = /\b(f[aoe]th[eo]r|husband)\b|^\W{0,3}f[aoe]\w{0,3}r\s+n[aoe0][mn]/i

// The name printed after a label: the rest of that line, or the best of the next two lines.
function afterLabel(ls, isLabel, notLabel) {
  for (let i = 0; i < ls.length; i++) {
    if (!isLabel.test(ls[i]) || (notLabel && notLabel.test(ls[i]))) continue
    const options = [cleanName(ls[i].replace(isLabel, '')), ...ls.slice(i + 1, i + 3).filter((l) => !FATHER_LABEL.test(l)).map(cleanName)].filter(Boolean)
    if (options.length) return options.sort((x, y) => nameScore(y) - nameScore(x))[0]
  }
  return ''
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
  // Dashes are often read as dots or spaces: 61101-1122334.5
  const m = text.match(/[0-9OoIlSB]{5}\s?[-–—.,]?\s?[0-9OoIlSB]{7}\s?[-–—.,]?\s?[0-9OoIlSB]/)
  if (m) {
    const d = digitsOnly(m[0]).replace(/\D/g, '')
    if (d.length === 13) cnic = fmtCnic(d)
  }
  const dates = datesIn(text).map((x) => x.iso)
  const sorted = [...new Set(dates)].sort()
  // Only the top part of the card holds names: stop at the Gender / Identity Number rows.
  const stop = ls.findIndex((l) => /gender|identity\s*n|country\s*of/i.test(l))
  const top = stop > 0 ? ls.slice(0, stop) : ls
  let father = afterLabel(top, FATHER_LABEL)
  let name = afterLabel(top, NAME_LABEL, FATHER_LABEL)
  if (name && name === father) name = ''
  // No label found: the most name-like lines, in card order (name first, father's name second).
  if (!name || !father) {
    const cands = top.map(cleanName).filter((n) => n && nameScore(n) >= 3 && n !== name && n !== father)
    if (!name) name = cands.shift() || ''
    if (!father) father = cands.find((n) => n !== name) || ''
  }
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
