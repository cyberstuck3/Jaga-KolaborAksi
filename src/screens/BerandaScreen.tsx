import { useEffect } from 'react'
import { Link } from 'react-router-dom'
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
 * jabat tangan = Poin Aksi. Banner "Tukar poin, Berikan dampak" → Jaga Bumi (FR-01);
 * tab Reward → leaderboard.
 */
export default function BerandaScreen() {
  const userId = useSession((s) => s.userId)
  const { poinAksi, telkomselPoin, load } = useWallet()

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
        style={at(290, 293, 82, 19, { borderRadius: 9.5, background: 'linear-gradient(90deg, #A67206 0%, #C4820B 60%, #DF8D0F 100%)' })}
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

      <Link to="/jaga-bumi" aria-label="Tukar poin, berikan dampak. Cek sekarang" style={at(0, 70, W, 140)} />
      <Link to="/leaderboard" aria-label="Reward: leaderboard Jaga Bumi" style={at(236, 775, 66, 77)} />
    </Artboard>
  )
}
