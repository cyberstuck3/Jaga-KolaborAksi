import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import bg from '../assets/figma/bg-2303-1248.webp'
import glow from '../assets/figma/bg-2303-1351.webp'
import downloadIcon from '../assets/figma/download.svg'
import shareIcon from '../assets/figma/share.svg'
import sparkle from '../assets/figma/sparkle.png'
import star47 from '../assets/figma/star-white-47.svg'
import star66 from '../assets/figma/star-white-66.svg'
import star74 from '../assets/figma/star-white-74.svg'
import { Artboard } from '../components/Artboard'
import { at, DROP } from '../components/layout'
import { Avatar } from '../components/Avatar'
import { ButtonPrimary } from '../components/ButtonPrimary'
import { Footer, Pattern } from '../components/Chrome'
import { formatDesimal, formatPohon, formatPoin, KG_KARBON_PER_POHON, POIN_PER_POHON } from '../lib/format'
import { useMissionResult, useSession, type MissionResult } from '../store'

const W = 393
const H = 852
const GLASS = { background: 'rgba(255,255,255,0.1)', boxShadow: DROP }

/**
 * Rekap Aksiku sesuai frame bcc "wrapped": ringkasan setelah target tim tercapai (FR-50),
 * termasuk rincian program sosial dan jumlah misi gagal.
 * Pohon & poin dari semua donasi Jaga Bumi pengguna; reduksi karbon = pohon × 19,5 kg (konstanta MVP).
 */
