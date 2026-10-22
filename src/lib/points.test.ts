import { describe, expect, it } from 'vitest'
import { maxNominal, refund, sortLeaderboard, splitPoints, validateNominal } from './points'

describe('splitPoints (PRD 3.2, FR-04)', () => {
  it('contoh PRD: PA 30, TP 200, nominal 100 → 30 PA + 70 TP', () => {
    expect(splitPoints(30, 200, 100)).toEqual({ paPakai: 30, tpPakai: 70, cukup: true })
  })

  it('Poin Aksi cukup → Telkomsel Poin tidak terpakai', () => {
    expect(splitPoints(500, 200, 100)).toEqual({ paPakai: 100, tpPakai: 0, cukup: true })
  })

  it('total saldo kurang → cukup = false', () => {
    expect(splitPoints(30, 20, 100)).toEqual({ paPakai: 30, tpPakai: 70, cukup: false })
  })
})

describe('maxNominal (FR-12, FR-41)', () => {
  it('donasi individu = total saldo', () => {
    expect(maxNominal(30, 200)).toBe(230)
  })

  it('donasi tim dibatasi sisa target', () => {
    expect(maxNominal(30, 200, 30)).toBe(30)
    expect(maxNominal(30, 20, 5000)).toBe(50)
  })
})

describe('validateNominal (FR-11, FR-12, FR-31)', () => {
  it('contoh PRD: sisa target 30, nominal 50 → melebihi sisa target', () => {
    expect(validateNominal(50, 230, 50, 30)).toEqual({ valid: false, error: 'Nominal melebihi sisa target tim.' })
  })

  it('sisa target < 50 → nominal = sisa target sah (FR-31)', () => {
    expect(validateNominal(30, 30, 50, 30)).toEqual({ valid: true })
    expect(validateNominal(20, 30, 50, 30)).toEqual({ valid: false, error: 'Minimal donasi 30 poin.' })
  })

  it('di bawah minimum 50', () => {
    expect(validateNominal(49, 1000)).toEqual({ valid: false, error: 'Minimal donasi 50 poin.' })
  })

  it('melebihi saldo', () => {
    expect(validateNominal(300, 230)).toEqual({ valid: false, error: 'Saldo poinmu belum cukup.' })
  })

  it('bukan bilangan bulat positif', () => {
    for (const n of [0, -50, 50.5, Number.NaN]) {
      expect(validateNominal(n, 1000).valid).toBe(false)
    }
  })

  it('nominal sah', () => {
    expect(validateNominal(50, 230)).toEqual({ valid: true })
    expect(validateNominal(230, 230, 50, 5000)).toEqual({ valid: true })
  })
})

describe('refund (FR-52, FR-53)', () => {
  it('pembulatan ke bawah, sisa pembulatan ikut dialihkan', () => {
    // K = 101 → R = 50, R_PA = ⌊50 × 31 / 101⌋ = 15, R_TP = 35, dialihkan 51.
    expect(refund({ pa: 31, tp: 70 })).toEqual({ refundPA: 15, refundTP: 35, dialihkan: 51 })
  })

  it('hanya Poin Aksi', () => {
    expect(refund({ pa: 5000, tp: 0 })).toEqual({ refundPA: 2500, refundTP: 0, dialihkan: 2500 })
  })

  it('tanpa kontribusi', () => {
    expect(refund({ pa: 0, tp: 0 })).toEqual({ refundPA: 0, refundTP: 0, dialihkan: 0 })
  })
})

describe('sortLeaderboard (FR-70)', () => {
  it('poin DESC, seri → yang lebih dulu mencapai menang', () => {
    const rows = [
      { id: 'a', points: 100, reachedAt: '2026-10-20T10:00:00Z' },
      { id: 'b', points: 300, reachedAt: '2026-10-21T10:00:00Z' },
      { id: 'c', points: 100, reachedAt: '2026-10-19T10:00:00Z' },
      { id: 'd', points: 100, reachedAt: Date.parse('2026-10-19T09:00:00Z') },
    ]
    expect(sortLeaderboard(rows).map((r) => r.id)).toEqual(['b', 'd', 'c', 'a'])
  })

  it('tidak mengubah array asal', () => {
    const rows = [
      { points: 1, reachedAt: 0 },
      { points: 2, reachedAt: 0 },
    ]
    sortLeaderboard(rows)
    expect(rows[0].points).toBe(1)
  })
})
