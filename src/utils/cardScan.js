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
  'khyber pakhtunkhwa islamabad of the for and identity association blood group address issue card member membership').split(' '))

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
    const options = [cleanName(ls[i].replace(isLabel, '').replace(/^\W{0,2}s?\s*(n[aoe0][mn]{1,2}e?)?\s*[:.\-]?\s*/i, '')), ...ls.slice(i + 1, i + 3).filter((l) => !FATHER_LABEL.test(l)).map(cleanName)].filter(Boolean)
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
// Bar Councils that issue advocates' licence cards in Pakistan, with the words each card prints.
const COUNCIL_WORDS = [
  ['Punjab Bar Council', /punjab/i],
  ['Sindh Bar Council', /\bsind[h]?\b/i],
  ['Khyber Pakhtunkhwa Bar Council', /khyber|pakhtun|\bk\.?\s?p\.?\s?k?\b\s*bar|n\.?\s?w\.?\s?f\.?\s?p/i],
  ['Balochistan Bar Council', /balo?u?chistan|baluchistan/i],
  ['Islamabad Bar Council', /islamabad/i],
  ['Azad Jammu & Kashmir Bar Council', /kashmir|\ba\.?\s?j\s?&?\s?k\b/i],
  ['Gilgit-Baltistan Bar Council', /gilgit|baltistan/i],
]

// A licence / enrolment number: letters, digits, "/" and "-", with at least two digits (LHR/12345/2015, IBC-2019-1234, A-12345).
function cleanNumber(v) {
  const raw = (v || '').replace(/\s+/g, '').replace(/[.,;:]+$/, '')
  if ((raw.match(/[0-9]/g) || []).length < 2) return ''
  // Parts that are mostly digits get their misread letters turned back into digits.
  return raw.split(/([/-])/).map((part) => {
    const d = (part.match(/[0-9]/g) || []).length
    return d >= part.length / 2 ? digitsOnly(part) : part
  }).join('').toUpperCase()
}

