export const STAGES = ['Filed', 'Evidence & review', 'Hearings', 'Judgment', 'Closed']

export function stageIndex(c) {
  if (c.status === 'Closed') return 4
  const i = STAGES.indexOf(c.stage)
  if (i >= 0) return i
  return c.status === 'Awaiting hearing' ? 2 : 1
}