export default function RekapAksikuScreen({ missionId: fromProp }: { missionId?: string }) {
  const params = useParams()
  const missionId = fromProp ?? params.missionId ?? ''
  const userId = useSession((s) => s.userId)
  const navigate = useNavigate()
  const { result, status, error, load } = useMissionResult()

  useEffect(() => {
    void load(missionId, userId)
  }, [load, missionId, userId])

  const r = result?.missionId === missionId ? result : null
  const pohon = r ? r.poinBumi / POIN_PER_POHON : 0

  const sesama = r?.sesama ?? []
  const misiGagal = r?.misiGagal ?? 0
  // Baris program sosial: per item 2 baris (nama + poin abu) seperti desain; tanpa rincian 1 baris.
  const sesamaRows = sesama.length ? sesama.length * 2 : 1
  const totalY = 559 + sesamaRows * 17 + 9

  return (
    <Artboard width={W} height={H} pageBackground="#FF002C">
      <img src={bg} alt="" style={at(-12, 0, 418, H)} />
      <img src={glow} alt="" style={at(-21, -54, 443, 508)} />
      <Pattern x={-6} y={-42} opacity={0.1} />
      <Pattern x={-24} y={457} opacity={0.1} />
      <div style={at(19, 389, 356, 411, { borderRadius: 19, boxShadow: DROP })} className="bg-white" />

      <h1 style={at(0, 77, W, 37, { fontSize: 25, lineHeight: '37px', textShadow: DROP })} className="text-center font-bold text-white">
        REKAP AKSIKU
      </h1>

      {/* Desain bcc memperkecil kluster avatar 0,82× dari frame "wrapped" lama; koordinat dalam tetap. */}
      <div style={at(38.96, 13.54, W, 330, { transform: 'scale(0.82)', transformOrigin: '0 0' })}>
        <div style={at(127, 158, 140, 140, GLASS)} className="rounded-full backdrop-blur-sm" />
        <div style={at(137, 168, 119, 119, GLASS)} className="rounded-full backdrop-blur-sm" />
        <Avatar src={r?.avatar ?? '🌱'} size={98} style={at(149, 179, undefined, undefined, { boxShadow: `${DROP}, inset 0 4px 4px rgba(0,0,0,0.25)` })} />
        {(
          [
            [198, 184, 90, 104],
            [89, 144, 90, 104],
            [248, 190, 31, 36],
          ] as const
        ).map(([x, y, w, h]) => (
          <img key={`${x}-${y}`} src={sparkle} alt="" style={at(x, y, w, h)} />
        ))}
        <img src={star66} alt="" style={at(114, 225.5, 46.8, 47.8)} />
        <img src={star74} alt="" style={at(223.4, 228.7, 52.6, 53.8)} />
        <img src={star47} alt="" style={at(117.8, 194.8, 33.7, 34.3)} />
      </div>
      <img src={sparkle} alt="" style={at(318, 70, 27, 31)} />
      <img src={sparkle} alt="" style={at(60, 266, 27, 31)} />

      <p style={at(50, 279, 293, 45, { fontSize: 10, lineHeight: '15px' })} className="text-center text-white">
        Kamu telah berhasil membuktikan bahwa langkah kecil bisa membawa dampak besar.
        <br />
        <b>Dunia pasti bangga sama kamu!</b>
      </p>
      <div style={at(123, 338, 147, 30, { ...GLASS, boxShadow: undefined, borderRadius: 15 })} className="border border-white backdrop-blur-sm" />
      <p style={at(123, 337, 147, 30, { fontSize: 20, lineHeight: '30px' })} className="text-center font-display text-white">
        Good job
      </p>

      <p style={at(19, 404, 356, 15, { fontSize: 13.5, lineHeight: '15px' })} className="text-center font-bold text-ink">
        RANGKUMAN&nbsp;&nbsp;KEBAIKANMU
      </p>
      <div style={at(28, 425, 338, 1)} className="bg-ink-divider" />
      <div style={at(28, 428, 338, 1)} className="bg-ink-divider" />

      {status === 'error' && (
        <p style={at(37, 520, 320, 60, { fontSize: 13 })} className="text-center text-ink">
          {error}
        </p>
      )}
      {r && (
        <>
          <Heading y={447}>Berdampak untuk Bumi</Heading>
          <Line y={471} label="Reduksi karbon" value={`${formatDesimal(pohon * KG_KARBON_PER_POHON)} Kg`} />
          <Line y={491} label="Pohon yang diperoleh" value={formatPohon(r.poinBumi)} />
          <Line y={511} label="Poin yang didonasikan" value={formatPoin(r.poinBumi)} />
          <Heading y={535}>Berdampak untuk sesama</Heading>
          {sesama.length ? (
            sesama.map((it, i) => (
              <div key={it.label}>
                <Line y={559 + i * 34} label={it.label} value={`${formatPoin(it.qty)} ${it.unit}`} />
                <Line y={576 + i * 34} label="Poin yang didonasikan" value={formatPoin(it.poin)} muted />
              </div>
            ))
          ) : (
            // TODO(backend): program sosial belum ada di backend MVP, sementara 0.
            <Line y={559} label="Poin yang didonasikan" value={formatPoin(r.poinSesama)} />
          )}
          <Heading y={totalY}>TOTAL POIN DONASI</Heading>
          <p style={at(295, totalY, 75, 15, { fontSize: 13, lineHeight: '15px' })} className="whitespace-nowrap font-bold text-ink">
            {formatPoin(r.poinBumi + r.poinSesama)}
          </p>
          <div style={at(28, 662, 338, 1)} className="bg-ink-divider" />
          <Heading y={671}>MISI GAGAL</Heading>
          <p style={at(295, 671, 60, 15, { fontSize: 13, lineHeight: '15px' })} className="font-bold text-ink">
            {misiGagal}x
          </p>
          {misiGagal > 0 && (
            <p style={at(37, 697, 320, 15, { fontSize: 11, lineHeight: '15px' })} className="text-ink">
              50% Poin didonasikan atas nama Telkomsel
            </p>
          )}
        </>
      )}
      <div style={at(28, 736, 338, 1)} className="bg-ink-divider" />

      <ButtonPrimary
        variant="gradient"
        style={at(31, 745)}
        disabled={!r}
        onClick={() => r && downloadRekap(r)}
        icon={<img src={downloadIcon} alt="" width={21} height={23.3} />}
      >
        Unduh
      </ButtonPrimary>
      <ButtonPrimary
        variant="dark"
        style={at(202, 745)}
        disabled={!r}
        onClick={() => r && void shareRekap(r)}
        icon={<img src={shareIcon} alt="" width={20.6} height={21.6} />}
      >
        Bagikan
      </ButtonPrimary>

      <button type="button" aria-label="Tutup" onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/progress'))} style={at(343, 14, 36, 36)} className="z-30 grid place-items-center">
        <svg viewBox="0 0 18 18" width={17} height={17} aria-hidden>
          <path d="M2 2l14 14M16 2 2 16" stroke="white" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
      <Footer y={822} width={W} size={8} />
    </Artboard>
  )
}

