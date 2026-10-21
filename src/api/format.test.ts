import { describe, expect, it } from 'vitest'
import { formatImpact, formatPoints, previewSplit } from './index'

describe('helper format', () => {
  it('contoh PRD 3.2: S_PA = 30, S_TP = 200, P = 100', () => {
    expect(previewSplit({ poin_aksi: 30, telkomsel_poin: 200 }, 100)).toEqual({ pa: 30, tp: 70, sufficient: true })
    expect(formatImpact(100)).toBe('0,02 Benih')
  })

  it('angka PUEBI', () => {
    expect(formatPoints(50000)).toBe('50.000')
    expect(formatImpact(75000)).toBe('1,500 Pohon')
  })
})
