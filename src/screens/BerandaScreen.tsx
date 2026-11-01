import { useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { sandbox } from '../api/sandbox'
import beranda from '../assets/figma/beranda.jpg'
import handshake from '../assets/figma/handshake-white-sm.svg'
import { Artboard } from '../components/Artboard'
import { at } from '../components/layout'
import { formatPoin } from '../lib/format'
import { useSession, useWallet } from '../store'

const W = 393
const H = 852

/** Teks pill 12 px; diperkecil bila angka lebih panjang dari contoh desain ("883 poin"). */
const pillFont = (text: string) => Math.min(12, (58 / text.length) * 1.75)

/**
 * Beranda MyTelkomsel sesuai frame Figma "iPhone 16 - 1" (render asli sebagai latar).
 * Dua pill saldo (PRD 4.2) ditimpa dengan data asli: mahkota = Telkomsel Poin,
 * jabat tangan = Poin Aksi. Banner "Tukar poin, Berikan dampak" → Home Donasi (FR-01);
 * tab Reward → leaderboard. `?kuota=...` membuka sheet Tukar Sisa Kuota.
 */
export default function BerandaScreen() {
  const userId = useSession((s) => s.userId)
  const { poinAksi, telkomselPoin, load } = useWallet()
  const [q, setQ] = useSearchParams()
  const kuota = q.get('kuota')

  useEffect(() => {
    void load(userId)
  }, [load, userId])

  const tp = `${formatPoin(telkomselPoin)} poin`
  const pa = `${formatPoin(poinAksi)} poin`

  return (
    <Artboard width={W} height={H} pageBackground="#FFFFFF">
      <img src={beranda} alt="" style={at(0, 0, W, H)} />
      {/* Nomor HP asli di screenshot desain sudah dihapus dari gambar (privasi); ini nomor dummy. */}
      <span style={at(31, 296, 85, 16, { fontSize: 10.7, lineHeight: '16px' })} className="whitespace-nowrap text-white">
        0811 0000 2026
      </span>

      {/* Pill Telkomsel Poin (menimpa tangkapan layar di desain). */}
      <div
        style={at(290, 293, 82, 19, { borderRadius: 9.5, background: 'linear-gradient(90deg, #C98F39 0%, #DA9D45 55%, #EBA953 100%)' })}
        className="flex items-center gap-1 pl-[6px] text-white"
        aria-label={`Telkomsel Poin ${tp}`}
      >
        <svg viewBox="0 0 24 24" width={12} height={12} aria-hidden>
          <path d="M3 7l4.5 4L12 4l4.5 7L21 7l-2 12H5L3 7Z" fill="#FDAD34" />
        </svg>
        <span style={{ fontSize: pillFont(tp), lineHeight: '18px' }} className="whitespace-nowrap font-semibold">
          {tp}
        </span>
      </div>
      {/* Pill Poin Aksi ("Rectangle 1" radial #6DFBEC → #05695F). */}
      <div
        style={at(290, 316, 82, 19, { borderRadius: 9.5, background: 'radial-gradient(ellipse at 100% 50%, #6DFBEC 0%, #05695F 100%)' })}
        aria-label={`Poin Aksi ${pa}`}
      >
        <img src={handshake} alt="" style={at(7, 5, 12, 8.9)} />
        <span style={at(24, 1, 56, 18, { fontSize: pillFont(pa), lineHeight: '18px' })} className="whitespace-nowrap font-semibold text-white">
          {pa}
        </span>
      </div>

      <Link to="/donasi" aria-label="Tukar poin, berikan dampak. Cek sekarang" style={at(0, 70, W, 140)} />
      <Link to="/leaderboard" aria-label="Reward: leaderboard Jaga Bumi" style={at(236, 775, 66, 77)} />
      {(kuota === 'rollover' || kuota === 'non-rollover') && <KuotaSheet rollover={kuota === 'rollover'} onClose={() => setQ({}, { replace: true })} />}
    </Artboard>
  )
}

const SHEET_TEXT = {
  // TODO(backend): angka kuota & konversi masih contoh dari desain; belum ada API konversi kuota.
  rollover: 'Sisa 1,2 GB akan dirollover ke periode berikutnya. Ubah jadi 900 Telkomsel Poin untuk berdonasi',
  nonRollover: 'Sisa 1,2 GB akan menjadi 600 Telkomsel Poin. Ubah jadi 900 Poin Aksi untuk berdonasi',
}

/**
 * Bottom sheet "Tukar Sisa Kuota" H- konversi kuota (frame bcc "[NOTIFIKASI ROLLOVER]" &
 * "[NOTIFIKASI NON-ROLLOVER] H- KONVERSI KUOTA"). Buka lewat `/beranda?kuota=rollover|non-rollover`.
 */
function KuotaSheet({ rollover, onClose }: { rollover: boolean; onClose: () => void }) {
  const navigate = useNavigate()
  const userId = useSession((s) => s.userId)
  const setuju = () => {
    // Live Demo: kredit poin hasil konversi di sandbox. Di Supabase belum ada API konversi kuota.
    if (sandbox.active()) sandbox.convertKuota(userId, rollover ? { tp: 900 } : { pa: 900 })
    navigate('/donasi')
  }
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="kuota-title" style={at(0, 0, W, H)} className="z-40">
      <button type="button" aria-label="Tutup" onClick={onClose} style={at(0, 0, W, H, { background: 'rgba(0,0,0,0.32)' })} />
      <div style={at(0, 558, W, H - 558, { borderRadius: '22px 22px 0 0', boxShadow: '0 -4px 12px rgba(0,0,0,0.12)' })} className="bg-white">
        <div style={at(174, 15, 48, 6, { borderRadius: 3 })} className="bg-[#DDDDDD]" />
        <h2 id="kuota-title" style={at(0, 44, W, 24, { fontSize: 16, lineHeight: '24px' })} className="text-center font-semibold text-[#434343]">
          Tukar Sisa Kuota
        </h2>
        <p style={at(46, 92, 301, 34, { fontSize: 11.5, lineHeight: '17px' })} className="text-center text-donasi-muted">
          {rollover ? SHEET_TEXT.rollover : SHEET_TEXT.nonRollover}
        </p>
        {(
          [
            [77, 'SETUJU', setuju],
            [210, 'TIDAK SETUJU', onClose],
          ] as const
        ).map(([x, label, onClick]) => (
          <button
            key={label}
            type="button"
            onClick={onClick}
            style={at(x, 161, 106, 30, { borderRadius: 15, fontSize: 11 })}
            className="bg-donasi-red font-bold text-white active:scale-[0.98]"
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  )
}
