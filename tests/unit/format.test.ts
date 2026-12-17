import { describe, expect, it } from 'vitest'
import { formatCostEur, formatCostUsd, formatShortDate } from '@/lib/format'

describe('format', () => {
  it('formats a date in the Finnish short form', () => {
    expect(formatShortDate('2026-03-05')).toBe('5.3.2026')
  })

  it('converts a dollar cost to euros with four decimals', () => {
    expect(formatCostEur(1)).toBe('0.9200 €')
  })

  it('formats a dollar cost with four decimals', () => {
    expect(formatCostUsd(0.0123)).toBe('$0.0123')
  })
})