function Heading({ y, children }: { y: number; children: string }) {
  return (
    <p style={at(37, y, 240, 15, { fontSize: 13, lineHeight: '15px' })} className="font-bold text-ink">
      {children}
    </p>
  )
}

function Line({ y, label, value, muted = false }: { y: number; label: string; value: string; muted?: boolean }) {
  return (
    <div className={muted ? 'text-[#C4C4C4]' : 'text-ink'}>
      <p style={at(56, y, 230, 15, { fontSize: 12, lineHeight: '15px' })}>{label}</p>
      {/* Kolom nilai selebar 70 px seperti desain ("2 Sepatu"); nilai lebih panjang diperkecil. */}
      <p style={at(295, y, 70, 15, { fontSize: Math.min(12, 70 / (value.length * 0.5)), lineHeight: '15px' })} className="whitespace-nowrap">
        {value}
      </p>
    </div>
  )
}

function shareText(r: MissionResult) {
  return `Aku ikut Tim ${r.teamName} di Jaga Bumi MyTelkomsel dan menanam ${formatPohon(r.poinBumi)} 🌳 Yuk ikut berdampak!`
}

async function shareRekap(r: MissionResult) {
  const text = shareText(r)
  try {
    if (navigator.share) await navigator.share({ title: 'Rekap Aksiku', text })
    else await navigator.clipboard.writeText(text)
  } catch {
    // Pengguna membatalkan berbagi.
  }
}

/** Unduh kartu rekap sebagai PNG. */
function downloadRekap(r: MissionResult) {
  const c = document.createElement('canvas')
  c.width = 1080
  c.height = 1080
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(400, 600, 0, 540, 540, 900)
  g.addColorStop(0, '#001C4B')
  g.addColorStop(1, '#FF002C')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 1080, 1080)
  ctx.fillStyle = '#FFFFFF'
  ctx.textAlign = 'center'
  ctx.font = '700 88px Poppins, sans-serif'
  ctx.fillText('REKAP AKSIKU', 540, 200)
  ctx.font = '600 48px Poppins, sans-serif'
  ctx.fillText(`Tim ${r.teamName}`, 540, 290)
  ctx.font = '700 120px Poppins, sans-serif'
  ctx.fillText(formatPohon(r.poinBumi), 540, 520)
  ctx.font = '500 44px Poppins, sans-serif'
  ctx.fillText(`${formatDesimal((r.poinBumi / POIN_PER_POHON) * KG_KARBON_PER_POHON)} Kg reduksi karbon`, 540, 620)
  ctx.fillText(`${formatPoin(r.poinBumi + r.poinSesama)} poin didonasikan`, 540, 690)
  ctx.font = '400 32px Poppins, sans-serif'
  ctx.fillText('Jaga Bumi · MyTelkomsel', 540, 1000)
  const a = document.createElement('a')
  a.href = c.toDataURL('image/png')
  a.download = `rekap-aksiku-${r.teamName.toLowerCase().replace(/\s+/g, '-')}.png`
  a.click()
}
