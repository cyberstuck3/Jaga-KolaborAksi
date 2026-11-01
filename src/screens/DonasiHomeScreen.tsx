import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import home from '../assets/bcc/home.webp'
import { Artboard } from '../components/Artboard'
import { BottomNavLinks } from '../components/BottomNav'
import { BackHit } from '../components/Chrome'
import { at } from '../components/layout'
import { formatPoin } from '../lib/format'
import { tierLabel, useMyProfile, useSession, useWallet } from '../store'

const W = 393
const H = 852

/**
 * Home Poin Aksi & Donasi (frame "HOME POIN AKSI dan DONASI"): kartu profil dengan saldo
 * Poin Aksi, dua pilihan aksi (Donasi Mandiri, Donasi Bersama Tim), dan bottom nav.
 */
export default function DonasiHomeScreen() {
  const userId = useSession((s) => s.userId)
  const { poinAksi, load } = useWallet()
  const profile = useMyProfile()

  useEffect(() => {
    void load(userId)
  }, [load, userId])

  const name = (profile?.nickname ?? '').toUpperCase()
  const poin = `${formatPoin(poinAksi)} POIN`

  return (
    <Artboard width={W} height={H} pageBackground="#FFFFFF">
      <img src={home} alt="" style={at(0, 0, W, H)} />
      {/* Nomor di desain dihapus dari gambar (privasi); ini nomor dummy. */}
      <span style={at(172, 44, 88, 20, { fontSize: 12.5, lineHeight: '20px' })} className="whitespace-nowrap text-white">
        0811 0000 2026
      </span>
      <span style={at(297, 123, 56, 17, { fontSize: 11.5, lineHeight: '17px' })} className="text-center font-medium text-white">
        {profile && tierLabel(profile.tier)}
      </span>

      <p
        style={at(188, 144, 160, 30, { fontSize: Math.min(25, 160 / (name.length * 0.66)), lineHeight: '30px' })}
        className="truncate font-bold text-white"
      >
        {name}
      </p>
      <p style={at(188, 172, 160, 24, { fontSize: 20, lineHeight: '24px' })} className="flex items-center gap-1.5 whitespace-nowrap text-white">
        {poin}
        <svg viewBox="0 0 16 16" width={14} height={14} aria-label="Poin Aksi">
          <circle cx="8" cy="8" r="7" fill="none" stroke="white" strokeWidth="1.4" />
          <path d="M8 7v4.2M8 4.6v.1" stroke="white" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </p>

      <Link to="/beranda?kuota=non-rollover" aria-label="Tambah Poin Aksi dari sisa kuota" style={at(188, 206, 66, 26)} />
      <Link to="/progress" aria-label="Riwayat donasi" style={at(262, 206, 68, 26)} />
      <Link to="/donasi/mandiri" aria-label="Donasi Mandiri: donasi sekarang" style={at(26, 401, 341, 112)} />
      <Link to="/donasi/tim" aria-label="Donasi Bersama Tim: buat tim sekarang" style={at(26, 563, 341, 113)} />

      <BackHit fallback="/beranda" />
      <BottomNavLinks active="donasi" />
    </Artboard>
  )
}
