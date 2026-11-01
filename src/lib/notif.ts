// Rute layar notifikasi `/notif/:kind` (lihat screens/NotifikasiScreen).

export type NotifKind = 'donasi' | 'target-individu' | 'target-tim' | 'tim-terbentuk' | 'gabung-tim' | 'tim-penuh'

/**
 * Tautan ke layar notifikasi. `mission` memuat data tim asli; `poin`/`pohon` dari kwitansi;
 * `program=senyuman` untuk varian Sambungkan Senyuman; `tim` untuk nama tim tanpa misi.
 */
export function notifPath(
  kind: NotifKind,
  q: { mission?: string; poin?: number; pohon?: number; program?: 'senyuman'; tim?: string } = {},
) {
  const params = new URLSearchParams()
  for (const [k, v] of Object.entries(q)) if (v !== undefined) params.set(k, String(v))
  const s = params.toString()
  return `/notif/${kind}${s ? `?${s}` : ''}`
}
