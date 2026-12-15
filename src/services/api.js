import { cases } from '../data/cases'

const delay = (ms = 600) => new Promise((r) => setTimeout(r, ms))

// Demo ranking: keyword overlap. Real semantic search comes from the backend later.
function rank(c, query) {
  const words = query.toLowerCase().split(/\s+/).filter((w) => w.length > 2)
  if (!words.length) return c.score
  const text = `${c.title} ${c.keywords} ${c.passage}`.toLowerCase()
  const hits = words.filter((w) => text.includes(w)).length
  return Math.min(0.99, c.score * 0.7 + 0.3 * (hits / words.length))
}

export async function searchCases({ query = '', court = '', language = '', year = '' }) {
  await delay()
  return cases
    .filter((c) => !court || c.court === court)
    .filter((c) => !language || c.language === language)
    .filter((c) => !year || String(c.year) === year.trim())
    .map((c) => ({ ...c, score: rank(c, query) }))
    .sort((a, b) => b.score - a.score)
}

export async function getCase(id) {
  await delay(300)
  const found = cases.find((c) => c.id === Number(id))
  if (!found) throw new Error('Case not found')
  return found
}
export async function getCasesByIds(ids) {
  await delay(300)
  return ids.map((id) => cases.find((c) => c.id === id)).filter(Boolean)
}