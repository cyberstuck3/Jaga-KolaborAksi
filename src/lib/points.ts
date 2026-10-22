// Logika poin sisi klien: dipakai untuk validasi dan pratinjau saat pengguna mengetik.
// Server (supabase/migrations) tetap menghitung ulang semuanya saat commit.

/** FR-11: minimal donasi 50 poin. */
export const MIN_NOMINAL = 50

/**
 * PRD 3.2 / FR-04: Poin Aksi dipakai dulu, kekurangannya ditutup Telkomsel Poin.
 * Contoh PRD: saldoPA = 30, saldoTP = 200, nominal = 100 → paPakai = 30, tpPakai = 70.
 */
export function splitPoints(saldoPA: number, saldoTP: number, nominal: number) {
  const paPakai = Math.min(saldoPA, nominal)
  const tpPakai = nominal - paPakai
  return { paPakai, tpPakai, cukup: tpPakai <= saldoTP }
}

/** FR-12 & FR-41: nominal maksimal = total saldo, dibatasi sisa target bila donasi tim. */
export function maxNominal(saldoPA: number, saldoTP: number, sisaTarget?: number) {
  const saldo = saldoPA + saldoTP
  return sisaTarget === undefined ? saldo : Math.min(saldo, sisaTarget)
}

/**
 * FR-11, FR-12, FR-31, FR-41: validasi nominal sebelum tombol donasi aktif.
 * Bila sisa target < minimum, satu-satunya nominal sah adalah sisa target (FR-31).
 */
export function validateNominal(
  nominal: number,
  maks: number,
  minimum = MIN_NOMINAL,
  sisaTarget?: number,
): { valid: boolean; error?: string } {
  if (!Number.isInteger(nominal) || nominal <= 0) {
    return { valid: false, error: 'Nominal harus bilangan bulat positif.' }
  }
  if (sisaTarget !== undefined && nominal > sisaTarget) {
    return { valid: false, error: 'Nominal melebihi sisa target tim.' }
  }
  if (nominal > maks) {
    return { valid: false, error: 'Saldo poinmu belum cukup.' }
  }
  const min = sisaTarget !== undefined ? Math.min(minimum, sisaTarget) : minimum
  if (nominal < min) {
    return { valid: false, error: `Minimal donasi ${min} poin.` }
  }
  return { valid: true }
}

/**
 * FR-52, FR-53: refund misi timeout untuk anggota aktif.
 * R = ⌊K / 2⌋, R_PA = ⌊R × PA / K⌋, R_TP = R − R_PA, sisanya dialihkan.
 */
export function refund(kontribusi: { pa: number; tp: number }) {
  const k = kontribusi.pa + kontribusi.tp
  if (k === 0) return { refundPA: 0, refundTP: 0, dialihkan: 0 }
  const r = Math.floor(k / 2)
  const refundPA = Math.floor((r * kontribusi.pa) / k)
  return { refundPA, refundTP: r - refundPA, dialihkan: k - r }
}

export interface LeaderboardEntry {
  points: number
  /** Waktu akumulasi poin tercapai (ISO atau epoch ms). */
  reachedAt: string | number
}

/** FR-70: urut poin terbanyak; seri dimenangkan yang lebih dulu mencapai poin itu. */
export function sortLeaderboard<T extends LeaderboardEntry>(entries: readonly T[]): T[] {
  const time = (t: string | number) => (typeof t === 'number' ? t : Date.parse(t))
  return [...entries].sort((a, b) => b.points - a.points || time(a.reachedAt) - time(b.reachedAt))
}
