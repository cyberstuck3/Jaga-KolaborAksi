import coin from '../assets/figma/coin.png'
import treeWhite from '../assets/figma/tree-white.svg'
import tree from '../assets/figma/tree.svg'
import { formatJumlahPohon, formatPoin } from '../lib/format'
import { at } from './layout'

export type MetricVariant = 'poin-only' | 'pohon-poin'

export interface Metrics {
  /** Total poin; jumlah pohon dihitung dari poin (FR-15: 50.000 poin = 1 pohon). */
  poin: number
}

const PILL = { background: '#AF1227', borderRadius: 14, boxShadow: 'inset 2px 2px 4px rgba(0,0,0,0.25)' }

/** Angka di slot sempit desain: font mengecil bila digitnya lebih panjang dari contoh Figma. */
const fit = (text: string, base: number, maxChars: number) =>
  text.length <= maxChars ? base : Math.max(base * (maxChars / text.length), base * 0.55)

/**
 * Pill skor leaderboard (FR-70), ukuran & posisi isi mengikuti Figma:
 * - `row` + `pohon-poin`: 133×35 (Android Compact 2/3, baris 4–10)
 * - `row` + `poin-only`: 137×21 + koin 24 px (Android Compact 1)
 * - `podium` + `pohon-poin`: 94×21, `podium` + `poin-only`: 90×16
 */
export function MetricPill({ metrics, variant, size }: { metrics: Metrics; variant: MetricVariant; size: 'row' | 'podium' }) {
  const poin = formatPoin(metrics.poin)
  const pohon = formatJumlahPohon(metrics.poin)

  if (variant === 'poin-only' && size === 'row') {
    return (
      <div style={{ position: 'relative', width: 141, height: 24 }}>
        <div style={{ ...PILL, ...at(0, 2, 137, 21) }} />
        <span style={at(14, 2, 103, 21, { fontSize: fit(poin, 13, 7), lineHeight: '21px' })} className="text-center font-bold text-white">
          {poin}
        </span>
        <img src={coin} alt="" style={at(117, 0, 24, 24)} />
      </div>
    )
  }
  if (variant === 'poin-only') {
    return (
      <div style={{ ...PILL, position: 'relative', width: 90, height: 16 }}>
        <img src={coin} alt="" style={at(1, 1, 15, 15)} />
        <span style={at(13, 0, 70, 16,{ fontSize: fit(poin, 13, 7), lineHeight: '16px' })} className="text-center text-white">
          {poin}
        </span>
      </div>
    )
  }

  const row = size === 'row'
  // Koordinat relatif dari frame Figma (lihat JSDoc).
  const p = row
    ? { w: 133, h: 35, icon: [11, 6, 19.5, 21.5], num: [33, 3], unit: [34, 20], div: [67, 6, 22], hs: [72, 8.5, 19, 19], num2: [94, 2], unit2: [95, 19], fs: 15, us: 6 }
    : { w: 94, h: 21, icon: [5, 2, 15, 16.5], num: [22, 0], unit: [22, 11], div: [47, 2, 16], hs: [50, 4.5, 12, 12], num2: [64, 0], unit2: [64, 10], fs: 10, us: 6 }
  const numMax = row ? 32 : 22
  // Angka poin asli bisa 6–7 karakter ("115.000"): koin digeser kiri agar kolomnya cukup lebar.
  return (
    <div style={{ ...PILL, position: 'relative', width: p.w, height: p.h }} className="text-white">
      <img src={row ? tree : treeWhite} alt="" style={at(p.icon[0], p.icon[1], p.icon[2], p.icon[3])} />
      <span style={at(p.num[0], p.num[1], numMax, p.fs * 1.5, { fontSize: fit(pohon, p.fs, row ? 3 : 4), lineHeight: `${p.fs * 1.5}px` })} className="whitespace-nowrap font-bold">
        {pohon}
      </span>
      <span style={at(p.unit[0], p.unit[1], undefined, 9, { fontSize: p.us, lineHeight: '9px' })}>Pohon</span>
      <span style={at(p.div[0] - 1, p.div[1], 2, p.div[2])} className="bg-white" />
      {/* Desain bcc: koin (baris) dan lingkaran putih (podium) menggantikan ikon jabat tangan. */}
      {row ? (
        <img src={coin} alt="" style={at(p.hs[0], p.hs[1], p.hs[2], p.hs[3])} />
      ) : (
        <span style={at(p.hs[0], p.hs[1], p.hs[2], p.hs[3], { borderRadius: '50%', background: '#F4EEE3' })} />
      )}
      <span style={at(p.num2[0], p.num2[1], p.w - p.num2[0] - 2, p.fs * 1.5, { fontSize: fit(poin, p.fs, 4), lineHeight: `${p.fs * 1.5}px` })} className="whitespace-nowrap font-bold">
        {poin}
      </span>
      <span style={at(p.unit2[0], p.unit2[1], undefined, 9, { fontSize: p.us, lineHeight: '9px' })}>Poin</span>
    </div>
  )
}
