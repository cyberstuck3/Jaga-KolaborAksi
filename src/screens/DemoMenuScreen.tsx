import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import shotBeranda from '../assets/demo/beranda.webp'
import shotMandiri from '../assets/demo/donasi-mandiri.webp'
import shotTim from '../assets/demo/donasi-tim.webp'
import shotDonasi from '../assets/demo/donasi.webp'
import shotGabung from '../assets/demo/gabung-tim.webp'
import shotLeaderboard from '../assets/demo/leaderboard.webp'
import shotNotif from '../assets/demo/notifikasi.webp'
import shotProgress from '../assets/demo/progress.webp'
import shotRekap from '../assets/demo/rekap.webp'
import sprout from '../assets/figma/sprout.webp'
import { isConfigured } from '../api'
import { useDemoTargets, useSession } from '../store'
import { notifPath } from '../lib/notif'

const REPO_URL = 'https://github.com/cyberstuck3/Jaga-KolaborAksi'
/** PRD belum ada di repo; set VITE_PRD_URL ke tautan PDF yang bisa dibuka juri. */
const PRD_URL = import.meta.env.VITE_PRD_URL || `${REPO_URL}/blob/main/docs/PRD.pdf`
const BUILD_DATE = import.meta.env.VITE_BUILD_DATE as string | undefined

/**
 * Menu Demo (landing `/`): navigasi prototipe untuk juri, BUKAN bagian produk final.
 * Tujuan kartu Gabung Tim & Rekap dipilih dari data Supabase sesuai akun demo aktif.
 */
export default function DemoMenuScreen() {
  const userId = useSession((s) => s.userId)
  const { targets, load } = useDemoTargets()

  useEffect(() => {
    void load(userId)
  }, [load, userId])

  const invite = targets?.invite
  const cards = [
    { to: '/beranda', title: 'Beranda MyTelkomsel', subtitle: 'Entry point ke Jaga Bumi dari banner', image: shotBeranda },
    { to: '/donasi', title: 'Home Poin Aksi & Donasi', subtitle: 'Saldo Poin Aksi, Donasi Mandiri atau Bersama Tim', image: shotDonasi },
    { to: '/donasi/mandiri', title: 'Donasi Mandiri', subtitle: 'Pilih program, paket, dan jumlah paket', image: shotMandiri },
    { to: '/donasi/tim', title: 'Donasi Tim', subtitle: 'Buat tim, pilih target, kontribusi pertama', image: shotTim },
    {
      to: '/gabung-tim',
      title: 'Gabung Tim via Tautan',
      subtitle: invite ? `Preview tim ${invite.teamName} dari undangan ${invite.inviter}` : 'Preview tim dari tautan undangan',
      image: shotGabung,
    },
    { to: '/leaderboard', title: 'Leaderboard', subtitle: '3 tab: Tim Saya, Individu, Kelompok', image: shotLeaderboard },
    { to: '/progress', title: 'Progress Report', subtitle: 'Progres misi tim & donasi individu', image: shotProgress },
    { to: '/rekap', title: 'Rekap Aksiku', subtitle: 'Rangkuman dampak setelah target tim tercapai', image: shotRekap },
  ]
  const senyuman = isConfigured ? ' (pratinjau)' : ''
  const notifs = [
    { to: notifPath('donasi', { poin: 10000 }), label: 'Telah donasi (individu)' },
    { to: notifPath('target-individu', { pohon: 1 }), label: 'Target individu Jaga Bumi' },
    { to: notifPath('target-tim', { mission: targets?.rekapMissionId ?? undefined }), label: 'Target tim Jaga Bumi' },
    { to: notifPath('target-individu', { program: 'senyuman', poin: 2350 }), label: `Target individu Sambungkan Senyuman${senyuman}` },
    { to: notifPath('target-tim', { program: 'senyuman', poin: 2350, tim: invite?.teamName ?? 'CACACA' }), label: `Target tim Sambungkan Senyuman${senyuman}` },
    { to: notifPath('tim-terbentuk', { mission: invite?.missionId }), label: 'Tim terbentuk + tautan undangan' },
    { to: notifPath('gabung-tim', { mission: invite?.missionId }), label: 'Berhasil gabung tim' },
    { to: notifPath('tim-penuh', { tim: invite?.teamName ?? 'CACACA' }), label: 'Tim sudah penuh' },
    { to: '/beranda?kuota=non-rollover', label: 'Tukar sisa kuota (non-rollover)' },
    { to: '/beranda?kuota=rollover', label: 'Tukar sisa kuota (rollover)' },
  ]

  return (
    <div className="min-h-dvh bg-[#FFF5F6] font-sans text-[#2B1A1D]">
      <div className="mx-auto max-w-3xl px-4 pb-8 pt-6">
        <header className="flex items-center gap-3">
          <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand-bright to-brand-primary shadow-md">
            <img src={sprout} alt="" className="w-9" />
          </div>
          <div>
            <h1 className="text-xl font-bold leading-tight">Jaga KolaborAksi</h1>
            <p className="text-sm text-[#7A5A5F]">Prototype BCC TSF 2026</p>
          </div>
        </header>

        <p className="mt-4 rounded-xl border border-[#F3D98B] bg-[#FFF6D6] px-3 py-2 text-xs leading-relaxed text-[#6B4E00]">
          Prototype dalam pengembangan. 8 layar utama, 8 notifikasi, dan sheet konversi kuota siap.
        </p>

        <nav className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {cards.map((c) => (
            <Link
              key={c.to}
              to={c.to}
              className="group relative block h-44 overflow-hidden rounded-2xl bg-brand-primary shadow-[0_6px_20px_rgba(175,18,39,0.18)] transition active:scale-[0.98]"
            >
              <img src={c.image} alt="" className="absolute inset-0 size-full object-cover object-top opacity-60 transition group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                <h2 className="text-base font-bold">{c.title}</h2>
                <p className="mt-0.5 text-xs leading-snug text-white/85">{c.subtitle}</p>
              </div>
            </Link>
          ))}
        </nav>

        <section className="mt-6">
          <div className="flex items-center gap-3">
            <img src={shotNotif} alt="" className="h-16 w-12 shrink-0 rounded-lg object-cover object-top shadow" />
            <div>
              <h2 className="text-base font-bold">Notifikasi & pop-up</h2>
              <p className="text-xs text-[#7A5A5F]">Muncul otomatis di alur donasi; bisa dibuka langsung di sini.</p>
            </div>
          </div>
          <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {notifs.map((n) => (
              <li key={n.label}>
                <Link
                  to={n.to}
                  className="flex items-center justify-between rounded-xl border border-[#F2D3D8] bg-white px-3 py-2.5 text-sm font-medium shadow-sm active:scale-[0.99]"
                >
                  {n.label}
                  <span aria-hidden className="text-brand-primary">›</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <footer className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#7A5A5F]">
          <a href={PRD_URL} target="_blank" rel="noreferrer" className="font-semibold text-brand-primary underline-offset-2 hover:underline">
            PRD (PDF)
          </a>
          <a href={REPO_URL} target="_blank" rel="noreferrer" className="font-semibold text-brand-primary underline-offset-2 hover:underline">
            Repo GitHub
          </a>
          {BUILD_DATE && <span>Build {new Date(BUILD_DATE).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}</span>}
          <span>Akun demo: {userId}</span>
        </footer>
      </div>
    </div>
  )
}
