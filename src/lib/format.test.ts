import { describe, expect, it } from 'vitest'
import { formatBenih, formatDampak, formatDesimal, formatJumlahPohon, formatPohon, formatPoin } from './format'

describe('format PUEBI', () => {
  it('poin', () => {
    expect(formatPoin(50000)).toBe('50.000')
    expect(formatPoin(150)).toBe('150')
  })

  it('pohon & benih (FR-15)', () => {
    expect(formatPohon(1000)).toBe('0,02 Pohon')
    expect(formatPohon(50000)).toBe('1 Pohon')
    expect(formatBenih(1000)).toBe('0,2 Benih')
    expect(formatDampak(1000)).toBe('0,2 Benih')
    expect(formatDampak(75000)).toBe('1,5 Pohon')
  })

  it('angka pohon leaderboard', () => {
    expect(formatJumlahPohon(1100000)).toBe('22')
    expect(formatJumlahPohon(75000)).toBe('1,5')
    expect(formatJumlahPohon(100)).toBe('0,002')
  })

  it('desimal', () => {
    expect(formatDesimal(19.5)).toBe('19,5')
  })
})
