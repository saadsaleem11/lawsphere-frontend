const pad = (n) => String(n).padStart(2, '0')

export const fmt = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const todayStr = () => fmt(new Date())

export function addDays(n, from = new Date()) {
  const d = new Date(from)
  d.setDate(d.getDate() + n)
  return fmt(d)
}

export const daysUntil = (date) =>
  Math.round((new Date(`${date}T00:00:00`) - new Date(`${todayStr()}T00:00:00`)) / 86400000)

export const niceDate = (date) =>
  new Date(`${date}T00:00:00`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
// A hearing date that has passed without the hearing being recorded.
export const isOverdue = (date) => !!date && daysUntil(date) < 0
