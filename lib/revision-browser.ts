import type { RevisionChange as RecordChange } from './revisions'

export type RevisionChange = Omit<RecordChange, 'datasets'>

/**
 * Changes grouped for rendering, preserving the order the generator emitted.
 *
 * Deliberately NOT re-sorted: the generator orders by declared category, then kind,
 * then label, and re-deriving that here would be a second ordering rule that could
 * disagree with the one the record was written in.
 */
export function groupByCategory(
  changes: RevisionChange[]
): { category: string; changes: RevisionChange[] }[] {
  const groups: { category: string; changes: RevisionChange[] }[] = []
  for (const change of changes) {
    const last = groups[groups.length - 1]
    if (last && last.category === change.category) last.changes.push(change)
    else groups.push({ category: change.category, changes: [change] })
  }
  return groups
}

/**
 * What an `updated` change says about itself.
 *
 * A refinement to fields the record does not name is still reported — as a count, with
 * no field names. The alternative, saying nothing, would make a real change invisible;
 * naming them would put this repository's internal curation vocabulary on a public page.
 */
export function describeUpdate(change: RevisionChange): string {
  const named = change.fields ?? []
  const other = change.otherFieldCount ?? 0
  if (named.length && other) {
    return `${named.join(', ')}, and ${other} further ${other === 1 ? 'detail' : 'details'}`
  }
  if (named.length) return named.join(', ')
  if (other) return `${other} ${other === 1 ? 'detail' : 'details'}`
  return 'refined'
}

export const PAGE_SIZE = 50

function searchable(value: string) {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
}

export function browseChanges(changes: RevisionChange[], category: string, query: string, page: number) {
  const words = searchable(query).trim().split(/\s+/).filter(Boolean)
  const matches = changes.filter(change => {
    if (category && change.category !== category) return false
    if (!words.length) return true
    const text = searchable(change.label)
    return words.every(word => text.includes(word))
  })
  const start = page * PAGE_SIZE
  return { rows: matches.slice(start, start + PAGE_SIZE), total: matches.length, start }
}
