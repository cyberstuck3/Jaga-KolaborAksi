import { useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { Avatar } from '../components/Avatar'
import { ButtonPrimary } from '../components/ButtonPrimary'
import { StarIcon } from '../components/icons'
import { Screen } from '../components/Screen'
import { formatDesimal, formatPohon, formatPoin, KG_KARBON_PER_POHON, POIN_PER_POHON } from '../lib/format'
import { useMissionResult, useSession, type MissionResult } from '../store'

/**
 * Rekap Aksiku: ringkasan setelah target tim tercapai (FR-50).
 * Pohon & poin dari kontribusi pengguna di misi ini; reduksi karbon = pohon × 19,5 kg (konstanta MVP).
 */
export default function RekapAksikuScreen() {
  const { missionId = '' } = useParams()
  const userId = useSession((s) => s.userId)
  const { result, status, error, load } = useMissionResult()

  useEffect(() => {
    void load(missionId, userId)
  }, [load, missionId, userId])

  const r = result?.missionId === missionId ? result : null
  const pohon = r ? r.poinBumi / POIN_PER_POHON : 0
  const rows = r && [
    { label: 'Reduksi karbon', value: `${formatDesimal(pohon * KG_KARBON_PER_POHON)} Kg` },
    { label: 'Pohon yang diperoleh', value: formatPohon(r.poinBumi) },
    { label: 'Poin yang didonasikan', value: formatPoin(r.poinBumi) },
  ]

  return (
    <Screen background="bg-gradient-to-b from-rekap-top via-rekap-mid via-55% to-rekap-bottom">
      <h1 className="pt-24 text-center text-[38px] font-extrabold text-white drop-shadow">REKAP AKSIKU</h1>
      {status === 'error' && <p className="mx-6 mt-10 rounded-2xl bg-white/90 p-4 text-center text-sm text-ink">{error}</p>}
      {!r && status !== 'error' && <p className="mt-10 text-center text-white">Memuat…</p>}
      {r && rows && (
        <>
          <div className="relative mx-auto mt-8 grid size-48 place-items-center rounded-full border border-white/30 bg-white/10">
            <div className="rounded-full bg-white/20 p-2">
              <Avatar src={r.avatar ?? '🌱'} className="size-32 bg-white text-7xl" />
            </div>
            <StarIcon className="absolute left-2 top-14 size-10" color="#FFFFFF" />
            <StarIcon className="absolute bottom-10 left-0 size-14" color="#FFFFFF" />
            <StarIcon className="absolute bottom-12 right-0 size-14" color="#FFFFFF" />
          </div>
          <p className="mt-8 px-10 text-center text-sm leading-snug text-white">
            Kamu telah berhasil membuktikan bahwa langkah kecil bisa membawa dampak besar.
            <br />
            <b>Dunia pasti bangga sama kamu!</b>
          </p>
          <p className="mx-auto mt-6 rounded-full border-2 border-white/70 bg-white/10 px-12 py-1 text-3xl text-white">Good job</p>

          <section className="mx-4 mt-8 rounded-3xl bg-white p-5 text-ink shadow-xl">
            <h2 className="border-b-2 border-ink-placeholder pb-2 text-center text-lg font-bold tracking-wide">RANGKUMAN KEBAIKANMU</h2>
            <h3 className="mt-3 font-bold">Berdampak untuk Bumi</h3>
            {rows.map((x) => (
              <Line key={x.label} {...x} />
            ))}
            {/* TODO(backend): poin program sosial belum ada di backend MVP, sementara 0. */}
            <h3 className="mt-2 font-bold">Berdampak untuk sesama</h3>
            <Line label="Poin yang didonasikan" value={formatPoin(r.poinSesama)} />
            <div className="mt-2 flex justify-between border-b-2 border-ink-placeholder pb-3 font-bold">
              <span>TOTAL POIN DONASI</span>
              <span>{formatPoin(r.poinBumi + r.poinSesama)}</span>
            </div>
            <div className="mt-4 flex gap-4">
              <ButtonPrimary variant="gradient" onClick={() => downloadRekap(r)}>
                Unduh
              </ButtonPrimary>
              <ButtonPrimary variant="dark" onClick={() => shareRekap(r)}>
                Bagikan
              </ButtonPrimary>
            </div>
          </section>
        </>
      )}
    </Screen>
  )
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between py-0.5 pl-4">
      <span>{label}</span>
      <span>{value}</span>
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
  const g = ctx.createLinearGradient(0, 0, 0, 1080)
  g.addColorStop(0, '#AD0936')
  g.addColorStop(0.55, '#2D1746')
  g.addColorStop(1, '#810E3C')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 1080, 1080)
  ctx.fillStyle = '#FFFFFF'
  ctx.textAlign = 'center'
  ctx.font = '800 88px Poppins, sans-serif'
  ctx.fillText('REKAP AKSIKU', 540, 200)
  ctx.font = '600 48px Poppins, sans-serif'
  ctx.fillText(`Tim ${r.teamName}`, 540, 290)
  ctx.font = '800 120px Poppins, sans-serif'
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