// Bar Council licence card of a Pakistani advocate: name, father's name, CNIC, council, licence number,
// level (Lower Courts / High Court / Supreme Court), dates of enrolment, validity and Bar Association.
export function parseLicence(text, councils = []) {
  const ls = lines(text)
  const flat = text.replace(/\s+/g, ' ')

  const named = COUNCIL_WORDS.find(([, re]) => re.test(flat) && /bar\s*c[o0]un[c]?[i1l]l?/i.test(flat))?.[0] ||
    (/pakistan\s*bar\s*c[o0]uncil/i.test(flat) ? 'Pakistan Bar Council' : '')
  const council = !councils.length || councils.includes(named) ? named : ''

  // Licence / enrolment number, after its label.
  let enrolment = ''
  const NUM_LABEL = /\b(?:enrol+ment|enrl|licen[cs]e|reg(?:istration)?|membership|card|adv(?:ocate)?\.?\s*id|b\.?\s?c\.?|i\.?d)\s*(?:no\b\.?|number|#|n[o0]\.)\s*[:.\-]?\s*/i
  for (let i = 0; i < ls.length && !enrolment; i++) {
    const m = ls[i].match(NUM_LABEL)
    if (!m) continue
    for (const chunk of [ls[i].slice(m.index + m[0].length), ls[i + 1] || '']) {
      const tok = chunk.match(/^[\s:.-]*([A-Za-z]{0,5}[0-9OoIlSB][A-Za-z0-9OoIlSB/\-.]{1,22})/)
      if (tok && !/^\d{1,2}[./-]\d{1,2}[./-]\d{4}$/.test(tok[1]) && tok[1].replace(/\D/g, '').length !== 13) { enrolment = cleanNumber(tok[1]); break }
    }
  }
  if (!enrolment) {
    const loose = flat.match(/\b([A-Z]{2,5}\s?[-/]\s?[0-9OoIlS]{3,7}(?:\s?[-/]\s?[0-9]{2,4})?)\b/)
    if (loose) enrolment = cleanNumber(loose[1])
  }

  // CNIC printed on the licence card.
  let cnic = ''
  const cm = text.match(/[0-9OoIlSB]{5}\s?[-–—.,]?\s?[0-9OoIlSB]{7}\s?[-–—.,]?\s?[0-9OoIlSB]/)
  if (cm) { const d = digitsOnly(cm[0]).replace(/\D/g, ''); if (d.length === 13) cnic = fmtCnic(d) }

  // Dates, each by the label on its line (or the line above it).
  let expiry = '', enrolledOn = '', hcDate = ''
  const kindOf = (l) => /\b(no\b\.?|number|#)/i.test(l) && !/valid|date/i.test(l) ? ''
    : /valid|up\s*to|upto|till|expir|renew/i.test(l) ? 'expiry'
    : /birth|d\.?\s?o\.?\s?b|issue/i.test(l) ? 'skip'
    : /\bh\.?\s?c\b|high\s*court/i.test(l) ? 'hc'
    : /enrol|\bl\.?\s?c\b|lower|district\s*court/i.test(l) ? 'lc' : ''
  ls.forEach((l, i) => {
    const ds = datesIn(l)
    if (!ds.length) return
    const k = kindOf(l.slice(0, ds[0].at)) || (i > 0 && !datesIn(ls[i - 1]).length ? kindOf(ls[i - 1]) : '')
    if (k === 'expiry' && !expiry) expiry = ds[ds.length - 1].iso
    else if (k === 'hc' && !hcDate) hcDate = ds[0].iso
    else if (k === 'lc' && !enrolledOn) enrolledOn = ds[0].iso
  })
  // Cards read as two columns (all labels first, then all values): match them up in order.
  const SO = /\b[SDW]\s*[/|\\]\s*[O0]\b/i
  const bare = (l) => !/[0-9]/.test(l) && !cleanName(l) && l.length < 45
  const dateLabels = ls.filter((l) => bare(l) && kindOf(l)).map(kindOf)
  const dateValues = ls.filter((l) => datesIn(l).length && !kindOf(l.slice(0, datesIn(l)[0].at))).map((l) => datesIn(l)[0].iso)
  if (dateLabels.length && dateValues.length) {
    dateLabels.forEach((k, i) => {
      const v = dateValues[i]
      if (!v) return
      if (k === 'expiry' && !expiry) expiry = v
      else if (k === 'hc' && !hcDate) hcDate = v
      else if (k === 'lc' && !enrolledOn) enrolledOn = v
    })
  }
  const all = [...new Set(datesIn(text).map((d) => d.iso))].sort()
  const now = new Date().toISOString().slice(0, 10)
  if (!expiry && all.length > 1) expiry = all[all.length - 1] > now ? all[all.length - 1] : ''
  if (!expiry && all.length === 1 && all[0] > now) expiry = all[0]
  if (!enrolledOn && all.length > 1) enrolledOn = all.find((d) => d !== expiry && d !== hcDate && d < now) || ''

  // Which courts the advocate may appear in.
  const level = /advocate\s*(?:of\s*the\s*)?supreme\s*court|\bA\.?S\.?C\b/i.test(flat) ? 'Supreme Court'
    : /advocate\s*(?:of\s*the\s*)?high\s*court|\bA\.?H\.?C\b/i.test(flat) || hcDate ? 'High Court'
    : /advocate|lower\s*court|\bl\.?\s?c\b/i.test(flat) ? 'Lower Courts' : ''

  // Bar Association the advocate belongs to, e.g. "District Bar Association Lahore".
  let barAssociation = ''
  for (let i = 0; i < ls.length && !barAssociation; i++) {
    if (!/bar\s*ass?o?c/i.test(ls[i])) continue
    let v = ls[i].replace(/^member\s*(of)?\s*[:.-]?\s*/i, '').replace(/^bar\s*ass?o?ciation\s*[:.-]?\s*/i, (m, o, rest) => (/bar\s*ass/i.test(ls[i].slice(m.length)) ? '' : m)).trim()
    if (/^bar\s*ass?o?ciation\s*:\s*$/i.test(ls[i])) v = ''
    if (/^bar\s*ass?o?ciation\s*[:.-]?$/i.test(v) && ls[i + 1]) v = `${ls[i + 1]} Bar Association`
    v = v.replace(/[^A-Za-z ().,&-]/g, ' ').replace(/\s+/g, ' ').trim()
    if (v.split(' ').length >= 3) barAssociation = v.replace(/\b([a-z])([a-z]*)/gi, (w, a, b) => a.toUpperCase() + b.toLowerCase())
  }

  // Names: "Name:", "Father's Name:", or "S/O", "D/O", "W/O" lines.
  const top = ls.filter((l) => !/bar\s*c[o0]uncil|bar\s*ass?o?c|identity\s*card|licen[cs]e\s*card/i.test(l))
  let father = afterLabel(top, FATHER_LABEL)
  if (!father) {
    const so = ls.map((l) => l.match(/\b[SDW]\s*[/|\\]\s*[O0]\b\.?\s*[:.-]?\s*(.*)$/i)).find((m) => m && cleanName(m[1]))
    if (so) father = cleanName(so[1])
  }
  let name = afterLabel(top, NAME_LABEL, FATHER_LABEL)
  if (!name) {
    const so = ls.findIndex((l) => /\b[SDW]\s*[/|\\]\s*[O0]\b/i.test(l))
    if (so > 0) name = cleanName(ls[so].split(/\b[SDW]\s*[/|\\]\s*[O0]\b/i)[0]) || cleanName(ls[so - 1])
  }
  if (!name || !father) {
    const nameLabels = top.filter((l) => bare(l) && (NAME_LABEL.test(l) || FATHER_LABEL.test(l) || SO.test(l)))
      .map((l) => (FATHER_LABEL.test(l) || SO.test(l) ? 'father' : 'name'))
    const nameValues = top.filter((l) => !bare(l) && !/[0-9]/.test(l) && !/bar\s*ass?o?c|advocate|court/i.test(l)).map(cleanName).filter(Boolean)
    nameLabels.forEach((k, i) => {
      if (!nameValues[i]) return
      if (k === 'name' && !name) name = nameValues[i]
      if (k === 'father' && !father) father = nameValues[i]
    })
  }
  if (!name) {
    const options = top.map(cleanName).filter((n) => n && n !== father)
    name = options.sort((x, y) => nameScore(y) - nameScore(x))[0] || ''
  }
  if (name && name === father) name = ''
  return { name, father, cnic, council, enrolment, level, enrolledOn, hcDate, barAssociation, expiry }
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
