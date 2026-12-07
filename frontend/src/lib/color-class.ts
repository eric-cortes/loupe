import type { ClassValue } from '../lib/cn'

// Finite theme-token mapping replacing the previous dynamic inline hex colors.
const MATCH_CLASSES: ClassValue[] = [
  'bg-match-plum',
  'bg-match-forest',
  'bg-match-indigo',
  'bg-match-ochre',
  'bg-match-violet',
  'bg-match-sea',
  'bg-match-wine',
]

export function colorClassFor(id: number): ClassValue {
  return MATCH_CLASSES[id % MATCH_CLASSES.length]
}
