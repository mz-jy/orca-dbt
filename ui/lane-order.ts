// The order of the lineage graph's lanes, apart from the view so it is tested without a DOM.
import type { GraphGrouping } from './graph-view'

/** The lane of the nodes without a group. */
export const OTHER = '\u0000other'

/** Natural order (2_x before 10_x), in a fixed locale so every user sees the same. */
const NATURAL = new Intl.Collator('en', { numeric: true })

/** Folder by folder down the path, so a folder comes right before its sub-folders. */
function byPath(a: string, b: string): number {
  const left = a.split('/')
  const right = b.split('/')
  for (let i = 0; i < Math.min(left.length, right.length); i++) {
    // The collator holds 01_x and 1_x equal: any fixed order keeps their sub-folders apart.
    if (left[i] !== right[i]) return NATURAL.compare(left[i], right[i]) || (left[i] < right[i] ? -1 : 1)
  }
  return left.length - right.length
}

/** Folder lanes by path, others in the order dagre placed their members; nodes without a group last. */
export function laneOrder(grouping: GraphGrouping, members: Map<string, string[]>, across: (id: string) => number): string[] {
  const firstAcross = (key: string) => Math.min(...members.get(key)!.map(across))
  const compare = grouping === 'folder' ? byPath : (a: string, b: string) => firstAcross(a) - firstAcross(b)
  return [...members.keys()].sort((a, b) => (a === OTHER ? 1 : b === OTHER ? -1 : compare(a, b)))
}
