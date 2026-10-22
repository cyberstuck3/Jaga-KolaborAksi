// Format angka PUEBI: titik pemisah ribuan, koma desimal (Intl id-ID).

/** 1 pohon = 50.000 poin; 1 Benih = 0,1 pohon = 5.000 poin (FR-15). */
export const POIN_PER_POHON = 50000
export const POIN_PER_BENIH = 5000

/**
 * Reduksi karbon per pohon. Seharusnya dari faktor mitra (Jejakin);
 * untuk MVP pakai konstanta dari mockup rekap-aksiku.png (1 pohon = 19,5 kg).
 */
export const KG_KARBON_PER_POHON = 19.5

const angka =(n: number, maxDigits = 2) =>
  new Intl.NumberFormat('id-ID', { maximumFractionDigits: maxDigits }).format(n)

/** 50000 → "50.000". */
export const formatPoin = (n: number) => angka(n, 0)

/** Jumlah pohon dari poin: 50.000 → "1 Pohon", 1.000 → "0,02 Pohon". */
export const formatPohon = (poin: number) => `${angka(poin / POIN_PER_POHON)} Pohon`

/** Jumlah benih dari poin: 1.000 → "0,2 Benih". */
export const formatBenih = (poin: number) => `${angka(poin / POIN_PER_BENIH)} Benih`

/** FR-15: "Pohon" bila ≥ 1 pohon, selain itu "Benih". */
export const formatDampak = (poin: number) => (poin >= POIN_PER_POHON ? formatPohon(poin) : formatBenih(poin))

/** Angka pohon untuk kolom leaderboard: 1.100.000 → "22", 100 → "0,002". */
export const formatJumlahPohon = (poin: number) => {
  const pohon = poin / POIN_PER_POHON
  return angka(pohon, pohon < 1 ? 3 : 1)
}

/** 19,5 → "19,5". */
export const formatDesimal = (n: number) => angka(n, 1)
