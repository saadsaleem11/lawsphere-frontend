import { cases } from '../data/cases'

const delay = (ms = 600) => new Promise((r) => setTimeout(r, ms))

// Demo ranking: keyword overlap. Real semantic search comes from the backend later.
const STOP = new Set(['the', 'and', 'for', 'with', 'case', 'cases', 'law', 'court', 'under', 'from', 'that', 'this', 'about'])
const queryWords = (query) => query.toLowerCase().split(/[\s,.;:()]+/).filter((w) => w.length > 2 && !STOP.has(w))
function hitsOf(c, words) {
  const text = `${c.title} ${c.keywords} ${c.passage}`.toLowerCase()
  // "bail" also finds "bails", "eviction" also finds "evict".
  return words.filter((w) => text.includes(w) || (w.length > 4 && text.includes(w.replace(/(s|es|ion|ed|ing)$/, '')))).length
}
function rank(c, words) {
  if (!words.length) return c.score
  return Math.min(0.99, c.score * 0.4 + 0.6 * (hitsOf(c, words) / words.length))
}

export async function searchCases({ query = '', court = '', language = '', year = '' }) {
  await delay()
  const words = queryWords(query)
  return cases
    .filter((c) => !court || c.court === court)
    .filter((c) => !language || c.language === language)
    .filter((c) => !year || String(c.year) === year.trim())
    // A case that shares no word with the search is not a result.
    .filter((c) => !words.length || hitsOf(c, words) > 0)
    .map((c) => ({ ...c, score: rank(c, words) }))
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