import { describe, it, expect } from 'vitest'
import { colorClassFor } from './color-class'

describe('colorClassFor', () => {
  it('maps ids to a finite set of theme token classes', () => {
    expect(colorClassFor(0)).toBe('bg-match-plum')
    expect(colorClassFor(1)).toBe('bg-match-forest')
    expect(colorClassFor(6)).toBe('bg-match-wine')
  })

  it('wraps around deterministically', () => {
    expect(colorClassFor(7)).toBe('bg-match-plum')
    expect(colorClassFor(15)).toBe('bg-match-forest')
  })

  it('never returns an inline color', () => {
    for (let id = 0; id < 50; id++) {
      expect(String(colorClassFor(id))).toMatch(/^bg-match-/)
    }
  })
})
