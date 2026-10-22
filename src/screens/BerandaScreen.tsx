import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { CrownIcon, HandshakeIcon, SproutIllustration } from '../components/icons'
import { formatPoin } from '../lib/format'
import { useSession, useWallet } from '../store'

/**
 * Beranda MyTelkomsel (versi ringkas, mockup beranda-mytelkomsel.png sebagai referensi).
 * Dua pill saldo (PRD 4.2): mahkota = Telkomsel Poin, jabat tangan = Poin Aksi.
 * Banner "Tukar poin, Berikan dampak" adalah pintu masuk Jaga Bumi (FR-01).
 */
export default function BerandaScreen() {
  const userId = useSession((s) => s.userId)
  const { poinAksi, telkomselPoin, load } = useWallet()

  useEffect(() => {
    void load(userId)
  }, [load, userId])

  return (
    <div className="mx-auto min-h-dvh max-w-[430px] bg-white">
      <div className="bg-gradient-to-b from-[#A6C93A] via-[#5E9A1E] to-[#2F6A0E] px-4 pb-10 pt-4">
        <header className="flex items-center gap-3">
          <div className="grid size-11 place-items-center rounded-full bg-gradient-to-br from-brand-bright to-[#FF7A1A] font-bold text-white">
            {userId.slice(0, 2).toUpperCase()}
          </div>
          <div className="flex flex-1 justify-end gap-2">
            <span className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#F7A21B] to-[#FDC84A] px-3 py-1 text-sm font-bold text-white">
              <CrownIcon className="size-4" />
              {formatPoin(telkomselPoin)} poin
            </span>
            <span className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#0E8A8A] to-[#1FB5B5] px-3 py-1 text-sm font-bold text-white">
              <HandshakeIcon className="h-4 w-5" color="#FFFFFF" />
              {formatPoin(poinAksi)} poin
            </span>
          </div>
        </header>

        <Link to="/jaga-bumi" className="mt-6 flex items-center">
          <div className="flex-1 text-white">
            <h1 className="text-2xl font-extrabold leading-tight">
              Tukar poin
              <br />
              Berikan dampak
            </h1>
            <p className="mt-1 text-sm leading-snug">Satu langkah kecilmu sangatlah berarti</p>
            <span className="mt-3 inline-block text-xs">Cek Sekarang ›</span>
          </div>
          <SproutIllustration className="w-36 shrink-0" />
        </Link>
      </div>

      <nav className="-mt-5 rounded-t-3xl bg-white px-4 pt-6">
        <h2 className="text-sm font-bold text-ink">Jaga Bumi</h2>
        <div className="mt-3 grid grid-cols-3 gap-3 text-center text-xs text-ink">
          {[
            { to: '/jaga-bumi', label: 'Donasi Pohon', emoji: '🌳' },
            { to: '/leaderboard', label: 'Leaderboard', emoji: '🏆' },
            { to: '/donasi-saya', label: 'Donasi Saya', emoji: '🧾' },
          ].map((l) => (
            <Link key={l.to} to={l.to} className="flex flex-col items-center gap-2 rounded-2xl bg-surface-row/20 py-4">
              <span className="text-3xl">{l.emoji}</span>
              {l.label}
            </Link>
          ))}
        </div>
      </nav>
    </div>
  )
}
